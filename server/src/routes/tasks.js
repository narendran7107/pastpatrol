import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { isSupabaseConfigured } from '../config/env.js';
import { DEFAULT_PREVENTIVE_TASKS } from '../data/demoData.js';

const router = Router();
router.use(requireAuth);

const VALID_FREQUENCIES = ['Daily', 'Weekly', 'Monthly'];
const VALID_CATEGORIES = ['Kitchen', 'Exterior', 'Sanitation', 'Storage', 'Plumbing', 'Inspection', 'General'];

router.get('/', async (req, res) => {
  if (!isSupabaseConfigured() || req.user.isDemo) {
    return res.json({ tasks: [], mode: 'demo' });
  }

  try {
    const { data, error } = await req.supabase
      .from('preventive_tasks')
      .select('*')
      .eq('user_id', req.user.id)
      .order('due_date', { ascending: true });

    if (error) throw error;
    res.json({ tasks: data || [] });
  } catch (err) {
    console.error('GET /tasks error:', err.message);
    res.status(500).json({ error: 'Failed to load preventive tasks.' });
  }
});

router.post('/', async (req, res) => {
  if (!isSupabaseConfigured() || req.user.isDemo) {
    return res.status(400).json({ error: 'Handled locally in Demo Mode.', mode: 'demo' });
  }

  const title = String(req.body.title || '').trim();
  if (!title) return res.status(400).json({ error: 'Task title is required.' });

  const frequency = VALID_FREQUENCIES.includes(req.body.frequency) ? req.body.frequency : 'Weekly';
  const category = VALID_CATEGORIES.includes(req.body.category) ? req.body.category : 'General';
  const dueDate = req.body.due_date || new Date().toISOString().slice(0, 10);

  try {
    const { data, error } = await req.supabase
      .from('preventive_tasks')
      .insert({
        user_id: req.user.id,
        title: title.slice(0, 120),
        description: String(req.body.description || '').trim().slice(0, 500),
        category,
        frequency,
        due_date: dueDate,
        reminder_enabled: Boolean(req.body.reminder_enabled ?? true),
        reminder_time: String(req.body.reminder_time || '09:00').slice(0, 5),
        completed: false,
      })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ task: data });
  } catch (err) {
    console.error('POST /tasks error:', err.message);
    res.status(500).json({ error: 'Failed to create preventive task.' });
  }
});

router.post('/seed-defaults', async (req, res) => {
  if (!isSupabaseConfigured() || req.user.isDemo) {
    return res.json({ tasks: DEFAULT_PREVENTIVE_TASKS, mode: 'demo' });
  }

  try {
    const today = new Date();
    const rows = DEFAULT_PREVENTIVE_TASKS.map((t, idx) => {
      const d = new Date(today);
      d.setDate(d.getDate() + idx);
      return {
        user_id: req.user.id,
        title: t.title,
        description: t.description,
        category: t.category,
        frequency: t.frequency,
        due_date: d.toISOString().slice(0, 10),
        reminder_enabled: true,
        reminder_time: t.reminder_time,
        completed: false,
      };
    });

    const { data, error } = await req.supabase.from('preventive_tasks').insert(rows).select();
    if (error) throw error;
    res.status(201).json({ tasks: data });
  } catch (err) {
    console.error('POST /tasks/seed-defaults error:', err.message);
    res.status(500).json({ error: 'Failed to add default tasks.' });
  }
});

router.patch('/:id', async (req, res) => {
  if (!isSupabaseConfigured() || req.user.isDemo) {
    return res.status(400).json({ error: 'Handled locally in Demo Mode.', mode: 'demo' });
  }

  try {
    const update = {};
    if (typeof req.body.title === 'string' && req.body.title.trim()) {
      update.title = req.body.title.trim().slice(0, 120);
    }
    if (typeof req.body.description === 'string') {
      update.description = req.body.description.trim().slice(0, 500);
    }
    if (VALID_CATEGORIES.includes(req.body.category)) update.category = req.body.category;
    if (VALID_FREQUENCIES.includes(req.body.frequency)) update.frequency = req.body.frequency;
    if (typeof req.body.due_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.body.due_date)) {
      update.due_date = req.body.due_date;
    }
    if (typeof req.body.reminder_enabled === 'boolean') update.reminder_enabled = req.body.reminder_enabled;
    if (typeof req.body.reminder_time === 'string') update.reminder_time = req.body.reminder_time.slice(0, 5);
    if (typeof req.body.completed === 'boolean') {
      update.completed = req.body.completed;
      update.completed_at = req.body.completed ? new Date().toISOString() : null;
    }

    const { data, error } = await req.supabase
      .from('preventive_tasks')
      .update(update)
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    res.json({ task: data });
  } catch (err) {
    console.error('PATCH /tasks/:id error:', err.message);
    res.status(500).json({ error: 'Failed to update preventive task.' });
  }
});

router.delete('/:id', async (req, res) => {
  if (!isSupabaseConfigured() || req.user.isDemo) {
    return res.status(400).json({ error: 'Handled locally in Demo Mode.', mode: 'demo' });
  }

  try {
    const { error } = await req.supabase
      .from('preventive_tasks')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /tasks/:id error:', err.message);
    res.status(500).json({ error: 'Failed to delete task.' });
  }
});

export default router;
