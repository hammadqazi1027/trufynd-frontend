import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Flag, Loader2, X } from 'lucide-react';
import { api, ApiError } from '../lib/api';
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
}: {
  uid: string;
  onScoreChange?: (score: number, band: string) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ score: number; openReports: number } | null>(null);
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
  };

  const submit = async () => {
    if (!reason) {
      toast('Choose a reason first.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post<{ score: number; band: string; openReports: number }>(`/listings/${uid}/report`, {
        reason,
        comment,
      });
      setResult({ score: res.score, openReports: res.openReports });
      onScoreChange?.(res.score, res.band);
      window.dispatchEvent(new Event('tf:alerts-changed'));
      toast('Report received. The trust score has been recalculated.', 'success');
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not submit the report.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button type="button" onClick={start} className={cn('btn-outline', className)}>
        <Flag size={15} /> Report
      </button>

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
                    Trufynd never removes an ad automatically. The seller can still respond or raise the score by
                    verifying their email address.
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
                  <div className="mt-5 flex gap-2">
                    <button type="button" onClick={() => setOpen(false)} className="btn-outline flex-1">
                      Cancel
                    </button>
                    <button type="button" onClick={submit} disabled={submitting || !reason} className="btn-primary flex-1">
                      {submitting ? <Loader2 size={16} className="animate-spin" /> : <Flag size={15} />}
                      Submit report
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
