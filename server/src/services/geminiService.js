import { env, isGeminiConfigured } from '../config/env.js';

const SYSTEM_PROMPT = `You are PestPatrol AI, a careful, safety-first home pest identification specialist.
Analyze the uploaded image carefully.

STRICT RULES:
1. Only identify an insect, arachnid, or rodent if it is clearly visible and reasonably recognizable in the photo.
2. If the image is blurry, too dark, far away, contains no pest, shows a pet/human/toy/cartoon/food/random object, or you are uncertain what pest is present, set "isRecognizablePest" to false and give a helpful "reason" asking the user to upload a clearer, closer image. NEVER invent or guess a pest.
3. Safety rules for ALL recommendations:
   - NEVER recommend mixing chemicals, bleach + ammonia, or DIY unsafe pesticide concoctions.
   - Prioritize hygiene, exclusion sealing, moisture control, traps, and gentle/non-toxic measures first.
   - Always advise following manufacturer product labels for any approved pest-control product.
   - Clearly indicate when qualified licensed pest-control professionals should be contacted.
4. Keep descriptions practical, concise, and tailored for homeowners.
5. Output ONLY valid JSON matching the exact schema requested.`;

const RESPONSE_SCHEMA_GUIDE = `{
  "isRecognizablePest": boolean,
  "reason": string (if isRecognizablePest is false, explain kindly why and ask for a clearer photo; empty string if true),
  "pestName": string,
  "scientificName": string,
  "category": "Insect" | "Rodent" | "Arachnid" | "Other Pest",
  "confidence": integer (0 to 100),
  "description": string,
  "infestationSigns": string[] (3 to 5 concise bullet strings),
  "healthRisks": string[] (2 to 4 concise bullet strings),
  "propertyRisks": string[] (2 to 4 concise bullet strings),
  "riskLevel": "Low" | "Medium" | "High",
  "preventiveMeasures": string[] (4 to 6 concise bullet strings),
  "safeTreatment": {
    "cleaningMethods": string[] (3 to 5 safe cleaning steps),
    "safeTreatments": string[] (3 to 5 safe, label-compliant options without mixing chemicals),
    "preventionTechniques": string[] (3 to 5 long-term prevention tips),
    "inspectionAreas": string[] (4 to 6 specific places inside a house to inspect),
    "childPetSafety": string[] (3 to 5 precautions for children and pets),
    "whenToCallProfessional": string,
    "safetyDisclaimer": "Always follow product label directions. Never mix chemicals or pesticides. Consult qualified pest-control professionals for serious or persistent infestations."
  }
}`;

export async function analyzePestImageWithGemini(fileBuffer, mimeType, locationHint = '') {
  if (!isGeminiConfigured()) {
    const err = new Error('GEMINI_NOT_CONFIGURED');
    err.code = 'GEMINI_NOT_CONFIGURED';
    throw err;
  }

  const base64Image = fileBuffer.toString('base64');
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    env.geminiModel
  )}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;

  const userPrompt = [
    SYSTEM_PROMPT,
    locationHint ? `User reported location inside home: ${locationHint}.` : '',
    `Respond ONLY with a single JSON object adhering strictly to this structure:\n${RESPONSE_SCHEMA_GUIDE}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const payload = {
    contents: [
      {
        parts: [
          { text: userPrompt },
          {
            inline_data: {
              mime_type: mimeType,
              data: base64Image,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 1600,
      responseMimeType: 'application/json',
    },
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      const timeoutErr = new Error('AI analysis timed out. Please try again with a smaller or clearer image.');
      timeoutErr.status = 504;
      throw timeoutErr;
    }
    throw new Error('Could not reach the Gemini Vision API. Please check your internet connection or API configuration.');
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    console.error('Gemini API error status:', response.status, errorBody.slice(0, 400));
    const apiErr = new Error(
      response.status === 400 || response.status === 403
        ? 'Gemini API rejected the request. Please verify GEMINI_API_KEY and GEMINI_MODEL on the server.'
        : response.status === 429
        ? 'Gemini API rate limit reached. Please wait a moment and try again.'
        : 'AI vision analysis failed due to an upstream API error.'
    );
    apiErr.status = response.status >= 400 && response.status < 600 ? response.status : 502;
    throw apiErr;
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts
    ?.map((p) => p.text || '')
    .join('')
    .trim();

  if (!rawText) {
    throw new Error('AI returned an empty response. Please try uploading another image.');
  }

  // Safely strip markdown fences if present
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    console.error('Failed to parse Gemini JSON:', cleaned.slice(0, 400));
    throw new Error('AI response could not be parsed cleanly. Please try again with another photo.');
  }

  if (parsed.isRecognizablePest === false) {
    return {
      isRecognizablePest: false,
      reason:
        parsed.reason ||
        'We could not clearly identify a recognizable insect or rodent in this image. Please upload a closer, well-lit photo.',
      analysisSource: 'gemini',
      model: env.geminiModel,
    };
  }

  const validRisk = ['Low', 'Medium', 'High'].includes(parsed.riskLevel) ? parsed.riskLevel : 'Medium';
  const confidenceNum = Number.isFinite(Number(parsed.confidence))
    ? Math.max(0, Math.min(100, Math.round(Number(parsed.confidence))))
    : 50;

  return {
    isRecognizablePest: true,
    pestName: String(parsed.pestName || 'Unidentified Pest').trim(),
    scientificName: String(parsed.scientificName || '').trim(),
    category: String(parsed.category || 'Insect').trim(),
    confidence: confidenceNum,
    description: String(parsed.description || '').trim(),
    infestationSigns: Array.isArray(parsed.infestationSigns) ? parsed.infestationSigns.map(String) : [],
    healthRisks: Array.isArray(parsed.healthRisks) ? parsed.healthRisks.map(String) : [],
    propertyRisks: Array.isArray(parsed.propertyRisks) ? parsed.propertyRisks.map(String) : [],
    riskLevel: validRisk,
    preventiveMeasures: Array.isArray(parsed.preventiveMeasures) ? parsed.preventiveMeasures.map(String) : [],
    safeTreatment: {
      cleaningMethods: Array.isArray(parsed.safeTreatment?.cleaningMethods)
        ? parsed.safeTreatment.cleaningMethods.map(String)
        : [],
      safeTreatments: Array.isArray(parsed.safeTreatment?.safeTreatments)
        ? parsed.safeTreatment.safeTreatments.map(String)
        : [],
      preventionTechniques: Array.isArray(parsed.safeTreatment?.preventionTechniques)
        ? parsed.safeTreatment.preventionTechniques.map(String)
        : [],
      inspectionAreas: Array.isArray(parsed.safeTreatment?.inspectionAreas)
        ? parsed.safeTreatment.inspectionAreas.map(String)
        : [],
      childPetSafety: Array.isArray(parsed.safeTreatment?.childPetSafety)
        ? parsed.safeTreatment.childPetSafety.map(String)
        : [],
      whenToCallProfessional: String(
        parsed.safeTreatment?.whenToCallProfessional ||
          'Contact a licensed pest-control professional if sightings continue after two weeks of sanitation, if you see signs of a large nest, or if health risks are elevated.'
      ),
      safetyDisclaimer:
        'Always follow product label directions. Never mix chemicals or pesticides. Consult qualified pest-control professionals for serious or persistent infestations.',
    },
    analysisSource: 'gemini',
    model: env.geminiModel,
  };
}
