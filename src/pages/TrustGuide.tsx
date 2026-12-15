/**
 * FILE: web/src/pages/TrustGuide.tsx
 * WHAT: “How trust works” explanation page for the five checks and score bands.
 */
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Banknote,
  Camera,
  Check,
  ChevronDown,
  Flag,
  MessageSquareText,
  ShieldAlert,
  ShieldCheck,
  UserRoundCheck,
} from 'lucide-react';
import { BAND_META, cn } from '../lib/format';
import { BandBadge } from '../components/BandBadge';

const CHECKS = [
  {
    key: 'photos',
    weight: 30,
    icon: Camera,
    title: 'Photo authenticity',
    copy: 'A perceptual fingerprint is taken for every photo. We look for reused images, missing galleries and listings with only a cover shot.',
    evidence: ['“9 photos on the source listing”', '“No matching fingerprint in another ad”', '“Very few photos — compare before visiting”'],
  },
  {
    key: 'price',
    weight: 25,
    icon: Banknote,
    title: 'Price against the market',
    copy: 'The price is compared with the median for the same category, city and size. A price far below the median is a classic bait signal.',
    evidence: ['“PKR 2.55 crore vs PKR 2.4 crore median”', '“1,390 comparable listings”', '“62% below the group median”'],
  },
  {
    key: 'text',
    weight: 20,
    icon: MessageSquareText,
    title: 'Roman Urdu & scam text',
    copy: 'We normalise gari, gaari and ghari, then scan for advance-payment language, overseas-seller stories and “no visit” requests.',
    evidence: ['“Advance payment, Easypaisa, no visit”', '“Roman Urdu detected: gari, kiraya”', '“No known scam phrases”'],
  },
  {
    key: 'seller',
    weight: 15,
    icon: UserRoundCheck,
    title: 'Seller history',
    copy: 'A named agency, a matched marketplace profile and public reviews help trace marketplace sellers. Trufynd advertisers earn the full seller score after mobile OTP + approved CNIC verification.',
    evidence: ['“Matched seller trust: 81/100”', '“Mobile number verified”', '“CNIC approved · verified advertiser +15 points”'],
  },
  {
    key: 'reports',
    weight: 10,
    icon: Flag,
    title: 'Buyer reports',
    copy: 'Signed-in buyers can flag a listing once. Each open report removes points until a moderator reviews it.',
    evidence: ['“No open reports”', '“3 buyers reported this ad”', '“Report is open, not proven”'],
  },
];

