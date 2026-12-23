import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { isSupabaseConfigured } from '../config/env.js';
import { getSupabaseAdmin } from '../config/supabase.js';
import { DEMO_PROFESSIONALS } from '../data/demoData.js';

const router = Router();

// GET /api/professionals (Public read of clearly labelled demo directory)
router.get('/', async (_req, res) => {
  if (!isSupabaseConfigured()) {
    return res.json({ professionals: DEMO_PROFESSIONALS, mode: 'demo' });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('professionals')
      .select('*')
      .order('rating', { ascending: false });

    if (error) throw error;
    res.json({ professionals: data?.length ? data : DEMO_PROFESSIONALS });
  } catch (err) {
    console.warn('Falling back to static demo professionals:', err.message);
    res.json({ professionals: DEMO_PROFESSIONALS, mode: 'demo' });
  }
});

// GET /api/professionals/enquiries
router.get('/enquiries', requireAuth, async (req, res) => {
  if (!isSupabaseConfigured() || req.user.isDemo) {
    return res.json({ enquiries: [], mode: 'demo' });
  }

  try {
    const { data, error } = await req.supabase
      .from('service_enquiries')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ enquiries: data || [] });
  } catch (err) {
    console.error('GET /enquiries error:', err.message);
    res.status(500).json({ error: 'Failed to load enquiries.' });
  }
});

// POST /api/professionals/enquiries
router.post('/enquiries', requireAuth, async (req, res) => {
  const {
    professional_id,
    professional_name,
    company_name,
    service_type,
    preferred_date,
    preferred_time,
    address,
    contact_phone,
    pest_issue,
  } = req.body;

  if (!professional_name || !preferred_date || !address || !contact_phone || !pest_issue) {
    return res.status(400).json({ error: 'Please fill in all required booking enquiry fields.' });
  }

  if (!isSupabaseConfigured() || req.user.isDemo) {
    return res.status(400).json({ error: 'Handled locally in Demo Mode.', mode: 'demo' });
  }

  try {
    const { data, error } = await req.supabase
      .from('service_enquiries')
      .insert({
        user_id: req.user.id,
        professional_id: professional_id || null,
        professional_name: String(professional_name).trim(),
        company_name: String(company_name || '').trim(),
        service_type: String(service_type || 'General Inspection').trim(),
        preferred_date,
        preferred_time: String(preferred_time || 'Morning (9 AM - 12 PM)').trim(),
        address: String(address).trim().slice(0, 300),
        contact_phone: String(contact_phone).trim().slice(0, 30),
        pest_issue: String(pest_issue).trim().slice(0, 1000),
        status: 'Pending (Demo)',
      })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ enquiry: data });
  } catch (err) {
    console.error('POST /enquiries error:', err.message);
    res.status(500).json({ error: 'Failed to submit enquiry.' });
  }
});

// DELETE /api/professionals/enquiries/:id
router.delete('/enquiries/:id', requireAuth, async (req, res) => {
  if (!isSupabaseConfigured() || req.user.isDemo) {
    return res.status(400).json({ error: 'Handled locally in Demo Mode.', mode: 'demo' });
  }

  try {
    const { error } = await req.supabase
      .from('service_enquiries')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /enquiries/:id error:', err.message);
    res.status(500).json({ error: 'Failed to delete enquiry.' });
  }
});

export default router;
