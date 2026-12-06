import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Banknote,
  Camera,
  Check,
  ChevronDown,
  Flag,
  Info,
  MessageSquareText,
  Scale,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  UserRoundCheck,
} from 'lucide-react';
import { BAND_META, cn } from '../lib/format';
import { ScoreRing } from '../components/ScoreRing';
import { BandBadge } from '../components/BandBadge';

const CHECKS = [
  {
    key: 'photos',
    weight: 30,
    icon: Camera,
    title: 'Photo authenticity',
    copy: 'A perceptual fingerprint is taken for every photo. We look for reused images, missing galleries and listings with only a cover shot.',
    evidence: ['“9 photos on the source listing”', '“No matching fingerprint in another ad”', '“Very few photos — compare before visiting”'],
    color: 'bg-mint-soft text-forest',
  },
  {
    key: 'price',
    weight: 25,
    icon: Banknote,
    title: 'Price against the market',
    copy: 'The price is compared with the median for the same category, city and size. A price far below the median is a classic bait signal.',
    evidence: ['“PKR 2.55 crore vs PKR 2.4 crore median”', '“1,390 comparable listings”', '“62% below the group median”'],
    color: 'bg-gold-soft text-gold-deep',
  },
  {
    key: 'text',
    weight: 20,
    icon: MessageSquareText,
    title: 'Roman Urdu & scam text',
    copy: 'We normalise gari, gaari and ghari, then scan for advance-payment language, overseas-seller stories and “no visit” requests.',
    evidence: ['“Advance payment, Easypaisa, no visit”', '“Roman Urdu detected: gari, kiraya”', '“No known scam phrases”'],
    color: 'bg-[#E0E7FF] text-[#3730A3]',
  },
  {
    key: 'seller',
    weight: 15,
    icon: UserRoundCheck,
    title: 'Seller history',
    copy: 'A named agency, a matched marketplace profile, public reviews and a verified phone all make the seller easier to trace.',
    evidence: ['“Matched seller trust: 81/100”', '“Agency: Property Links”', '“Phone verified +15 points”'],
    color: 'bg-risk-soft text-risk-deep',
  },
  {
    key: 'reports',
    weight: 10,
    icon: Flag,
    title: 'Buyer reports',
    copy: 'Signed-in buyers can flag a listing once. Each open report removes points until a moderator reviews it.',
    evidence: ['“No open reports”', '“3 buyers reported this ad”', '“Report is open, not proven”'],
    color: 'bg-paper text-forest',
  },
];

