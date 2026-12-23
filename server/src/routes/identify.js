import { Router } from 'express';
import crypto from 'crypto';
import { handleImageUpload } from '../middleware/upload.js';
import { requireAuth } from '../middleware/auth.js';
import { analyzePestImageWithGemini } from '../services/geminiService.js';
import { isGeminiConfigured, isSupabaseConfigured } from '../config/env.js';

const router = Router();

/**
 * POST /api/identify
 * Accepts multipart/form-data with "image" file + optional "locationInHouse"
 */
router.post('/', requireAuth, handleImageUpload, async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Please select an image file (JPG, PNG, or WEBP) to analyze.' });
  }

  const locationInHouse = String(req.body.locationInHouse || 'Kitchen').trim().slice(0, 80);

  if (!isGeminiConfigured()) {
    return res.status(503).json({
      code: 'GEMINI_NOT_CONFIGURED',
      mode: 'demo',
      error:
        'Live Gemini Vision API is not configured on this server yet. Add GEMINI_API_KEY in server/.env to enable real AI photo identification, or use the clearly labelled Demo Scenario Preview.',
    });
  }

  try {
    const analysis = await analyzePestImageWithGemini(
      req.file.buffer,
      req.file.mimetype,
      locationInHouse
    );

    if (!analysis.isRecognizablePest) {
      return res.status(200).json({
        success: true,
        result: analysis,
        savedReport: null,
      });
    }

    // Save image & report to Supabase when configured and authenticated
    let savedReport = null;
    if (isSupabaseConfigured() && req.supabase && !req.user.isDemo) {
      const ext = req.file.mimetype.split('/')[1] === 'jpeg' ? 'jpg' : req.file.mimetype.split('/')[1];
      const storagePath = `${req.user.id}/${crypto.randomUUID()}.${ext}`;
      let signedUrl = '';

      const { error: uploadErr } = await req.supabase.storage
        .from('pest-images')
        .upload(storagePath, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: false,
        });

      if (!uploadErr) {
        const { data: urlData } = await req.supabase.storage
          .from('pest-images')
          .createSignedUrl(storagePath, 60 * 60 * 24 * 7); // 7-day signed URL
        signedUrl = urlData?.signedUrl || '';
      } else {
        console.warn('Supabase Storage upload warning:', uploadErr.message);
      }

      const { data: reportRow, error: reportErr } = await req.supabase
        .from('pest_reports')
        .insert({
          user_id: req.user.id,
          pest_name: analysis.pestName,
          scientific_name: analysis.scientificName,
          category: analysis.category,
          confidence: analysis.confidence,
          risk_level: analysis.riskLevel,
          status: 'Active',
          location_in_house: locationInHouse,
          description: analysis.description,
          infestation_signs: analysis.infestationSigns,
          health_risks: analysis.healthRisks,
          property_risks: analysis.propertyRisks,
          preventive_measures: analysis.preventiveMeasures,
          image_url: signedUrl,
          image_storage_path: uploadErr ? '' : storagePath,
          analysis_source: 'gemini',
          identified_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (reportErr) {
        console.error('Failed to insert pest report:', reportErr.message);
      } else {
        const { data: treatmentRow } = await req.supabase
          .from('treatment_records')
          .insert({
            report_id: reportRow.id,
            user_id: req.user.id,
            cleaning_methods: analysis.safeTreatment.cleaningMethods,
            safe_treatments: analysis.safeTreatment.safeTreatments,
            prevention_techniques: analysis.safeTreatment.preventionTechniques,
            inspection_areas: analysis.safeTreatment.inspectionAreas,
            child_pet_safety: analysis.safeTreatment.childPetSafety,
            when_to_call_professional: analysis.safeTreatment.whenToCallProfessional,
            safety_disclaimer: analysis.safeTreatment.safetyDisclaimer,
          })
          .select()
          .single();

        savedReport = {
          ...reportRow,
          treatment: treatmentRow || null,
        };
      }
    }

    return res.status(200).json({
      success: true,
      result: {
        ...analysis,
        locationInHouse,
        identifiedAt: new Date().toISOString(),
      },
      savedReport,
    });
  } catch (err) {
    console.error('Identification error:', err.message);
    return res.status(err.status || 500).json({
      error: err.message || 'Failed to analyze image. Please try again.',
    });
  }
});

export default router;
