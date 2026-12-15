/**
 * FILE: web/src/components/ReportModal.tsx
 * WHAT: Report-listing dialog with reason, comment and private proof file uploads.
 */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Flag, Loader2, Paperclip, Trash2, X } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import type { UploadResult } from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { cn } from '../lib/format';

const REASONS = [
  { value: 'stolen_photos', label: 'Photos copied from another ad', hint: 'Same images appear on a different listing' },
  { value: 'fake_price', label: 'Price looks fake or bait', hint: 'Far below the normal price to attract calls' },
  { value: 'fake_seller', label: 'Seller identity looks fake', hint: 'Name, agency or phone number does not match' },
  { value: 'already_sold', label: 'Already sold or unavailable', hint: 'The property or car is no longer for sale' },
  { value: 'scam_message', label: 'Asked for advance payment', hint: 'Token, Easypaisa, bank transfer or “no visit”' },
  { value: 'other', label: 'Something else', hint: 'Tell us in your own words' },
];

export function ReportButton({
  uid,
  onScoreChange,
  className,
  variant = 'button',
}: {
  uid: string;
  onScoreChange?: (score: number, band: string) => void;
  className?: string;
  variant?: 'button' | 'icon';
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [comment, setComment] = useState('');
  const [proofs, setProofs] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ score: number; openReports: number; proofCount?: number } | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  const start = () => {
    if (!user) {
      toast('Sign in to report a listing.', 'info');
      navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }
    setOpen(true);
    setResult(null);
    setReason('');
    setComment('');
    setProofs([]);
  };

  const addProofs = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const next: File[] = [];
    for (const file of Array.from(files)) {
      if (proofs.length + next.length >= 5) {
        toast('You can attach up to 5 proof files.', 'error');
        break;
      }
      if (!/^(image\/(jpeg|png|webp)|application\/pdf)$/i.test(file.type)) {
        toast(`${file.name}: use a JPG, PNG, WebP image or PDF.`, 'error');
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast(`${file.name}: each proof file must be 5 MB or smaller.`, 'error');
        continue;
      }
      next.push(file);
    }
    if (next.length) setProofs((prev) => [...prev, ...next].slice(0, 5));
  };

  const submit = async () => {
    if (!reason) {
      toast('Choose a reason first.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const proofIds: number[] = [];
      for (const file of proofs) {
        const uploaded = await api.upload<UploadResult>('/uploads?kind=report_proof', file);
        proofIds.push(uploaded.id);
      }
      const res = await api.post<{ score: number; band: string; openReports: number; proofCount?: number }>(
        `/listings/${uid}/report`,
        { reason, comment, proofIds },
      );
      setResult({ score: res.score, openReports: res.openReports, proofCount: res.proofCount ?? proofIds.length });
      onScoreChange?.(res.score, res.band);
      window.dispatchEvent(new Event('tf:alerts-changed'));
      toast(
        proofIds.length
          ? `Report received with ${proofIds.length} proof file${proofIds.length === 1 ? '' : 's'}. The trust score has been recalculated.`
          : 'Report received. The trust score has been recalculated.',
        'success',
      );
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not submit the report.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {variant === 'icon' ? (
        <button
          type="button"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            start();
          }}
          className={cn(
            'grid h-10 w-10 place-items-center rounded-[7px] border border-white/40 bg-cream/90 text-ink/70 backdrop-blur transition hover:bg-surface hover:text-risk-deep',
            className,
          )}
          aria-label="Report listing"
          title="Report listing"
        >
          <Flag size={15} />
        </button>
      ) : (
        <button type="button" onClick={start} className={cn('btn-outline', className)}>
          <Flag size={15} /> Report
        </button>
      )}

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[90] flex items-end justify-center bg-forest-deep/45 p-0 backdrop-blur-sm sm:items-center sm:p-6">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="report-title"
              className="flat-modal max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] border border-line bg-cream p-6 shadow-lift animate-fade-up sm:rounded-[2rem]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="eyebrow">
                    <AlertTriangle size={12} /> Buyer report
                  </span>
                  <h2 id="report-title" className="display mt-2 text-2xl font-semibold">
                    {result ? 'Thank you for the report' : 'What looks wrong with this listing?'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-full bg-surface text-muted hover:text-ink"
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>

              {result ? (
                <div className="mt-6">
                  <div className="flex items-center gap-3 rounded-2xl bg-safe-soft p-4 text-safe-deep">
                    <CheckCircle2 size={22} />
                    <div>
                      <p className="text-sm font-extrabold">Your report is now open</p>
                      <p className="text-xs opacity-80">
                        It counts in the trust score until a moderator reviews it.
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-line bg-surface p-4 text-center">
                      <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">New score</p>
                      <p className="display mt-1 text-3xl font-semibold">{result.score}</p>
                    </div>
                    <div className="rounded-2xl border border-line bg-surface p-4 text-center">
                      <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">Open reports</p>
                      <p className="display mt-1 text-3xl font-semibold">{result.openReports}</p>
                    </div>
                  </div>
                  <p className="mt-4 text-xs leading-5 text-muted">
                    {result.proofCount ? `${result.proofCount} proof file${result.proofCount === 1 ? '' : 's'} attached for review. ` : ''}
                    Trufynd never removes an ad automatically. A moderator reviews reports and their proof before any
                    listing is removed.
                  </p>
                  <button type="button" onClick={() => setOpen(false)} className="btn-primary mt-5 w-full">
                    Done
                  </button>
                </div>
              ) : (
                <>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    Reports are anonymous to the seller, but we attach them to your account so the same buyer cannot
                    report an ad twice.
                  </p>
                  <fieldset className="mt-5 space-y-2">
                    <legend className="sr-only">Report reason</legend>
                    {REASONS.map((item) => (
                      <label
                        key={item.value}
                        className={cn(
                          'flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition',
                          reason === item.value
                            ? 'border-forest/30 bg-mint-soft ring-1 ring-forest/15'
                            : 'border-line bg-surface hover:border-forest/20',
                        )}
                      >
                        <input
                          type="radio"
                          name="reason"
                          value={item.value}
                          checked={reason === item.value}
                          onChange={(event) => setReason(event.target.value)}
                          className="mt-1 h-4 w-4 accent-forest"
                        />
                        <span>
                          <span className="block text-[13px] font-extrabold">{item.label}</span>
                          <span className="mt-0.5 block text-[11px] leading-4 text-muted">{item.hint}</span>
                        </span>
                      </label>
                    ))}
                  </fieldset>
                  <label className="mt-4 block">
                    <span className="label">Optional comment</span>
                    <textarea
                      value={comment}
                      onChange={(event) => setComment(event.target.value.slice(0, 700))}
                      rows={3}
                      maxLength={700}
                      placeholder="What did you notice? Phone number, copied photos, payment request…"
                      className="field resize-none"
                    />
                  </label>

                  <div className="mt-4">
                    <span className="label">Submit proof <span className="font-normal normal-case text-muted">(optional, up to 5 files)</span></span>
                    <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 border border-dashed border-line bg-paper px-4 py-4 text-center transition hover:border-forest/30">
                      <input
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        className="hidden"
                        onChange={(event) => {
                          addProofs(event.target.files);
                          event.target.value = '';
                        }}
                      />
                      <Paperclip size={16} className="text-forest/60" />
                      <span className="text-[12px] font-bold text-ink/80">Attach screenshot or PDF proof</span>
                    </label>
                    {proofs.length > 0 && (
                      <ul className="mt-2 space-y-1.5">
                        {proofs.map((file, index) => (
                          <li key={`${file.name}-${index}`} className="flex items-center justify-between gap-2 border border-line bg-paper px-3 py-2">
                            <span className="min-w-0 truncate text-[11.5px] font-semibold text-ink/75">
                              {file.name} <span className="text-muted">· {(file.size / 1024 / 1024).toFixed(2)} MB</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => setProofs((prev) => prev.filter((_, i) => i !== index))}
                              className="grid h-7 w-7 shrink-0 place-items-center text-risk-deep hover:bg-risk-soft"
                              aria-label={`Remove ${file.name}`}
                            >
                              <Trash2 size={13} />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="mt-1.5 text-[11px] leading-4 text-muted">
                      Examples: chat screenshot, payment request, or the original ad the photos were copied from. Proof
                      files are visible only to you and moderators.
                    </p>
                  </div>

                  <div className="mt-5 flex gap-2">
                    <button type="button" onClick={() => setOpen(false)} className="btn-outline flex-1">
                      Cancel
                    </button>
                    <button type="button" onClick={submit} disabled={submitting || !reason} className="btn-primary flex-1">
                      {submitting ? <Loader2 size={16} className="animate-spin" /> : <Flag size={15} />}
                      {submitting && proofs.length > 0 ? 'Uploading proof…' : 'Submit report'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
