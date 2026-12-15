/**
 * FILE: web/src/pages/Affiliate.tsx
 * WHAT: Affiliate program information page.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, CheckCircle2, Handshake, Loader2, Mail, Sparkles } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { cn, formatDate } from '../lib/format';
import { readJson, writeString } from '../lib/storage';
import { SelectMenu } from '../components/SelectMenu';

interface AffiliateApplication {
  name: string;
  email: string;
  audience: string;
  channel: string;
  submittedAt: string;
  status: string;
}

export function AffiliatePage() {
  const { toast } = useToast();
  const stored = readJson<AffiliateApplication | null>('tf_affiliate_application', null);
  const existing =
    stored && typeof stored.name === 'string' && typeof stored.email === 'string' && typeof stored.submittedAt === 'string'
      ? stored
      : null;
  const [form, setForm] = useState({ name: '', email: '', audience: '', channel: 'Blog / newsletter' });
  const [human, setHuman] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(existing);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (form.name.trim().length < 2) return setError('Please enter your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) return setError('Please enter a valid email address.');
    if (form.audience.trim().length < 20) return setError('Tell us a little more about your audience (at least 20 characters).');
    if (!human) return setError('Please confirm you are human.');
    setSubmitting(true);
    await new Promise((resolve) => window.setTimeout(resolve, 700));
    const application = { ...form, submittedAt: new Date().toISOString(), status: 'review' };
    writeString('tf_affiliate_application', JSON.stringify(application));
    setSubmitted(application);
    setSubmitting(false);
    toast('Affiliate application received.', 'success');
  };

  if (submitted) {
    return (
      <div className="container-x py-16">
        <div className="card mx-auto max-w-xl p-8 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-safe-soft text-safe">
            <CheckCircle2 size={30} />
          </span>
          <h1 className="display mt-5 text-3xl font-semibold">Application received.</h1>
          <p className="mt-2 text-[12px] leading-6 text-muted">
            Thanks, {submitted.name}. We review affiliate applications within 2–3 working days. A confirmation was
            prepared for <span className="font-extrabold text-ink">{submitted.email}</span>.
          </p>
          <div className="mx-auto mt-5 flex max-w-sm items-center justify-between rounded-2xl border border-line bg-paper/70 px-4 py-3 text-left">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">Submitted</p>
              <p className="mt-1 text-[12px] font-extrabold">{formatDate(submitted.submittedAt)}</p>
            </div>
            <span className="rounded-full bg-caution-soft px-2.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-caution-deep">In review</span>
          </div>
          <div className="mt-6 flex flex-col gap-2">
            <Link to="/referral" className="btn-primary">Open referral program <ArrowRight size={15} /></Link>
            <Link to="/" className="btn-outline">Back home</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-x py-10 sm:py-14">
      <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div>
          <span className="eyebrow"><Handshake size={12} className="text-gold-deep" /> Affiliate program</span>
          <h1 className="display mt-3 max-w-lg text-4xl font-semibold leading-[1.02] sm:text-[50px]">
            Earn by helping buyers <span className="text-forest">check first.</span>
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-7 text-muted">
            Writers, creators and community pages can earn a share of referred subscriptions. We only work with
            people who care about honest, useful recommendations.
          </p>
          <div className="mt-6 space-y-2.5">
            {[
              ['Transparent tracking', 'UTM + referral codes are recorded on first touch.'],
              ['No payment claims', 'We never ask for bank details in the application.'],
              ['Reviewed manually', 'Every application is reviewed before approval.'],
            ].map(([title, copy]) => (
              <div key={title} className="flex items-start gap-2.5 rounded-2xl border border-line bg-cream p-3">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-mint-soft text-forest"><CheckCircle2 size={11} /></span>
                <div>
                  <p className="text-[11px] font-extrabold">{title}</p>
                  <p className="mt-0.5 text-[11px] leading-4 text-muted">{copy}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-[11px] text-muted">
            <Sparkles size={12} className="text-gold-deep" /> Prefer sharing with friends? <Link to="/referral" className="font-extrabold text-forest underline underline-offset-2">Use the referral page</Link>.
          </p>
        </div>

        <form onSubmit={submit} className="card p-5 sm:p-7">
          <h2 className="display text-2xl font-semibold">Apply to partner</h2>
          <p className="mt-1 text-[11px] leading-5 text-muted">Tell us where you publish and who you reach.</p>

          <div className="mt-5 space-y-3.5">
            <label className="block">
              <span className="label">Full name</span>
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="field" placeholder="Your name" maxLength={80} />
            </label>
            <label className="block">
              <span className="label">Email</span>
              <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="field" placeholder="you@example.com" maxLength={254} />
            </label>
            <div className="block">
              <span className="label">Primary channel</span>
              <SelectMenu
                value={form.channel}
                onChange={(value) => setForm({ ...form, channel: value })}
                options={[
                  { value: 'Blog / newsletter', label: 'Blog / newsletter' },
                  { value: 'YouTube', label: 'YouTube' },
                  { value: 'Instagram / TikTok', label: 'Instagram / TikTok' },
                  { value: 'Community / Facebook group', label: 'Community / Facebook group' },
                  { value: 'Other', label: 'Other' },
                ]}
                ariaLabel="Primary channel"
                triggerClassName="field font-semibold"
              />
            </div>
            <label className="block">
              <span className="label">Who do you reach?</span>
              <textarea value={form.audience} onChange={(event) => setForm({ ...form, audience: event.target.value.slice(0, 600) })} rows={3} maxLength={600} className="field resize-none" placeholder="Audience size, city, property or car focus…" />
            </label>
            <label className={cn('flex cursor-pointer items-center gap-2.5 rounded-2xl border p-3 text-[11px] font-bold', human ? 'border-safe/30 bg-safe-soft text-safe-deep' : 'border-line bg-surface text-ink/70')}>
              <input type="checkbox" checked={human} onChange={(event) => setHuman(event.target.checked)} className="h-4 w-4 accent-forest" />
              <BadgeCheck size={14} /> I am a real person and did not use a bot to submit this.
            </label>
            {error && <p className="rounded-xl bg-risk-soft px-3 py-2 text-[11px] font-bold text-risk-deep" role="alert">{error}</p>}
            <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5">
              {submitting ? <Loader2 size={15} className="animate-spin" /> : <Mail size={15} />} Submit application
            </button>
            <p className="text-center text-[11px] leading-4 text-muted">
              We store this application locally in the demo. In production it is stored with an audit trail and never
              includes payment data.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
