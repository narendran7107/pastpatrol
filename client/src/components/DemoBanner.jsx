import React from 'react';
import { FlaskConical } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function DemoBanner({ compact = false }) {
  const { systemStatus, isDemoAuth } = useAuth();
  if (!systemStatus.demoMode && !isDemoAuth) return null;

  const missing = [];
  if (!systemStatus.supabaseConfigured) missing.push('Supabase DB/Auth');
  if (!systemStatus.geminiConfigured) missing.push('Gemini Vision API');

  return (
    <div
      className={`flex items-start sm:items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 text-amber-900 ${
        compact ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-xs sm:text-sm'
      }`}
    >
      <FlaskConical className="w-4 h-4 shrink-0 text-amber-700 mt-0.5 sm:mt-0" />
      <p className="leading-snug">
        <span className="font-bold">Demo Mode Active:</span>{' '}
        {missing.length > 0
          ? `${missing.join(' & ')} not configured — using clearly labelled local sample mode. Configure .env for live cloud & AI services.`
          : 'Running with local demo session.'}
      </p>
    </div>
  );
}
