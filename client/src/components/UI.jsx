import React from 'react';
import { Loader2, X } from 'lucide-react';

export function StatCard({ icon: Icon, label, value, subtext, accent = 'forest' }) {
  const accentMap = {
    forest: 'bg-forest-100 text-forest-800',
    red: 'bg-red-50 text-red-600',
    emerald: 'bg-emerald-100 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
  }[accent] || 'bg-forest-100 text-forest-800';

  return (
    <div className="pp-card-hover p-5 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-forest-800/65">{label}</p>
        <p className="mt-2 text-3xl font-extrabold text-forest-950 tracking-tight">{value}</p>
        {subtext && <p className="mt-1 text-xs text-slate-500 truncate">{subtext}</p>}
      </div>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${accentMap}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );
}

export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-forest-800">
      <Loader2 className="w-8 h-8 animate-spin text-forest-600" />
      <p className="text-sm font-medium text-forest-800/80">{label}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 rounded-2xl border border-dashed border-forest-200 bg-forest-50/40">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-forest-100 text-forest-700 flex items-center justify-center mb-4">
          <Icon className="w-7 h-7" />
        </div>
      )}
      <h3 className="text-base font-bold text-forest-950">{title}</h3>
      <p className="mt-1.5 text-sm text-slate-600 max-w-md">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, subtitle, maxWidth = 'max-w-lg', children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/50 backdrop-blur-sm animate-fade-in">
      <div
        className={`relative w-full ${maxWidth} max-h-[90vh] flex flex-col bg-white rounded-3xl border border-forest-100 shadow-2xl animate-fade-up overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-forest-100 shrink-0">
          <div>
            <h2 className="text-lg font-extrabold text-forest-950">{title}</h2>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-500 hover:bg-forest-50 hover:text-forest-900 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmText = 'Delete', busy = false }) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
      <p className="text-sm text-slate-600 leading-relaxed">{message}</p>
      <div className="mt-6 flex items-center justify-end gap-3">
        <button onClick={onClose} className="pp-btn-secondary" disabled={busy}>
          Cancel
        </button>
        <button onClick={onConfirm} className="pp-btn-danger" disabled={busy}>
          {busy ? 'Please wait...' : confirmText}
        </button>
      </div>
    </Modal>
  );
}
