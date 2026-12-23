import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { isSupabaseConfigured } from '../config/env.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  if (!isSupabaseConfigured() || req.user.isDemo) {
    return res.json({ profile: null, mode: 'demo' });
  }

  try {
    const { data, error } = await req.supabase
      .from('profiles')
      .select('*')
      .eq('id', req.user.id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    res.json({ profile: data || null });
  } catch (err) {
    console.error('GET /profile error:', err.message);
    res.status(500).json({ error: 'Failed to fetch user profile.' });
  }
});

router.patch('/', async (req, res) => {
  if (!isSupabaseConfigured() || req.user.isDemo) {
    return res.status(400).json({ error: 'Handled locally in Demo Mode.', mode: 'demo' });
  }

  const update = {
    id: req.user.id,
    email: req.user.email,
  };
  if (typeof req.body.full_name === 'string') update.full_name = req.body.full_name.trim().slice(0, 100);
  if (typeof req.body.phone === 'string') update.phone = req.body.phone.trim().slice(0, 30);
  if (typeof req.body.household_name === 'string') update.household_name = req.body.household_name.trim().slice(0, 100);
  if (typeof req.body.property_type === 'string') update.property_type = req.body.property_type;
  if (Number.isFinite(Number(req.body.household_size))) {
    update.household_size = Math.max(1, Math.min(50, Math.round(Number(req.body.household_size))));
  }
  if (typeof req.body.address === 'string') update.address = req.body.address.trim().slice(0, 250);
  if (typeof req.body.has_children === 'boolean') update.has_children = req.body.has_children;
  if (typeof req.body.has_pets === 'boolean') update.has_pets = req.body.has_pets;
  if (typeof req.body.email_reminders === 'boolean') update.email_reminders = req.body.email_reminders;

  try {
    const { data, error } = await req.supabase
      .from('profiles')
      .upsert(update, { onConflict: 'id' })
      .select()
      .single();

    if (error) throw error;
    res.json({ profile: data });
  } catch (err) {
    console.error('PATCH /profile error:', err.message);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

export default router;