export function TrustGuidePage() {
  return (
    <div>
      <section className="container-x pt-10 sm:pt-14">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <span className="eyebrow">
              <ShieldCheck size={12} /> Explainable by design
            </span>
            <h1 className="display mt-4 max-w-xl text-[52px] font-semibold leading-[0.96] tracking-[-0.045em] sm:text-[66px]">
              How Trufynd <span className="text-forest">decides.</span>
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-7 text-muted sm:text-[15px]">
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

          <div className="card relative overflow-hidden p-6 sm:p-7">
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-mint/70 blur-2xl" />
            <div className="relative flex items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">Example report</p>
                <p className="display mt-1 text-xl font-semibold">A typical safe listing</p>
              </div>
              <ScoreRing score={86} band="safe" size={92} />
            </div>
            <div className="relative mt-5 space-y-2.5">
              {CHECKS.map((check) => {
                const Icon = check.icon;
                return (
                  <div key={check.key} className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-3 py-2.5">
                    <span className={cn('grid h-8 w-8 place-items-center rounded-xl', check.color)}>
                      <Icon size={14} />
                    </span>
                    <p className="flex-1 text-[11.5px] font-extrabold">{check.title}</p>
                    <span className="text-[10px] font-black text-muted">{check.weight} pts</span>
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-safe-soft text-safe">
                      <Check size={10} strokeWidth={3} />
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="relative mt-4 flex items-center justify-between rounded-2xl bg-forest px-4 py-3 text-cream">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-cream/60">Total</span>
              <span className="display text-2xl font-semibold">86 / 100</span>
              <BandBadge band="safe" dark size="xs" />
            </div>
          </div>
        </div>
      </section>

      <section className="container-x pt-14 sm:pt-20">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { band: 'safe' as const, range: '70 – 100', copy: 'The checks found no strong fraud signals. Still verify in person.' },
            { band: 'caution' as const, range: '40 – 69', copy: 'Something needs a second look: a thin gallery, a low price or an unknown seller.' },
            { band: 'high' as const, range: '0 – 39', copy: 'Multiple fraud signals or open reports. Slow down and inspect the evidence.' },
          ].map((item) => {
            const meta = BAND_META[item.band];
            return (
              <div key={item.band} className={cn('rounded-[1.6rem] border p-5', meta.border, meta.bg)}>
                <div className="flex items-center justify-between">
                  <BandBadge band={item.band} size="md" />
                  <span className={cn('text-[11px] font-black', meta.text)}>{item.range}</span>
                </div>
                <p className={cn('mt-3 text-[12px] leading-5', meta.text, 'opacity-80')}>{item.copy}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="container-x pt-14 sm:pt-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">
              <Scale size={12} /> The five parts
            </span>
            <h2 className="display mt-2 text-3xl font-semibold leading-tight sm:text-[40px]">
              Five checks. One hundred points.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-muted">
            The weights are fixed in configuration, not by hand. Every score stores the model version that produced
            it.
          </p>
        </div>

        <div className="mt-7 space-y-3">
          {CHECKS.map((check, index) => {
            const Icon = check.icon;
            return (
              <div key={check.key} className="card grid gap-5 p-5 sm:p-6 lg:grid-cols-[64px_1fr_1fr] lg:items-start">
                <div className="flex items-center gap-3 lg:block">
                  <span className={cn('grid h-12 w-12 place-items-center rounded-2xl', check.color)}>
                    <Icon size={20} />
                  </span>
                  <p className="display mt-0 text-2xl font-semibold text-line lg:mt-2">0{index + 1}</p>
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-extrabold tracking-[-0.01em]">{check.title}</h3>
                    <span className="rounded-full bg-forest px-2 py-0.5 text-[9px] font-black text-cream">{check.weight} points</span>
                  </div>
                  <p className="mt-2 max-w-lg text-[12.5px] leading-6 text-muted">{check.copy}</p>
                </div>
                <div className="rounded-2xl border border-line bg-paper/70 p-3.5">
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted">Example evidence</p>
                  <ul className="mt-2 space-y-1.5">
                    {check.evidence.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-[10.5px] font-semibold leading-4 text-ink/60">
                        <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-gold" />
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

      <section className="container-x pt-14 sm:pt-20">
        <div className="surface-dark grain relative overflow-hidden rounded-[2rem] px-6 py-10 text-cream sm:px-10">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-cream/15 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-cream/60">
                <Info size={12} className="text-gold" /> Fairness rules
              </span>
              <h2 className="display mt-4 max-w-md text-4xl font-semibold leading-[1.02]">
                What the score is <span className="text-gold">not.</span>
              </h2>
              <p className="mt-3 max-w-md text-sm leading-7 text-cream/60">
                Trufynd gives an opinion about someone else&apos;s ad. A wrong opinion can hurt an honest seller, so
                the product is built with three limits.
              </p>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {[
                { icon: ShieldAlert, title: 'Not a guarantee', copy: 'A high score cannot prove a seller is honest. Always visit and inspect.' },
                { icon: ShieldCheck, title: 'Not an accusation', copy: 'A low score lists signals, not a verdict. The page says the check is automatic.' },
                { icon: UserRoundCheck, title: 'Not final', copy: 'Verifying a phone number adds 15 points. A report is recalculated, not hidden.' },
                { icon: Flag, title: 'Not a deletion tool', copy: 'Trufynd never removes or edits a marketplace ad. The source stays in control.' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="rounded-2xl border border-cream/10 bg-cream/[0.05] p-4">
                    <Icon size={18} className="text-gold" />
                    <p className="mt-2 text-[12px] font-extrabold">{item.title}</p>
                    <p className="mt-1 text-[10.5px] leading-5 text-cream/50">{item.copy}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="container-x pt-14 sm:pt-20">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <span className="eyebrow">
              <Sparkles size={12} className="text-gold" /> Questions
            </span>
            <h2 className="display mt-2 text-3xl font-semibold leading-tight sm:text-[40px]">Good to know.</h2>
            <p className="mt-3 max-w-sm text-sm leading-6 text-muted">
              The short answers to the questions buyers and sellers ask most often.
            </p>
          </div>
          <div className="space-y-2">
            {[
              ['Is a Safe score a guarantee?', 'No. It means the automated checks did not find strong fraud signals. Always inspect the property or car and never send money before you do.'],
              ['Why did my honest ad get a low score?', 'A missing gallery, a very low price or an unknown seller can lower the score even when the ad is real. Verify your phone number to add 15 points, and add more photos to the source ad.'],
              ['Do you handle payments?', 'Never. Trufynd does not collect payment data, bank details or deposits. The deal always finishes on the original marketplace.'],
              ['How often are listings checked?', 'The collectors run daily and the detail enricher refreshes descriptions and galleries throughout the day. The trust report shows the last checked time.'],
              ['What personal data is stored?', 'An email, a hashed password, and optionally a hashed one-time code for phone verification. Phone numbers are masked on the page.'],
            ].map(([question, answer]) => (
              <details key={question} className="group rounded-2xl border border-line bg-cream p-4 open:bg-surface open:shadow-soft">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[12.5px] font-extrabold">
                  {question}
                  <ChevronDown size={15} className="shrink-0 text-muted transition group-open:rotate-180" />
                </summary>
                <p className="mt-2 pr-6 text-[11.5px] leading-6 text-muted">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x pt-14 sm:pt-20">
        <div className="flex flex-col items-center rounded-[2rem] border border-line bg-cream px-6 py-10 text-center shadow-soft">
          <BandBadge band="safe" size="md" />
          <h2 className="display mt-4 max-w-xl text-3xl font-semibold leading-tight sm:text-[40px]">
            Read one report and you will never shop the same way.
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted">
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
