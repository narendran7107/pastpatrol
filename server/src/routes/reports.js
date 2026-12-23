import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { isSupabaseConfigured } from '../config/env.js';

const router = Router();
router.use(requireAuth);

// GET /api/reports
router.get('/', async (req, res) => {
  if (!isSupabaseConfigured() || req.user.isDemo) {
    return res.json({ reports: [], mode: 'demo' });
  }

  try {
    const { search = '', risk = '', status = '' } = req.query;
    let query = req.supabase
      .from('pest_reports')
      .select('*, treatment_records(*)')
      .eq('user_id', req.user.id)
      .order('identified_at', { ascending: false });

    if (risk && ['Low', 'Medium', 'High'].includes(risk)) {
      query = query.eq('risk_level', risk);
    }
    if (status && ['Active', 'Monitoring', 'Resolved'].includes(status)) {
      query = query.eq('status', status);
    }
    if (search.trim()) {
      const safe = search.trim().replace(/[%_,()]/g, '');
      query = query.or(`pest_name.ilike.%${safe}%,location_in_house.ilike.%${safe}%,category.ilike.%${safe}%`);
    }

    const { data, error } = await query;
    if (error) throw error;

    // Refresh signed URLs for private images
    const reports = await Promise.all(
      (data || []).map(async (row) => {
        let imageUrl = row.image_url;
        if (row.image_storage_path) {
          const { data: signed } = await req.supabase.storage
            .from('pest-images')
            .createSignedUrl(row.image_storage_path, 3600);
          if (signed?.signedUrl) imageUrl = signed.signedUrl;
        }
        return {
          ...row,
          image_url: imageUrl,
          treatment: Array.isArray(row.treatment_records) ? row.treatment_records[0] || null : row.treatment_records,
        };
      })
    );

    res.json({ reports });
  } catch (err) {
    console.error('GET /reports error:', err.message);
    res.status(500).json({ error: 'Failed to load pest reports.' });
  }
});

// PATCH /api/reports/:id
router.patch('/:id', async (req, res) => {
  if (!isSupabaseConfigured() || req.user.isDemo) {
    return res.status(400).json({ error: 'Handled locally in Demo Mode.', mode: 'demo' });
  }

  try {
    const allowed = {};
    if (req.body.status && ['Active', 'Monitoring', 'Resolved'].includes(req.body.status)) {
      allowed.status = req.body.status;
    }
    if (typeof req.body.location_in_house === 'string') {
      allowed.location_in_house = req.body.location_in_house.trim().slice(0, 80);
    }
    if (typeof req.body.notes === 'string') {
      allowed.notes = req.body.notes.trim().slice(0, 1000);
    }
    if (Object.keys(allowed).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided for update.' });
    }

    const { data, error } = await req.supabase
      .from('pest_reports')
      .update(allowed)
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    res.json({ report: data });
  } catch (err) {
    console.error('PATCH /reports/:id error:', err.message);
    res.status(500).json({ error: 'Failed to update pest report.' });
  }
});

// DELETE /api/reports/:id
router.delete('/:id', async (req, res) => {
  if (!isSupabaseConfigured() || req.user.isDemo) {
    return res.status(400).json({ error: 'Handled locally in Demo Mode.', mode: 'demo' });
  }

  try {
    const { data: existing } = await req.supabase
      .from('pest_reports')
      .select('image_storage_path')
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .single();

    if (existing?.image_storage_path) {
      await req.supabase.storage.from('pest-images').remove([existing.image_storage_path]);
    }

    const { error } = await req.supabase
      .from('pest_reports')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /reports/:id error:', err.message);
    res.status(500).json({ error: 'Failed to delete pest report.' });
  }
});

export default router;
