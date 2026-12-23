import React from 'react';
import {
  Sparkles,
  ShieldCheck,
  Repeat,
  MapPin,
  Baby,
  PhoneCall,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { Link } from 'react-router-dom';

function ListSection({ icon: Icon, title, items = [], tone = 'forest' }) {
  if (!items || items.length === 0) return null;
  const tones = {
    forest: 'bg-forest-50 border-forest-100 text-forest-800',
    emerald: 'bg-emerald-50 border-emerald-100 text-emerald-800',
    sky: 'bg-sky-50 border-sky-100 text-sky-800',
    amber: 'bg-amber-50 border-amber-100 text-amber-800',
    violet: 'bg-purple-50 border-purple-100 text-purple-800',
  }[tone] || 'bg-forest-50 border-forest-100 text-forest-800';

  return (
    <div className={`rounded-2xl border p-4 ${tones}`}>
      <div className="flex items-center gap-2 mb-2.5">
        <Icon className="w-4 h-4 shrink-0" />
        <h4 className="text-sm font-bold">{title}</h4>
      </div>
      <ul className="space-y-1.5 text-sm text-forest-950/85">
        {items.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-forest-600" />
            <span className="leading-snug">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SafeTreatmentPanel({ treatment, showProLink = true }) {
  if (!treatment) return null;

  const cleaning = treatment.cleaningMethods || treatment.cleaning_methods || [];
  const safe = treatment.safeTreatments || treatment.safe_treatments || [];
  const prevention = treatment.preventionTechniques || treatment.prevention_techniques || [];
  const areas = treatment.inspectionAreas || treatment.inspection_areas || [];
  const childPet = treatment.childPetSafety || treatment.child_pet_safety || [];
  const whenToCall = treatment.whenToCallProfessional || treatment.when_to_call_professional || '';
  const disclaimer =
    treatment.safetyDisclaimer ||
    treatment.safety_disclaimer ||
    'Always follow product label directions. Never mix chemicals or pesticides. Consult qualified pest-control professionals for serious or persistent infestations.';

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
        <AlertTriangle className="w-5 h-5 shrink-0 text-amber-700 mt-0.5" />
        <div className="text-xs sm:text-sm leading-relaxed">
          <p className="font-bold text-amber-900">Safety First — Never Mix Chemicals</p>
          <p className="mt-0.5">{disclaimer}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ListSection icon={Sparkles} title="Recommended Cleaning Methods" items={cleaning} tone="forest" />
        <ListSection icon={ShieldCheck} title="Safe Treatment Options" items={safe} tone="emerald" />
        <ListSection icon={Repeat} title="Prevention Techniques" items={prevention} tone="sky" />
        <ListSection icon={MapPin} title="Places to Inspect in the House" items={areas} tone="amber" />
      </div>

      <ListSection icon={Baby} title="Child & Pet Safety Precautions" items={childPet} tone="violet" />

      {whenToCall && (
        <div className="rounded-2xl border border-red-200 bg-red-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <PhoneCall className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-red-900">When to Call a Professional</h4>
              <p className="text-sm text-red-900/85 mt-0.5 leading-snug">{whenToCall}</p>
            </div>
          </div>
          {showProLink && (
            <Link to="/professionals" className="pp-btn-secondary shrink-0 border-red-200 bg-white text-red-700 hover:bg-red-50">
              Find Professionals
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
