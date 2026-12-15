/**
 * FILE: web/src/components/ConfirmDialog.tsx
 * WHAT: Reusable confirmation modal for destructive actions.
 */
import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { cn } from '../lib/format';

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  tone = 'danger',
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  tone?: 'danger' | 'primary';
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[92] grid place-items-center bg-forest-deep/50 p-4 backdrop-blur-sm">
      <button type="button" className="absolute inset-0" onClick={onCancel} aria-label="Close" />
      <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" className="relative w-full max-w-md rounded-[1.5rem] border border-line bg-cream p-6 shadow-lift animate-fade-up">
        <div className="flex items-start gap-3">
          <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl', tone === 'danger' ? 'bg-risk-soft text-risk' : 'bg-mint-soft text-forest')}>
            <AlertTriangle size={18} />
          </span>
          <div>
            <h2 id="confirm-title" className="text-sm font-semibold">{title}</h2>
            <p className="mt-1.5 text-[11.5px] leading-5 text-muted">{description}</p>
          </div>
          <button type="button" onClick={onCancel} className="ml-auto rounded-full p-1 text-muted hover:bg-paper" aria-label="Close">
            <X size={14} />
          </button>
        </div>
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={onCancel} className="btn-outline flex-1">Cancel</button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={cn('btn flex-1', tone === 'danger' ? 'bg-risk text-white hover:bg-risk-deep' : 'btn-primary')}
          >
            {busy ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
