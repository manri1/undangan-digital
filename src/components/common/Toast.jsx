import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export function Toast({ toast, onClose }) {
  if (!toast) return null;

  const styles = {
    success: 'bg-navy-900 text-white border-gold-500/50',
    error: 'bg-rose-900 text-white border-rose-400/50',
    info: 'bg-navy-900 text-white border-electric-400/50',
  };

  const Icon =
    toast.type === 'success'
      ? CheckCircle2
      : toast.type === 'error'
        ? AlertCircle
        : Info;

  const iconColor =
    toast.type === 'success'
      ? 'text-gold-400'
      : toast.type === 'error'
        ? 'text-rose-300'
        : 'text-electric-400';

  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[100] -translate-x-1/2 px-4 sm:bottom-6">
      <div
        className={`pointer-events-auto animate-fade-in-up flex max-w-md items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium shadow-2xl ${
          styles[toast.type] || styles.info
        }`}
        role="status"
      >
        <Icon className={`h-4.5 w-4.5 shrink-0 ${iconColor}`} />
        <span>{toast.message}</span>
        <button
          type="button"
          onClick={onClose}
          className="ml-1 rounded-lg p-1 text-white/60 transition hover:bg-white/10 hover:text-white"
          aria-label="Tutup notifikasi"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
