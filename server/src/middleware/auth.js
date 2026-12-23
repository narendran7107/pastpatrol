import { getSupabaseAdmin } from '../config/supabase.js';
import { isSupabaseConfigured } from '../config/env.js';

/**
 * Verifies Supabase JWT when Supabase is configured.
 * In Demo Mode (when Supabase credentials are absent), accepts the explicit
 * 'demo-session' token so the UI remains testable while clearly labelled.
 */
export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!isSupabaseConfigured()) {
    if (token === 'demo-session') {
      req.user = {
        id: '00000000-0000-0000-0000-000000000001',
        email: 'demo@pestpatrol.local',
        isDemo: true,
      };
      return next();
    }
    return res.status(401).json({
      error: 'Authentication required. Running in Demo Mode — please sign in via the demo login.',
      mode: 'demo',
    });
  }

  if (!token) {
    return res.status(401).json({ error: 'Missing Authorization Bearer token.' });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) {
      return res.status(401).json({ error: 'Invalid or expired authentication session.' });
    }
    req.user = { ...data.user, isDemo: false };
    req.supabase = supabase;
    next();
  } catch (err) {
    console.error('Auth verification error:', err.message);
    return res.status(500).json({ error: 'Failed to verify authentication token.' });
  }
}

export async function optionalAuth(req, _res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    req.user = null;
    return next();
  }

  if (!isSupabaseConfigured()) {
    if (token === 'demo-session') {
      req.user = {
        id: '00000000-0000-0000-0000-000000000001',
        email: 'demo@pestpatrol.local',
        isDemo: true,
      };
    }
    return next();
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase.auth.getUser(token);
    if (data?.user) {
      req.user = { ...data.user, isDemo: false };
      req.supabase = supabase;
    }
  } catch {
    req.user = null;
  }
  next();
}
