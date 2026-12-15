/**
 * FILE: web/src/pages/VerifySeller.tsx
 * WHAT: Account email (Gmail) OTP verification page.
 */
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Clock,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EmptyState } from '../components/EmptyState';
import { cn } from '../lib/format';
import { DEMO_ENABLED } from '../lib/env';
import { safeNextPath } from '../lib/url';

type Step = 'email' | 'code' | 'done';

export function VerifyPage() {
  const { user, loading: authLoading, refresh } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const welcome = new URLSearchParams(location.search).get('welcome') === '1';
  const next = safeNextPath(new URLSearchParams(location.search).get('next'));
  const autoStarted = useRef(false);
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [devCode, setDevCode] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [code, setCode] = useState<string[]>(Array(6).fill(''));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (!user) return;
    if (user.emailVerified) {
      setStep('done');
      setEmail(user.email);
    }
    api
      .get<{ verified: boolean; email: string }>('/verify/email/status')
      .then((res) => {
        setEmail(res.email);
        if (res.verified) setStep('done');
      })
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    if (step !== 'code') return;
    const timer = window.setInterval(() => setSeconds((value) => (value > 0 ? value - 1 : 0)), 1000);
    return () => window.clearInterval(timer);
  }, [step]);

  const start = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post<{ email: string; sent: boolean; devCode?: string; expiresInSeconds: number }>(
        '/verify/email/start',
      );
      setEmail(res.email);
      setDevCode(res.devCode || '');
      setSeconds(res.expiresInSeconds || 600);
      setSent(res.sent);
      setStep('code');
      setCode(Array(6).fill(''));
      window.setTimeout(() => inputs.current[0]?.focus(), 100);
      toast(res.sent ? `A verification code was sent to ${res.email}.` : DEMO_ENABLED ? 'Email delivery is not configured; use the demo code shown.' : 'Email delivery is not configured. Please try again later.', 'info');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send the verification email.');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!welcome || autoStarted.current || authLoading || !user || user.emailVerified || step !== 'email') return;
    autoStarted.current = true;
    void start();
  }, [welcome, authLoading, user, step]);

  const skip = () => {
    navigate(welcome ? `/welcome?next=${encodeURIComponent(next)}` : '/search');
  };

  const confirm = async (value = code.join('')) => {
    if (value.length !== 6) {
      setError('Enter all six digits.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.post('/verify/email/confirm', { code: value });
      setStep('done');
      await refresh();
      window.dispatchEvent(new Event('tf:alerts-changed'));
      toast('Gmail verified. Your verified badge is ready.', 'success');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not verify the code.');
      setCode(Array(6).fill(''));
      inputs.current[0]?.focus();
    } finally {
      setSubmitting(false);
    }
  };

  const onDigit = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...code];
    next[index] = digit;
    setCode(next);
    if (digit && index < 5) inputs.current[index + 1]?.focus();
    if (next.every((d) => d)) confirm(next.join(''));
  };

  const onKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !code[index] && index > 0) inputs.current[index - 1]?.focus();
  };

  const onPaste = (event: React.ClipboardEvent) => {
    const text = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!text) return;
    event.preventDefault();
    const next = Array(6).fill('').map((_, i) => text[i] || '');
    setCode(next);
    if (text.length === 6) confirm(text);
    else inputs.current[text.length]?.focus();
  };

  if (authLoading) {
    return <div className="container-x py-16"><div className="skeleton mx-auto h-96 max-w-4xl rounded-[2rem]" /></div>;
  }

  if (!user) {
    return (
      <div className="container-x py-16">
        <EmptyState
          icon="trust"
          title="Sign in to verify your email"
          description="Only a signed-in user can request a Gmail verification code. Verification adds a verified badge to your Trufynd profile."
          action={<Link to={`/login?next=${encodeURIComponent(location.pathname)}`} className="btn-primary">Sign in</Link>}
        />
      </div>
    );
  }

  const expired = step === 'code' && seconds === 0;

  return (
    <div className="container-x py-8 sm:py-12">
      <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-stretch">
        <div className="surface-dark grain relative overflow-hidden rounded-[2rem] p-6 text-white sm:p-9">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border-[20px] border-gold/15" />
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-white/60">
            <Mail size={12} className="text-gold" /> Gmail verification
          </span>
          <h1 className="display mt-5 max-w-md text-4xl font-semibold leading-[1.02] sm:text-[48px]">
            One email. A <span className="text-gold">verified</span> badge.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-white/60">
            We email a six-digit code to your Gmail address. It proves there is a real person behind the account and
            adds a verified badge to your Trufynd profile.
          </p>

          <div className="mt-7 space-y-3">
            {[
              ['We send a six-digit code by email', 'Delivered through a Gmail account / SMTP.'],
              ['Five attempts only', 'Incorrect attempts are rate-limited and the code expires.'],
              ['The badge follows the email', 'Changing the email address resets the verification.'],
            ].map(([title, copy], index) => (
              <div key={title} className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold/15 text-[11px] font-black text-gold">
                  {index + 1}
                </span>
                <div>
                  <p className="text-[12px] font-extrabold">{title}</p>
                  <p className="mt-0.5 text-[11px] leading-4 text-white/70">{copy}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-7 flex items-center gap-3 rounded-2xl border border-gold/20 bg-gold/[0.08] p-4">
            <Sparkles size={20} className="shrink-0 text-gold" />
            <p className="text-[11px] leading-5 text-white/60">
              Gmail SMTP is configurable with `TRUEFYND_MAIL_USERNAME` and a Google App Password. Without those
              credentials the FYP demo shows the code on screen.
            </p>
          </div>
        </div>

        <div className="card self-center p-5 sm:p-7">
          <div className="flex items-center gap-2">
            {['Email', 'Code', 'Badge'].map((label, index) => {
              const stepIndex = step === 'email' ? 0 : step === 'code' ? 1 : 2;
              return (
                <div key={label} className="flex flex-1 items-center gap-2">
                  <span className={cn('grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-black', index <= stepIndex ? 'bg-forest text-white' : 'bg-paper text-muted')}>
                    {index < stepIndex ? <Check size={11} strokeWidth={3} /> : index + 1}
                  </span>
                  <span className={cn('text-[11px] font-extrabold uppercase tracking-[0.1em]', index <= stepIndex ? 'text-forest' : 'text-muted')}>{label}</span>
                  {index < 2 && <span className={cn('h-px flex-1', index < stepIndex ? 'bg-forest/30' : 'bg-line')} />}
                </div>
              );
            })}
          </div>

          {step === 'email' && (
            <div className="mt-7">
              <h2 className="display text-2xl font-semibold">Verify your Gmail address</h2>
              <p className="mt-1.5 text-[12px] leading-5 text-muted">
                We will send the code to the email on your account. Make sure you can open it.
              </p>
              <div className="mt-5 rounded-2xl border border-line bg-paper/70 p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">Account email</p>
                <p className="mt-1 flex items-center gap-2 text-[14px] font-extrabold">
                  <Mail size={15} className="text-forest/60" /> {email || user.email}
                </p>
              </div>
              {error && <p className="mt-2 rounded-xl bg-risk-soft px-3 py-2 text-[11px] font-bold text-risk-deep">{error}</p>}
              <button type="button" onClick={start} disabled={submitting} className="btn-primary mt-5 w-full py-3.5">
                {submitting ? <Loader2 size={16} className="animate-spin" /> : <Mail size={15} />}
                Send code to Gmail
              </button>
              <p className="mt-3 text-center text-[11px] leading-4 text-muted">
                The code is stored as a hash, expires after 10 minutes and allows five attempts.
              </p>
              <button type="button" onClick={skip} className="mt-2 w-full py-2 text-[11px] font-extrabold text-muted hover:text-ink">
                Skip for now
              </button>
            </div>
          )}

          {step === 'code' && (
            <div className="mt-7">
              <h2 className="display text-2xl font-semibold">Enter the code</h2>
              <p className="mt-1.5 text-[12px] leading-5 text-muted">
                {sent ? 'We sent a six-digit code to' : DEMO_ENABLED ? 'Email delivery is not configured in this demo. Use the code below for' : 'Email delivery is not configured. Contact support or try again later for'} <span className="font-extrabold text-ink">{email}</span>.
              </p>

              {DEMO_ENABLED && devCode && (
                <div className="mt-4 flex items-center justify-between rounded-2xl border border-gold/25 bg-gold-soft/60 px-4 py-3">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-gold-deep">Demo email code</p>
                    <p className="display mt-0.5 text-2xl font-semibold tracking-[0.2em] text-forest">{devCode}</p>
                  </div>
                  <button type="button" onClick={() => { setCode(devCode.split('')); confirm(devCode); }} className="btn-gold btn-sm">
                    Fill code
                  </button>
                </div>
              )}

              <div className="mt-5 flex justify-between gap-1.5" onPaste={onPaste}>
                {code.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => { inputs.current[index] = el; }}
                    value={digit}
                    onChange={(event) => onDigit(index, event.target.value)}
                    onKeyDown={(event) => onKeyDown(index, event)}
                    inputMode="numeric"
                    maxLength={1}
                    className="h-14 w-full rounded-xl border border-line bg-surface text-center text-xl font-black text-ink focus:border-forest/40 focus:outline-none focus:ring-4 focus:ring-forest/10"
                    aria-label={`Digit ${index + 1}`}
                  />
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between text-[11px] font-bold text-muted">
                <span className="inline-flex items-center gap-1">
                  <Clock size={11} /> {expired ? 'Code expired' : `Expires in ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`}
                </span>
                <button type="button" onClick={start} className="inline-flex items-center gap-1 font-extrabold text-forest hover:underline">
                  <RefreshCw size={11} /> Resend code
                </button>
              </div>

              {error && <p className="mt-3 rounded-xl bg-risk-soft px-3 py-2 text-[11px] font-bold text-risk-deep">{error}</p>}

              <button type="button" onClick={() => confirm()} disabled={submitting || code.some((d) => !d)} className="btn-primary mt-5 w-full py-3.5">
                {submitting ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={15} />}
                Verify Gmail
              </button>
              <button type="button" onClick={() => setStep('email')} className="mt-2 w-full py-2 text-[11px] font-extrabold text-muted hover:text-ink">
                Back to email
              </button>
              <button type="button" onClick={skip} className="w-full py-2 text-[11px] font-extrabold text-muted hover:text-ink">
                Skip for now
              </button>
            </div>
          )}

          {step === 'done' && (
            <div className="mt-7 text-center">
              <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-safe-soft text-safe ring-8 ring-safe-soft/50">
                <BadgeCheck size={38} strokeWidth={1.7} />
              </span>
              <h2 className="display mt-5 text-3xl font-semibold">Email verified</h2>
              <p className="mt-2 text-[12px] leading-5 text-muted">
                {email || user.email} is now linked to your account. Your verified email badge is ready.
              </p>
              <div className="mx-auto mt-5 max-w-xs rounded-2xl border border-safe/15 bg-safe-soft/60 p-4">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-safe-deep">
                  <BadgeCheck size={13} /> Verified email
                </p>
                <p className="mt-1 text-[11px] font-semibold text-safe-deep/70">Verified email badge</p>
              </div>
              <div className="mt-6 flex flex-col gap-2">
                {welcome ? (
                  <Link to={`/welcome?next=${encodeURIComponent(next)}`} className="btn-primary w-full">
                    Continue to onboarding <ArrowRight size={15} />
                  </Link>
                ) : (
                  <Link to="/search" className="btn-primary w-full">Back to listings <ArrowRight size={15} /></Link>
                )}
                <Link to="/watchlist" className="btn-outline w-full">Open my watchlist</Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
