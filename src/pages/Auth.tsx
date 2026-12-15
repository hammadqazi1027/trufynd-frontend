/**
 * FILE: web/src/pages/Auth.tsx
 * WHAT: Login and registration page including demo login and human verification.
 */
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, Sparkles, Star, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../lib/api';
import { cn } from '../lib/format';
import { DEMO_ENABLED } from '../lib/env';
import { safeNextPath } from '../lib/url';
import { writeString } from '../lib/storage';
import { Recaptcha } from '../components/Recaptcha';

function AuthVisual() {
  return (
    <div className="relative hidden overflow-hidden rounded-[2rem] bg-forest-deep lg:block">
      <img src="/img/hero-interior.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
      <div className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/50 to-forest-deep/10" />
      <div className="relative flex h-full flex-col justify-between p-8">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/20 bg-white/10">
            <ShieldCheck size={18} className="text-gold" />
          </span>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-white/60">The trust layer</p>
        </div>

        <div>
          <div className="mb-5 flex -space-x-2">
            {['/img/house-1.jpg', '/img/flat-1.jpg', '/img/car-2.jpg', '/img/plot-2.jpg'].map((src) => (
              <img key={src} src={src} alt="" className="h-10 w-10 rounded-full border-2 border-forest-deep object-cover" />
            ))}
            <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-forest-deep bg-cream text-[11px] font-black text-forest">
              70k
            </span>
          </div>
          <p className="display max-w-sm text-[32px] font-semibold leading-[1.05] text-white">
            “I compared three ads, read one trust report, and skipped the one that looked too good.”
          </p>
          <p className="mt-4 text-[11px] font-bold text-white/50">A Trufynd buyer in Islamabad</p>

          <div className="mt-6 space-y-2">
            {[
              'Read the five checks and the evidence',
              'Save listings and track price changes',
              'Report an ad in two taps',
            ].map((item) => (
              <p key={item} className="flex items-center gap-2 text-[11.5px] font-semibold text-white/65">
                <span className="grid h-4 w-4 place-items-center rounded-full bg-gold/20 text-gold">
                  <Check size={9} strokeWidth={3} />
                </span>
                {item}
              </p>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-white/40">Average trust score</p>
            <p className="display mt-1 text-2xl font-semibold text-white">72 <span className="text-sm text-white/40">/ 100</span></p>
          </div>
          <div className="flex items-center gap-1 text-gold">
            {[0, 1, 2, 3, 4].map((i) => <Star key={i} size={11} fill="currentColor" />)}
          </div>
        </div>
      </div>
    </div>
  );
}

function AuthShell({ mode }: { mode: 'login' | 'register' }) {
  const isLogin = mode === 'login';
  const { user, loading, login, register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNextPath(params.get('next'));

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [captcha, setCaptcha] = useState('');
  const [captchaKey, setCaptchaKey] = useState(0);
  const [error, setError] = useState('');
  const skipRedirect = useRef(false);

  useEffect(() => {
    if (!loading && user && !skipRedirect.current) navigate(next, { replace: true });
  }, [user, loading, navigate, next]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (!isLogin && name.trim().length < 2) return setError('Please enter your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return setError('Please enter a valid email address.');
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    if (!isLogin && password !== confirm) return setError('Passwords do not match.');
    if (!captcha) return setError('Please complete the human verification.');

    setSubmitting(true);
    try {
      if (isLogin) {
        await login(email, password, captcha);
        toast('Welcome back.', 'success');
        navigate(next, { replace: true });
      } else {
        skipRedirect.current = true;
        await register(name.trim(), email, password, captcha);
        writeString('tf_onboarding_pending', 'true');
        toast('Account created. We are sending a six-digit code to your email.', 'success');
        navigate(`/verify?welcome=1&next=${encodeURIComponent(next)}`, { replace: true });
      }
    } catch (err) {
      skipRedirect.current = false;
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
      setCaptcha('');
      setCaptchaKey((key) => key + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const demoLogin = async () => {
    setSubmitting(true);
    setError('');
    try {
      await login('demo@trufynd.pk', 'Trufynd@123');
      toast('Signed in to the demo workspace.', 'success');
      navigate(next, { replace: true });
    } catch {
      setError('The demo account is not available right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-x grid gap-8 py-8 sm:py-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-10">
      <div className="mx-auto w-full max-w-[440px] py-4">
        <span className="eyebrow">
          <Sparkles size={12} className="text-gold" /> {isLogin ? 'Welcome back' : 'Free account'}
        </span>
        <h1 className="display mt-3 text-[38px] font-semibold leading-none tracking-[-0.04em] sm:text-[46px]">
          {isLogin ? 'Sign in to your watchlist.' : 'Know the ad before you pay.'}
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          {isLogin
            ? 'Your saved listings, alerts and reports are waiting.'
            : 'Create an account to save listings, receive price alerts and report an ad that looks wrong.'}
        </p>

        <form onSubmit={submit} className="mt-7 space-y-4">
          {!isLogin && (
            <label className="block">
              <span className="label">Full name</span>
              <span className="relative block">
                <UserRound size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-forest/40" />
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Hammad Qazi"
                  autoComplete="name"
                  maxLength={80}
                  className="field pl-10"
                  required
                />
              </span>
            </label>
          )}

          <label className="block">
            <span className="label">Email address</span>
            <span className="relative block">
              <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-forest/40" />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                maxLength={254}
                className="field pl-10"
                required
              />
            </span>
          </label>

          <label className="block">
            <span className="label">Password</span>
            <span className="relative block">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-forest/40" />
              <input
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={isLogin ? 'Your password' : 'At least 8 characters'}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                maxLength={128}
                className="field px-10"
                required
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:text-ink"
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                {show ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </span>
          </label>

          {!isLogin && (
            <label className="block">
              <span className="label">Confirm password</span>
              <span className="relative block">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-forest/40" />
                <input
                  type={show ? 'text' : 'password'}
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  maxLength={128}
                  className="field pl-10"
                  required
                />
              </span>
            </label>
          )}

          <Recaptcha key={captchaKey} onChange={setCaptcha} />

          {error && (
            <div role="alert" className="rounded-2xl border border-risk/20 bg-risk-soft px-4 py-3 text-[12px] font-bold text-risk-deep">
              {error}
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5">
            {submitting ? <Loader2 size={16} className="animate-spin" /> : null}
            {isLogin ? 'Sign in' : 'Create account'} <ArrowRight size={15} />
          </button>
        </form>

        {DEMO_ENABLED && (
          <>
            <div className="my-5 flex items-center gap-3">
              <span className="h-px flex-1 bg-line" />
              <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-muted">or try the demo</span>
              <span className="h-px flex-1 bg-line" />
            </div>

            <button type="button" onClick={demoLogin} disabled={submitting} className="btn-outline w-full">
              <ShieldCheck size={15} className="text-forest" /> Open the demo workspace
            </button>
            <p className="mt-2 text-center text-[11px] font-semibold text-muted">
              Demo account · pre-loaded watchlist and alerts
            </p>
          </>
        )}

        <p className="mt-6 text-center text-[12px] font-semibold text-muted">
          {isLogin ? (
            <>New to Trufynd? <Link to="/register" className="link-underline">Create a free account</Link></>
          ) : (
            <>Already have an account? <Link to="/login" className="link-underline">Sign in</Link></>
          )}
        </p>

      </div>

      <AuthVisual />
    </div>
  );
}

export function LoginPage() {
  return <AuthShell mode="login" />;
}

export function RegisterPage() {
  return <AuthShell mode="register" />;
}
