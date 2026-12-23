import React from 'react';
import { ShieldAlert, ShieldCheck, Shield } from 'lucide-react';

export function RiskBadge({ level = 'Low' }) {
  const styles = {
    Low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Medium: 'bg-amber-50 text-amber-700 border-amber-200',
    High: 'bg-red-50 text-red-700 border-red-200',
  }[level] || 'bg-slate-50 text-slate-700 border-slate-200';

  const Icon = { Low: ShieldCheck, Medium: Shield, High: ShieldAlert }[level] || Shield;

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles}`}>
      <Icon className="w-3.5 h-3.5" />
      {level} Risk
    </span>
  );
}

export function StatusBadge({ status = 'Active' }) {
  const styles = {
    Active: 'bg-red-50 text-red-700 border-red-200',
    Monitoring: 'bg-amber-50 text-amber-700 border-amber-200',
    Resolved: 'bg-forest-50 text-forest-700 border-forest-200',
    'Pending (Demo)': 'bg-sky-50 text-sky-700 border-sky-200',
    Submitted: 'bg-forest-50 text-forest-700 border-forest-200',
  }[status] || 'bg-slate-50 text-slate-700 border-slate-200';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles}`}>
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === 'Active'
            ? 'bg-red-500'
            : status === 'Monitoring'
            ? 'bg-amber-500'
            : status === 'Resolved'
            ? 'bg-forest-600'
            : 'bg-sky-500'
        }`}
      />
      {status}
    </span>
  );
}