export function TrustGuidePage() {
  return (
    <div className="mx-auto w-full max-w-[1320px] px-5 pb-4 pt-8 sm:px-8 sm:pt-10">
      <section>
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <h1 className="display max-w-xl text-[42px] font-semibold leading-[1.05] tracking-[-0.04em] sm:text-[60px]">
              How Trufynd <span className="text-gold">decides.</span>
            </h1>
            <p className="mt-5 max-w-lg text-[14px] leading-7 text-muted sm:text-[15px]">
              A trust score is only useful if you can argue with it. Every listing shows the five checks, the points
              each one earned, the evidence we used, and what would change the result.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link to="/search" className="btn-primary">
                Try it on a listing <ArrowRight size={15} />
              </Link>
              <Link to="/search?band=high" className="btn-outline">
                See flagged listings
              </Link>
            </div>
          </div>

          <div className="border border-line bg-cream p-5 sm:p-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Example report</p>
                <p className="display mt-1 text-[20px] font-semibold">A typical safe listing</p>
              </div>
              <div className="text-right">
                <p className="display text-[40px] font-semibold leading-none text-forest">
                  86<span className="text-[14px] font-semibold text-muted"> / 100</span>
                </p>
                <p className="mt-1 text-[12px] font-semibold text-forest">Safe</p>
              </div>
            </div>

            <div className="mt-5">
              {CHECKS.map((check) => {
                const Icon = check.icon;
                return (
                  <div
                    key={check.key}
                    className="flex items-center gap-3 border-t border-line/70 py-3 first:border-t-0 first:pt-0"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center border border-line bg-paper text-forest">
                      <Icon size={14} />
                    </span>
                    <p className="flex-1 text-[12.5px] font-semibold">{check.title}</p>
                    <span className="text-[11px] font-semibold text-muted">{check.weight} pts</span>
                    <Check size={14} className="shrink-0 text-safe" />
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Total</span>
              <span className="display text-[26px] font-semibold leading-none">86 / 100</span>
              <BandBadge band="safe" size="xs" />
            </div>
          </div>
        </div>
      </section>

      <section className="pt-14 sm:pt-20">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { band: 'safe' as const, range: '70 – 100', copy: 'The checks found no strong fraud signals. Still verify in person.' },
            { band: 'caution' as const, range: '40 – 69', copy: 'Something needs a second look: a thin gallery, a low price or an unknown seller.' },
            { band: 'high' as const, range: '0 – 39', copy: 'Multiple fraud signals or open reports. Slow down and inspect the evidence.' },
          ].map((item) => {
            const meta = BAND_META[item.band];
            return (
              <div key={item.band} className={cn('border p-5', meta.border, meta.bg)}>
                <div className="flex items-center justify-between gap-3">
                  <BandBadge band={item.band} size="md" />
                  <span className={cn('text-[12px] font-bold', meta.text)}>{item.range}</span>
                </div>
                <p className={cn('mt-3 text-[12.5px] leading-6', meta.text)}>{item.copy}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="pt-14 sm:pt-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">The five parts</p>
            <h2 className="display mt-2 text-[32px] font-semibold leading-tight tracking-[-0.03em] sm:text-[42px]">
              Five checks. One hundred points.
            </h2>
          </div>
          <p className="max-w-sm text-[13px] leading-6 text-muted">
            The weights are fixed in configuration, not by hand. Every score stores the model version that produced it.
          </p>
        </div>

        <div className="mt-7 border-t border-line">
          {CHECKS.map((check, index) => {
            const Icon = check.icon;
            return (
              <div
                key={check.key}
                className="grid gap-5 border-b border-line py-6 lg:grid-cols-[72px_minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start"
              >
                <div className="flex items-center gap-3 lg:flex-col lg:items-start">
                  <span className="grid h-9 w-9 place-items-center border border-line bg-paper text-forest">
                    <Icon size={16} />
                  </span>
                  <p className="display text-[24px] font-semibold text-muted/80">0{index + 1}</p>
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-[18px] font-semibold tracking-[-0.01em]">{check.title}</h3>
                    <span className="border border-line bg-paper px-2 py-0.5 text-[11px] font-bold text-muted">
                      {check.weight} points
                    </span>
                  </div>
                  <p className="mt-2.5 max-w-lg text-[13px] leading-6 text-muted">{check.copy}</p>
                </div>
                <div className="border-l-2 border-line pl-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Example evidence</p>
                  <ul className="mt-2.5 space-y-2">
                    {check.evidence.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-[12px] font-semibold leading-5 text-ink/65">
                        <span className="tf-square mt-1.5 h-1.5 w-1.5 shrink-0 bg-gold" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="pt-14 sm:pt-20">
        <div className="bg-forest-deep p-6 text-white sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-white/60">
                <ShieldCheck size={12} className="text-gold" /> Fairness rules
              </p>
              <h2 className="display mt-4 max-w-md text-[34px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[42px]">
                What the score is <span className="text-gold">not.</span>
              </h2>
              <p className="mt-3 max-w-md text-[13px] leading-6 text-white/65">
                Trufynd gives an opinion about someone else&apos;s ad. A wrong opinion can hurt an honest seller, so
                the product is built with three limits.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { icon: ShieldAlert, title: 'Not a guarantee', copy: 'A high score cannot prove a seller is honest. Always visit and inspect.' },
                { icon: ShieldCheck, title: 'Not an accusation', copy: 'A low score lists signals, not a verdict. The page says the check is automatic.' },
                { icon: UserRoundCheck, title: 'Not final', copy: 'Verifying your email adds 15 points. A report is recalculated, not hidden.' },
                { icon: Flag, title: 'Not a deletion tool', copy: 'Trufynd never removes or edits a marketplace ad. The source stays in control.' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="border border-white/10 bg-white/[0.04] p-4">
                    <Icon size={18} className="text-gold" />
                    <p className="mt-2.5 text-[13px] font-semibold">{item.title}</p>
                    <p className="mt-1.5 text-[11.5px] leading-5 text-white/60">{item.copy}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="pt-14 sm:pt-20">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Questions</p>
            <h2 className="display mt-2 text-[32px] font-semibold leading-tight tracking-[-0.03em] sm:text-[42px]">
              Good to know.
            </h2>
            <p className="mt-3 max-w-sm text-[13px] leading-6 text-muted">
              The short answers to the questions buyers and sellers ask most often.
            </p>
          </div>
          <div className="space-y-2">
            {[
              ['Is a Safe score a guarantee?', 'No. It means the automated checks did not find strong fraud signals. Always inspect the property or car and never send money before you do.'],
              ['Why did my honest ad get a low score?', 'A missing gallery, a very low price or an unknown seller can lower the score even when the ad is real. Verify your email address to add 15 points, and add more photos to the source ad.'],
              ['Do you handle payments?', 'Never. Trufynd does not collect payment data, bank details or deposits. The deal always finishes on the original marketplace.'],
              ['How often are listings checked?', 'The collectors run daily and the detail enricher refreshes descriptions and galleries throughout the day. The trust report shows the last checked time.'],
              ['What personal data is stored?', 'An email, a hashed password, and optionally a hashed one-time code for email verification. Phone numbers are masked on the page.'],
            ].map(([question, answer]) => (
              <details key={question} className="group border border-line bg-cream p-5 open:bg-surface">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[13.5px] font-semibold">
                  {question}
                  <ChevronDown size={15} className="shrink-0 text-muted transition group-open:rotate-180" />
                </summary>
                <p className="mt-2.5 pr-6 text-[12.5px] leading-6 text-muted">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="pt-14 sm:pt-20">
        <div className="flex flex-col items-center border border-line bg-cream px-6 py-10 text-center">
          <BandBadge band="safe" size="md" />
          <h2 className="display mt-4 max-w-xl text-[30px] font-semibold leading-[1.15] tracking-[-0.03em] sm:text-[38px]">
            Read one report and you will never shop the same way.
          </h2>
          <p className="mt-2.5 max-w-md text-[13px] leading-6 text-muted">
            Pick any listing from Zameen, PakWheels or OLX and open its trust report. It takes ten seconds.
          </p>
          <Link to="/search" className="btn-primary mt-5">
            Explore listings <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
