/**
 * FILE: web/src/pages/Referral.tsx
 * WHAT: Referral program page.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Copy, Gift, Share2, Sparkles, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { cn } from '../lib/format';
import { readString, writeString } from '../lib/storage';

export function ReferralPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const code = useMemo(() => {
    const saved = readString('tf_referral_code');
    if (saved && /^[A-Za-z0-9_-]{1,40}$/.test(saved)) return saved;
    const generated = `TF-${(user?.name || 'FRIEND').replace(/[^a-z]/gi, '').slice(0, 4).toUpperCase()}${String(Math.floor(1000 + Math.random() * 9000))}`;
    writeString('tf_referral_code', generated);
    return generated;
  }, [user?.name]);

  const link = `${window.location.origin}/?ref=${encodeURIComponent(code)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      toast('Referral link copied.', 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast('Your browser blocked the clipboard. Select the link manually.', 'info');
    }
  };

  return (
    <div className="container-x py-10 sm:py-14">
      <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <span className="eyebrow"><Gift size={12} className="text-gold-deep" /> Referral program</span>
          <h1 className="display mt-3 max-w-xl text-4xl font-semibold leading-[1.02] sm:text-[52px]">
            Help a friend avoid a <span className="text-forest">bad deal.</span>
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-7 text-muted">
            Share your link. When a friend signs up and saves their first listing, you both get a free month of
            priority alerts. No payment details, no spam.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            <Link to="/search" className="btn-primary">Explore listings <ArrowRight size={15} /></Link>
            <Link to="/affiliate" className="btn-outline">Affiliate program</Link>
          </div>

          <div className="mt-7 grid max-w-md grid-cols-3 gap-2">
            {[['0', 'friends joined'], ['0', 'reward months'], ['—', 'next reward']].map(([value, label]) => (
              <div key={label} className="rounded-2xl border border-line bg-cream p-3.5">
                <p className="display text-2xl font-semibold">{value}</p>
                <p className="mt-1 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 sm:p-7">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-muted">Your referral code</p>
              <p className="display mt-1 text-3xl font-semibold tracking-[-0.02em] text-forest">{code}</p>
            </div>
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold-soft text-gold-deep">
              <Gift size={22} />
            </span>
          </div>

          <label className="mt-5 block">
            <span className="label">Share this link</span>
            <div className="flex gap-2">
              <input readOnly value={link} className="field py-2.5 text-[11px]" onFocus={(event) => event.target.select()} />
              <button type="button" onClick={copy} className="btn-primary shrink-0 px-4">
                {copied ? <Check size={15} /> : <Copy size={15} />}
              </button>
            </div>
          </label>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={copy} className="btn-outline btn-sm"><Share2 size={13} /> Copy link</button>
            <a href={`mailto:?subject=Try%20Trufynd&body=${encodeURIComponent(`Check a listing before you pay: ${link}`)}`} className="btn-outline btn-sm">
              Email a friend
            </a>
          </div>

          <div className="mt-5 rounded-2xl bg-paper/80 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest">
              <Sparkles size={12} /> How it works
            </p>
            <ol className="mt-2 space-y-1.5 text-[11px] leading-5 text-muted">
              <li>1. A friend opens your link and creates an account.</li>
              <li>2. They save their first listing.</li>
              <li>3. You both receive one month of priority alerts.</li>
            </ol>
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
            <Users size={11} /> Rewards are applied after the first qualified save. No cash value.
          </p>
        </div>
      </div>
    </div>
  );
}
