/**
 * FILE: web/src/pages/Verification.tsx
 * WHAT: Advertiser verification page: mobile OTP via SendPK and CNIC front/back upload with status.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  BadgeCheck,
  Check,
  Clock,
  CreditCard,
  FileImage,
  Loader2,
  Phone,
  RefreshCw,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import type { VerificationStatus } from '../lib/types';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EmptyState } from '../components/EmptyState';
import { formatDate } from '../lib/format';

interface PhoneStartResponse {
  sent: boolean;
  phone: string;
  expiresInSeconds: number;
  resendInSeconds: number;
  devCode?: string;
  smsError?: string;
}

export function VerificationPage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const location = useLocation();

  const [status, setStatus] = useState<VerificationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [phone, setPhone] = useState('');
  const [phoneStep, setPhoneStep] = useState<'form' | 'code'>('form');
  const [phoneSending, setPhoneSending] = useState(false);
  const [phoneConfirming, setPhoneConfirming] = useState(false);
  const [code, setCode] = useState('');
  const [devCode, setDevCode] = useState('');
  const [smsWarning, setSmsWarning] = useState('');
  const [phoneDisplay, setPhoneDisplay] = useState('');

  const [cnicNumber, setCnicNumber] = useState('');
  const [cnicName, setCnicName] = useState('');
  const [front, setFront] = useState<File | null>(null);
  const [back, setBack] = useState<File | null>(null);
  const [frontPreview, setFrontPreview] = useState('');
  const [backPreview, setBackPreview] = useState('');
  const [cnicSubmitting, setCnicSubmitting] = useState(false);
  const frontRef = useRef<HTMLInputElement>(null);
  const backRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async (quiet = false) => {
    if (!user) {
      setLoading(false);
      return;
    }
    if (!quiet) setLoading(true);
    try {
      const res = await api.get<VerificationStatus>('/verify/status');
      setStatus(res);
      if (res.phone.phone) setPhone((prev) => prev || res.phone.phone || '');
      if (res.cnic.cnicName) setCnicName((prev) => prev || res.cnic.cnicName || '');
    } catch (err) {
      if (!quiet) toast(err instanceof ApiError ? err.message : 'Could not load verification status.', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = async () => {
    setRefreshing(true);
    await load(true);
    toast('Verification status refreshed.', 'success');
  };

  const startPhone = async () => {
    if (phone.replace(/\D/g, '').length < 10) {
      toast('Enter a valid Pakistani mobile number such as 03001234567.', 'error');
      return;
    }
    setPhoneSending(true);
    setSmsWarning('');
    setDevCode('');
    try {
      const res = await api.post<PhoneStartResponse>('/verify/phone/start', { phone });
      setPhoneDisplay(res.phone);
      setDevCode(res.devCode || '');
      setPhoneStep('code');
      setCode('');
      if (res.sent) toast(`Verification code sent by SMS to ${res.phone}.`, 'success');
      else {
        setSmsWarning(res.smsError ? 'SMS could not be sent right now. Use the code shown in demo mode or try again later.' : 'SMS is not configured yet. Use the demo code shown below.');
        toast('SMS delivery is unavailable; use the demo code shown.', 'info');
      }
      if (res.devCode) setCode('');
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not send the verification code.', 'error');
    } finally {
      setPhoneSending(false);
    }
  };

  const confirmPhone = async () => {
    const digits = code.replace(/\D/g, '');
    if (digits.length !== 6) {
      toast('Enter the 6-digit code.', 'error');
      return;
    }
    setPhoneConfirming(true);
    try {
      await api.post('/verify/phone/confirm', { code: digits });
      toast('Mobile number verified.', 'success');
      setPhoneStep('form');
      setDevCode('');
      setCode('');
      await load(true);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not verify the code.', 'error');
    } finally {
      setPhoneConfirming(false);
    }
  };

  const setImage = (which: 'front' | 'back', file: File | null) => {
    if (!file) {
      if (which === 'front') { setFront(null); setFrontPreview(''); }
      else { setBack(null); setBackPreview(''); }
      return;
    }
    if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) {
      toast('CNIC images must be JPG, PNG or WebP.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast('Each CNIC image must be 5 MB or smaller.', 'error');
      return;
    }
    const preview = URL.createObjectURL(file);
    if (which === 'front') { setFront(file); setFrontPreview(preview); }
    else { setBack(file); setBackPreview(preview); }
  };

  const submitCnic = async () => {
    const digits = cnicNumber.replace(/\D/g, '');
    if (digits.length !== 13) {
      toast('Enter a valid 13-digit CNIC number.', 'error');
      return;
    }
    if (cnicName.trim().length < 3) {
      toast('Enter the full name written on the CNIC.', 'error');
      return;
    }
    if (!front || !back) {
      toast('Upload both front and back images of your CNIC.', 'error');
      return;
    }
    setCnicSubmitting(true);
    try {
      const form = new FormData();
      form.append('cnicNumber', cnicNumber);
      form.append('cnicName', cnicName.trim());
      form.append('front', front);
      form.append('back', back);
      await api.uploadForm('/verify/cnic', form);
      toast('CNIC submitted. An admin will review it shortly.', 'success');
      setFront(null);
      setBack(null);
      setFrontPreview('');
      setBackPreview('');
      await load(true);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not submit your CNIC.', 'error');
    } finally {
      setCnicSubmitting(false);
    }
  };

  if (authLoading || (user && loading)) {
    return (
      <div className="container-x py-10">
        <div className="skeleton h-10 w-72" />
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="skeleton h-80" />
          <div className="skeleton h-80" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container-x py-16">
        <EmptyState
          icon="trust"
          title="Sign in to verify your advertiser account"
          description="Use one Trufynd account to browse, save listings and post your own ads after mobile and CNIC verification."
          action={
            <Link to={`/login?next=${encodeURIComponent(location.pathname)}`} className="btn-primary">
              Sign in
            </Link>
          }
        />
      </div>
    );
  }

  const phoneVerified = Boolean(status?.phone.verified);
  const cnic = status?.cnic;
  const canPost = Boolean(status?.canPostAd);

  return (
    <div className="mx-auto w-full max-w-[1120px] px-5 py-8 sm:px-8 sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow"><ShieldCheck size={12} /> Advertiser verification</span>
          <h1 className="display mt-2 text-[34px] font-semibold leading-none sm:text-[44px]">
            Verify once. Post your ads.
          </h1>
          <p className="mt-3 max-w-2xl text-[13px] leading-6 text-muted">
            Trufynd uses one account for buying and selling. Verify your mobile number with an OTP and submit your
            CNIC before any of your ads can go live.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={refresh} className="btn-outline btn-sm" disabled={refreshing}>
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} /> Refresh status
          </button>
          <Link to="/post-ad" className="btn-primary btn-sm">Post an ad</Link>
        </div>
      </div>

      <div className={`mt-6 flex items-start gap-3 border p-4 ${canPost ? 'border-safe/25 bg-safe-soft text-safe-deep' : 'border-caution/25 bg-caution-soft text-caution-deep'}`}>
        {canPost ? <BadgeCheck size={18} className="mt-0.5 shrink-0" /> : <AlertTriangle size={18} className="mt-0.5 shrink-0" />}
        <div>
          <p className="text-[13px] font-bold">{canPost ? 'You are verified to publish ads' : 'Complete both steps to activate your ads'}</p>
          <p className="mt-1 text-[11.5px] leading-5 opacity-80">
            {canPost
              ? 'Mobile number and CNIC are approved. You can create, activate and manage your ads from My ads.'
              : !phoneVerified
                ? 'Step 1 is pending: verify your mobile number with the SMS code.'
                : !cnic || cnic.status === 'none'
                  ? 'Step 2 is pending: submit your CNIC for admin review.'
                  : cnic.status === 'pending'
                    ? 'Your CNIC is under admin review. You can prepare a draft ad in the meantime.'
                    : 'Your CNIC was rejected. Review the note and resubmit it.'}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="border border-line bg-cream p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center border border-line bg-paper text-forest"><Phone size={18} /></span>
              <div>
                <p className="eyebrow">Step 1</p>
                <h2 className="display text-[22px] font-semibold">Mobile number OTP</h2>
              </div>
            </div>
            {phoneVerified && (
              <span className="inline-flex items-center gap-1 border border-safe/25 bg-safe-soft px-2 py-1 text-[11px] font-bold text-safe-deep"><Check size={12} /> Verified</span>
            )}
          </div>

          {phoneVerified ? (
            <div className="mt-5 border border-safe/20 bg-safe-soft/60 p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-safe-deep">Verified mobile</p>
              <p className="mt-1 text-[18px] font-semibold">{status?.phone.phone}</p>
              <p className="mt-1 text-[11.5px] text-muted">Verified {formatDate(status?.phone.verifiedAt)}. This number is reused on all your ads.</p>
            </div>
          ) : phoneStep === 'form' ? (
            <div className="mt-5 space-y-3">
              <label className="block">
                <span className="label">Pakistani mobile number</span>
                <input
                  value={phone}
                  onChange={(event) => setPhone(event.target.value.replace(/[^\d+\s-]/g, '').slice(0, 20))}
                  placeholder="03001234567"
                  inputMode="tel"
                  autoComplete="tel"
                  className="field"
                />
              </label>
              <p className="text-[11px] leading-5 text-muted">
                We send a 6-digit code through SendPK. The code expires in 10 minutes and is stored only as a hash.
              </p>
              <button type="button" onClick={startPhone} disabled={phoneSending} className="btn-primary">
                {phoneSending ? <Loader2 size={15} className="animate-spin" /> : <Phone size={15} />}
                Send OTP
              </button>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              <p className="text-[12px] leading-5 text-muted">
                Enter the 6-digit code sent to <span className="font-bold text-ink">{phoneDisplay || phone}</span>.
              </p>
              {smsWarning && (
                <div className="border border-caution/25 bg-caution-soft p-3 text-[11.5px] font-semibold leading-5 text-caution-deep">
                  {smsWarning}
                </div>
              )}
              {devCode && (
                <div className="flex items-center justify-between gap-3 border border-gold/25 bg-gold-soft/60 p-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-gold-deep">Demo SMS code</p>
                    <p className="display mt-0.5 text-2xl font-semibold tracking-[0.2em] text-forest">{devCode}</p>
                  </div>
                  <button type="button" onClick={() => setCode(devCode)} className="btn-gold btn-sm">Use code</button>
                </div>
              )}
              <label className="block">
                <span className="label">6-digit code</span>
                <input
                  value={code}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  inputMode="numeric"
                  maxLength={6}
                  className="field text-center text-[20px] font-semibold tracking-[0.3em]"
                />
              </label>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={confirmPhone} disabled={phoneConfirming} className="btn-primary">
                  {phoneConfirming ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
                  Verify mobile
                </button>
                <button type="button" onClick={() => { setPhoneStep('form'); setDevCode(''); setCode(''); }} className="btn-outline">
                  Change number
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="border border-line bg-cream p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center border border-line bg-paper text-forest"><CreditCard size={18} /></span>
              <div>
                <p className="eyebrow">Step 2</p>
                <h2 className="display text-[22px] font-semibold">CNIC verification</h2>
              </div>
            </div>
            {cnic?.status === 'approved' && (
              <span className="inline-flex items-center gap-1 border border-safe/25 bg-safe-soft px-2 py-1 text-[11px] font-bold text-safe-deep"><Check size={12} /> Approved</span>
            )}
            {cnic?.status === 'pending' && (
              <span className="inline-flex items-center gap-1 border border-caution/25 bg-caution-soft px-2 py-1 text-[11px] font-bold text-caution-deep"><Clock size={12} /> Pending</span>
            )}
            {cnic?.status === 'rejected' && (
              <span className="inline-flex items-center gap-1 border border-risk/25 bg-risk-soft px-2 py-1 text-[11px] font-bold text-risk-deep"><X size={12} /> Rejected</span>
            )}
          </div>

          {cnic?.status === 'approved' ? (
            <div className="mt-5 border border-safe/20 bg-safe-soft/60 p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-safe-deep">CNIC approved</p>
              <p className="mt-1 text-[16px] font-semibold">{cnic.cnicName} · {cnic.maskedCnic}</p>
              <p className="mt-1 text-[11.5px] text-muted">Approved {formatDate(cnic.reviewedAt)}. Your identity is verified for Trufynd ads.</p>
            </div>
          ) : cnic?.status === 'pending' ? (
            <div className="mt-5 space-y-3">
              <div className="border border-caution/20 bg-caution-soft/60 p-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-caution-deep">Under review</p>
                <p className="mt-1 text-[15px] font-semibold">{cnic.cnicName} · {cnic.maskedCnic}</p>
                <p className="mt-1 text-[11.5px] leading-5 text-muted">
                  Submitted {formatDate(cnic.submittedAt)}. An admin can approve or reject it from the admin review panel.
                  Use “Refresh status” after approval.
                </p>
              </div>
              <p className="text-[11px] leading-5 text-muted">
                Your front and back CNIC images are stored privately. They are never shown on your public ad or in search.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {cnic?.status === 'rejected' && (
                <div className="border border-risk/25 bg-risk-soft p-3 text-[11.5px] font-semibold leading-5 text-risk-deep">
                  Previous submission rejected.{cnic.reviewNote ? ` Note: ${cnic.reviewNote}` : ' Please check your details and resubmit.'}
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="label">CNIC number</span>
                  <input
                    value={cnicNumber}
                    onChange={(event) => setCnicNumber(event.target.value.replace(/[^\d-]/g, '').slice(0, 15))}
                    placeholder="35202-1234567-1"
                    inputMode="numeric"
                    className="field"
                  />
                </label>
                <label className="block">
                  <span className="label">Full name on CNIC</span>
                  <input
                    value={cnicName}
                    onChange={(event) => setCnicName(event.target.value.slice(0, 120))}
                    placeholder="As printed on your CNIC"
                    className="field"
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <span className="label">CNIC front image</span>
                  <input
                    ref={frontRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(event) => setImage('front', event.target.files?.[0] || null)}
                  />
                  <button type="button" onClick={() => frontRef.current?.click()} className="flex w-full flex-col items-center justify-center gap-1.5 border border-dashed border-line bg-paper p-3 text-center transition hover:border-forest/30">
                    {frontPreview ? (
                      <img src={frontPreview} alt="CNIC front preview" className="h-20 w-full object-cover" />
                    ) : (
                      <FileImage size={20} className="text-forest/50" />
                    )}
                    <span className="text-[11px] font-bold">{front ? front.name.slice(0, 28) : 'Upload front side'}</span>
                  </button>
                </div>
                <div>
                  <span className="label">CNIC back image</span>
                  <input
                    ref={backRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(event) => setImage('back', event.target.files?.[0] || null)}
                  />
                  <button type="button" onClick={() => backRef.current?.click()} className="flex w-full flex-col items-center justify-center gap-1.5 border border-dashed border-line bg-paper p-3 text-center transition hover:border-forest/30">
                    {backPreview ? (
                      <img src={backPreview} alt="CNIC back preview" className="h-20 w-full object-cover" />
                    ) : (
                      <FileImage size={20} className="text-forest/50" />
                    )}
                    <span className="text-[11px] font-bold">{back ? back.name.slice(0, 28) : 'Upload back side'}</span>
                  </button>
                </div>
              </div>

              <p className="text-[11px] leading-5 text-muted">
                JPG, PNG or WebP, up to 5 MB each. Images are stored privately and reviewed by an admin. Trufynd stores
                only a hash and the last 4 digits of your CNIC number.
              </p>
              <button type="button" onClick={submitCnic} disabled={cnicSubmitting} className="btn-primary">
                {cnicSubmitting ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                Submit CNIC for review
              </button>
            </div>
          )}
        </section>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border border-line bg-cream p-4 text-[11.5px] text-muted">
        <ShieldCheck size={15} className="text-forest" />
        Need your email badge instead? <Link to="/verify" className="font-bold text-forest hover:underline">Verify email</Link>
        <span className="hidden sm:inline">·</span>
        {user.phone && <span>Account phone: {user.phone}</span>}
      </div>
    </div>
  );
}
