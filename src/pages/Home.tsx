import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  ChevronRight,
  Search,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from 'lucide-react';
import { SearchBar } from '../components/SearchBar';
import { ListingCard } from '../components/ListingCard';
import { ListingCardSkeleton } from '../components/Skeletons';
import { ScoreRing } from '../components/ScoreRing';
import { BandBadge } from '../components/BandBadge';
import { FactorRow } from '../components/FactorRow';
import { formatNumber, formatPKR, timeAgo } from '../lib/format';
import {
  CHECKS,
  QUICK_SEARCHES,
  SAFETY_ITEMS,
  SOURCE_COPY,
  STEPS,
  useHomeData,
} from '../lib/homeData';

export function HomePage() {
  const navigate = useNavigate();
  const { picks, factors, score, risky, stats, sources } = useHomeData();
  const lead = picks[0];

  return (
    <>
      <section className="relative overflow-hidden px-5 pb-16 pt-14 sm:pt-24">
        <div className="pointer-events-none absolute left-1/2 top-8 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(217,84,30,0.12),transparent)]" />
        <div className="pointer-events-none absolute -left-20 top-40 h-64 w-64 rounded-full border-[16px] border-line/50" />
        <div className="pointer-events-none absolute -right-16 top-24 h-52 w-52 rounded-full bg-mint/50 blur-2xl" />

        <div className="relative mx-auto max-w-[1060px] text-center">
          <span className="eyebrow border border-line bg-cream shadow-soft">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-safe/50" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-safe" />
            </span>
            Pakistan&apos;s listing trust layer
          </span>
          <h1 className="display mx-auto mt-6 max-w-[820px] text-[46px] font-semibold leading-[0.96] tracking-[-0.05em] sm:text-[68px] lg:text-[78px]">
            Know the ad before you <span className="text-gold">pay.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-[620px] text-[14px] font-medium leading-7 text-ink/60 sm:text-[15px]">
            One search across Zameen, PakWheels and OLX. Every listing gets an explainable trust score built from
            photos, price, text, seller history and real buyer reports.
          </p>

          <div className="mx-auto mt-8 max-w-[1020px] text-left">
            <SearchBar />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-muted/60">Try</span>
            {QUICK_SEARCHES.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate(`/search?q=${encodeURIComponent(item.q)}`)}
                className="rounded-full border border-line bg-cream px-3 py-1.5 text-[10px] font-bold text-ink/60 transition hover:border-gold/40 hover:text-gold-deep"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 border-t border-line pt-5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted/70">
            {sources.map((source) => {
              const meta = SOURCE_COPY[source.source];
              return (
                <span key={source.source} className="inline-flex items-center gap-1.5">
                  <span
                    className="grid h-4 w-4 place-items-center rounded-full text-[7px] font-black text-white"
                    style={{ background: meta?.color || '#111' }}
                  >
                    {meta?.mark || source.source.slice(0, 1).toUpperCase()}
                  </span>
                  {source.source_label}
                </span>
              );
            })}
            <span className="inline-flex items-center gap-1.5 text-safe-deep">
              <ShieldCheck size={12} /> {formatNumber(stats[0].value)} ads checked
            </span>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-cream/50">
        <div className="mx-auto grid w-full max-w-[1200px] grid-cols-2 gap-y-8 px-5 py-10 sm:grid-cols-4 sm:px-8">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="display text-[36px] font-semibold leading-none tracking-[-0.04em] sm:text-[44px]">
                {formatNumber(stat.value)}
              </p>
              <p className="mt-2 text-[9px] font-extrabold uppercase tracking-[0.16em] text-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-5 pt-16 sm:px-8 sm:pt-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow justify-center">
            <Sparkles size={11} className="text-gold" /> Unified search
          </span>
          <h2 className="display mt-2 text-[34px] font-semibold leading-tight tracking-[-0.04em] sm:text-[46px]">
            One search. Three marketplaces.
          </h2>
          <p className="mt-3 text-[13px] leading-7 text-muted">
            We never repost or replace an ad. Every result links straight back to the original marketplace, so the
            seller keeps control.
          </p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {sources.map((source) => {
            const meta = SOURCE_COPY[source.source] || {
              domain: source.source,
              blurb: 'Marketplace listings',
              color: '#111111',
              mark: source.source.slice(0, 1).toUpperCase(),
            };
            return (
              <Link
                key={source.source}
                to={`/search?source=${source.source}`}
                className="group rounded-[1.6rem] border border-line bg-cream p-5 text-center shadow-soft transition hover:-translate-y-1 hover:shadow-card"
              >
                <span
                  className="mx-auto grid h-12 w-12 place-items-center rounded-2xl text-lg font-black text-white"
                  style={{ background: meta.color }}
                >
                  {meta.mark}
                </span>
                <p className="mt-3 text-[15px] font-extrabold">{source.source_label}</p>
                <p className="mt-0.5 text-[10.5px] font-semibold text-muted">{meta.domain}</p>
                <p className="mt-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted/60">
                  {formatNumber(source.count)} listings
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-extrabold text-forest">
                  Browse <ChevronRight size={12} className="transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-5 pt-16 sm:px-8 sm:pt-24">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">
              <ShieldCheck size={11} /> High-trust picks
            </span>
            <h2 className="display mt-2 text-[32px] font-semibold leading-tight tracking-[-0.03em] sm:text-[42px]">
              Listings that passed the checks.
            </h2>
            <p className="mt-2 max-w-xl text-[13px] leading-6 text-muted">
              Real ads from the live index, ranked by their trust report — not by who paid for a boost.
            </p>
          </div>
          <Link to="/search" className="btn-outline w-fit">
            Explore all listings <ArrowRight size={14} />
          </Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {picks.length > 0
            ? picks.map((listing, index) => <ListingCard key={listing.uid} listing={listing} priority={index < 3} />)
            : Array.from({ length: 6 }).map((_, index) => <ListingCardSkeleton key={index} />)}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-5 pt-16 sm:px-8 sm:pt-24">
        <div className="text-center">
          <span className="eyebrow justify-center">
            <ShieldCheck size={11} /> The trust report
          </span>
          <h2 className="display mt-2 text-[34px] font-semibold leading-tight tracking-[-0.04em] sm:text-[46px]">
            A score you can actually <span className="text-gold">read.</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[13px] leading-7 text-muted">
            No mystery algorithm. Every listing shows the five checks, the points each one earned, and the exact
            evidence behind it.
          </p>
        </div>

        <div className="mt-8 overflow-hidden rounded-[2rem] border border-line bg-cream shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-[#111111] px-5 py-5 text-white sm:px-7">
            <div className="flex items-center gap-4">
              <ScoreRing score={score} band="safe" size={68} dark />
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-white/45">Live report</p>
                <p className="mt-1 max-w-[360px] text-[13px] font-extrabold">
                  {lead?.title?.slice(0, 52) || 'The Centaurus apartment'}
                </p>
                <p className="mt-1 text-[10px] font-semibold text-white/45">Checked {timeAgo(lead?.lastSeen)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <BandBadge band="safe" dark size="sm" />
              <Link
                to={lead ? `/listing/${lead.uid}` : '/trust'}
                className="rounded-full border border-white/20 px-3 py-2 text-[10px] font-extrabold text-white/80 hover:bg-white/10"
              >
                Open report
              </Link>
            </div>
          </div>
          <div className="grid gap-2 p-4 sm:grid-cols-2 sm:p-5">
            {factors.slice(0, 4).map((factor) => (
              <FactorRow key={factor.key} factor={factor} />
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 border-t border-line px-5 py-4">
            {CHECKS.map(([label, weight]) => (
              <span key={label} className="rounded-full border border-line bg-paper px-3 py-1.5 text-[9.5px] font-extrabold text-ink/60">
                {label} <span className="text-gold-deep">{weight}</span>
              </span>
            ))}
            <Link to="/trust" className="inline-flex items-center gap-1 px-2 text-[10px] font-extrabold text-forest">
              How scoring works <ArrowUpRight size={11} />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-5 pt-16 sm:px-8 sm:pt-24">
        <div className="text-center">
          <span className="eyebrow justify-center">
            <Sparkles size={11} className="text-gold" /> Three steps
          </span>
          <h2 className="display mx-auto mt-2 max-w-2xl text-[32px] font-semibold leading-tight tracking-[-0.03em] sm:text-[42px]">
            From a hunch to a real answer, in about a minute.
          </h2>
        </div>
        <div className="relative mt-10 grid gap-8 md:grid-cols-3">
          <div className="absolute left-[16.66%] right-[16.66%] top-6 hidden border-t border-dashed border-line md:block" />
          {STEPS.map((item, index) => (
            <div key={item.step} className="relative text-center">
              <span className="relative z-10 mx-auto grid h-12 w-12 place-items-center rounded-full border border-line bg-cream text-forest shadow-soft">
                {index === 0 ? <Search size={18} /> : index === 1 ? <ShieldCheck size={18} /> : <Bell size={18} />}
              </span>
              <p className="mt-4 text-[9px] font-extrabold uppercase tracking-[0.18em] text-muted/60">Step {item.step}</p>
              <h3 className="mt-1 text-[15px] font-extrabold">{item.title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-[12px] leading-6 text-muted">{item.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-5 pt-16 sm:px-8 sm:pt-24">
        <div className="overflow-hidden rounded-[2rem] border border-line bg-cream shadow-card">
          <div className="grid lg:grid-cols-[1fr_0.9fr]">
            <div className="p-6 sm:p-9">
              <span className="eyebrow text-risk-deep">
                <TriangleAlert size={11} /> Before you pay
              </span>
              <h2 className="display mt-3 max-w-lg text-[34px] font-semibold leading-[1.0] tracking-[-0.04em] sm:text-[44px]">
                A great price is not always a great deal.
              </h2>
              <p className="mt-4 max-w-md text-[13px] leading-7 text-muted">
                The ads that hurt buyers usually look perfect: clean photos, a friendly seller, and a price just low
                enough to rush you. Trufynd slows that moment down.
              </p>
              <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {SAFETY_ITEMS.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[11.5px] font-semibold text-ink/70">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-safe-soft text-safe">
                      <Check size={9} strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link to="/trust" className="btn-outline mt-6">
                What the five checks mean <ArrowRight size={14} />
              </Link>
            </div>
            <div className="relative min-h-[320px]">
              <img
                src={risky?.cover || '/img/house-3.jpg'}
                alt={risky?.title || 'Example risky listing'}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="absolute left-4 top-4">
                <BandBadge band="high" score={risky?.score || 37} />
              </div>
              <div className="absolute inset-x-4 bottom-4">
                <p className="text-[10px] font-bold text-white/65">{risky?.location || 'Rawalpindi'}</p>
                <p className="text-[14px] font-extrabold text-white">{risky?.title?.slice(0, 44) || '5 Marla house, urgent sale'}</p>
                <p className="display mt-1 text-[22px] font-semibold text-white">{formatPKR(risky?.price || 4_500_000)}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-5 pt-16 sm:px-8 sm:pt-24">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#111111] px-6 py-12 text-center text-white shadow-lift sm:px-10 sm:py-16">
          <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-[560px] -translate-x-1/2 rounded-full bg-gold/15 blur-3xl" />
          <div className="relative">
            <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-gold">Free · no payment data</p>
            <h2 className="display mx-auto mt-3 max-w-2xl text-[38px] font-semibold leading-[0.98] tracking-[-0.04em] sm:text-[54px]">
              Check the next ad before you <span className="text-gold">pay.</span>
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-[13px] leading-6 text-white/60">
              Search 69,000 listings from three marketplaces, read the evidence, and save anything you want us to
              watch.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to="/search" className="btn-gold btn-lg">
                Start searching <ArrowRight size={16} />
              </Link>
              <Link to="/register" className="btn border border-white/20 px-6 py-4 text-white hover:bg-white/10">
                Create free account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
