import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env, isGeminiConfigured, isSupabaseConfigured } from './config/env.js';
import identifyRouter from './routes/identify.js';
import reportsRouter from './routes/reports.js';
import tasksRouter from './routes/tasks.js';
import professionalsRouter from './routes/professionals.js';
import profileRouter from './routes/profile.js';

const app = express();

// Security & CORS
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      const allowed = [env.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'];
      if (allowed.includes(origin) || origin.startsWith('http://localhost:')) {
        return cb(null, true);
      }
      cb(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

// Health & configuration status (never leaks secret values!)
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'PestPatrol API',
    tagline: 'Identify. Protect. Prevent.',
    timestamp: new Date().toISOString(),
    config: {
      geminiConfigured: isGeminiConfigured(),
      geminiModel: isGeminiConfigured() ? env.geminiModel : null,
      supabaseConfigured: isSupabaseConfigured(),
      demoMode: !isGeminiConfigured() || !isSupabaseConfigured(),
    },
  });
});

// API Routes
app.use('/api/identify', identifyRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/professionals', professionalsRouter);
app.use('/api/profile', profileRouter);

// 404 handler
app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(env.port, () => {
  console.log(`\n PestPatrol API running on http://localhost:${env.port}`);
  console.log(`  - Gemini Vision API: ${isGeminiConfigured() ? `LIVE (${env.geminiModel})` : 'NOT SET (Demo Mode)'}`);
  console.log(`  - Supabase Database: ${isSupabaseConfigured() ? 'LIVE' : 'NOT SET (Demo Mode)'}\n`);
});
