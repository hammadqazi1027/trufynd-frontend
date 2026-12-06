import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Camera,
  Check,
  ChevronRight,
  Flag,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  UserRoundCheck,
} from 'lucide-react';
import type { Factor, HomeData } from '../lib/types';
import { api } from '../lib/api';
import { useToast } from '../context/ToastContext';
import { SearchBar } from '../components/SearchBar';
import { ListingCard } from '../components/ListingCard';
import { ListingCardSkeleton } from '../components/Skeletons';
import { ScoreRing } from '../components/ScoreRing';
import { BandBadge } from '../components/BandBadge';
import { FactorRow } from '../components/FactorRow';
import { SourceBadge } from '../components/SourceBadge';
import { BAND_META, formatPKR, formatNumber, timeAgo, SOURCE_META } from '../lib/format';

const FALLBACK_FACTORS: Factor[] = [
  {
    key: 'photos',
    label: 'Photo check',
    points: 27,
    max: 30,
    status: 'good',
    reason: 'A complete gallery with several angles reduces copy-paste risk.',
    evidence: ['9 photos on the source listing', 'Full gallery available'],
  },
  {
    key: 'price',
    label: 'Price check',
    points: 24,
    max: 25,
    status: 'good',
    reason: 'Price sits inside the normal range for comparable listings.',
    evidence: ['PKR 2.55 crore', 'Median: PKR 2.4 crore', '1,390 comparables'],
  },
  {
    key: 'text',
    label: 'Text check',
    points: 18,
    max: 20,
    status: 'good',
    reason: 'No known scam phrases were found in the title or description.',
    evidence: ['No flagged phrases', 'Roman Urdu detected: plot'],
  },
  {
    key: 'seller',
    label: 'Seller check',
    points: 11,
    max: 15,
    status: 'warn',
    reason: 'Ad is posted through a named agency, which makes the seller easier to trace.',
    evidence: ['Agency: Property Links', 'Contact: Muhammad Ali'],
  },
  {
    key: 'reports',
    label: 'Buyer reports',
    points: 10,
    max: 10,
    status: 'good',
    reason: 'No open buyer reports on this listing.',
    evidence: ['Clean report history'],
  },
];

const QUICK_SEARCHES = [
  { label: '3 bed house in F-8 under 5 crore', q: '3 bed house in F-8 under 5 crore' },
  { label: 'Cars under 40 lakh', q: 'cars under 40 lakh' },
  { label: 'Flats for rent in Islamabad', q: 'flats for rent in Islamabad' },
];

const SOURCE_COPY: Record<string, { domain: string; blurb: string }> = {
  zameen: { domain: 'zameen.com', blurb: 'Property for sale and rent' },
  pakwheels: { domain: 'pakwheels.com', blurb: 'Used cars across Pakistan' },
  olx: { domain: 'olx.com.pk', blurb: 'Cars and property listings' },
};

export function HomePage() {
  const [data, setData] = useState<HomeData | null>(null);
  const [failed, setFailed] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    let alive = true;
    api
      .get<HomeData>('/home')
      .then((res) => {
        if (alive) setData(res);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (failed) toast('Live stats are taking longer to load. You can still search every listing.', 'info');
  }, [failed, toast]);

  const picks = data?.picks?.slice(0, 6) || [];
  const sampleFactors = picks[0]?.factors?.length === 5 ? picks[0].factors : FALLBACK_FACTORS;
  const sampleScore = picks[0]?.score ?? 92;
  const risky = data?.risky?.[0];

  return (
    <>
      {/* HERO */}
      <section className="overflow-hidden pb-10 pt-8 sm:pt-12 lg:pb-16 lg:pt-16">
        <div className="container-x grid items-center gap-10 lg:grid-cols-[1.06fr_0.94fr] lg:gap-14">
          <div className="relative z-10">
            <div className="animate-fade-up">
              <span className="eyebrow rounded-full border border-forest/10 bg-cream px-3.5 py-2 shadow-soft">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-safe/50" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-safe" />
                </span>
                Pakistan&apos;s listing trust layer
              </span>
            </div>

            <h1 className="display mt-6 max-w-[620px] text-[46px] font-semibold leading-[0.98] tracking-[-0.045em] animate-fade-up sm:text-[60px] lg:text-[68px]">
              Know the ad
              <br />
              before you{' '}
              <span className="relative inline-block text-forest">
                pay.
                <svg
                  viewBox="0 0 180 12"
                  className="absolute -bottom-1 left-0 w-full text-gold"
                  aria-hidden="true"
                  preserveAspectRatio="none"
                >
                  <path d="M2 9C48 3 110 2 178 7" stroke="currentColor" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".55" />
                </svg>
              </span>
            </h1>

            <p className="mt-5 max-w-[520px] text-[15px] font-medium leading-7 text-ink/60 animate-fade-up sm:text-base">
              One search across Zameen, PakWheels and OLX. Every listing gets an explainable trust score built from
              photos, price, text, seller history and real buyer reports.
            </p>

            <div className="mt-7 animate-fade-up">
              <SearchBar />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 animate-fade-up">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted/60">Try</span>
              {QUICK_SEARCHES.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => navigate(`/search?q=${encodeURIComponent(item.q)}`)}
                  className="rounded-full border border-line bg-cream px-3 py-1.5 text-[10.5px] font-bold text-ink/60 transition hover:border-forest/20 hover:text-forest"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-bold text-muted">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-safe" /> {formatNumber(data?.stats.listings || 69949)} ads checked
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Flag size={13} className="text-risk" /> {data?.stats.high_risk || 77} high-risk flags
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check size={13} className="text-forest" /> Free to browse
              </span>
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto w-full max-w-[540px] lg:max-w-none">
            <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full border-[18px] border-gold/15" aria-hidden="true" />
            <div className="absolute -bottom-8 -left-6 h-40 w-40 rounded-full bg-mint/70 blur-2xl" aria-hidden="true" />

            <div className="relative overflow-hidden rounded-[2.2rem] bg-mint-soft shadow-lift ring-1 ring-forest/10">
              <img
                src="/img/hero.jpg"
                alt="A modern home in Islamabad"
                className="aspect-[4/4.6] w-full object-cover sm:aspect-[4/4.1]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/60 via-transparent to-forest-deep/10" />

              <div className="absolute left-4 top-4 flex items-center gap-2 sm:left-5 sm:top-5">
                <span className="rounded-full border border-cream/30 bg-forest-deep/55 px-3 py-1.5 text-[10px] font-extrabold text-cream backdrop-blur-md">
                  Islamabad · For sale
                </span>
                <span className="rounded-full border border-cream/30 bg-cream/90 px-3 py-1.5 text-[10px] font-extrabold text-forest backdrop-blur">
                  Live example
                </span>
              </div>

              <div className="absolute inset-x-4 bottom-4 sm:inset-x-5 sm:bottom-5">
                <div className="flex items-end justify-between gap-3 rounded-[1.4rem] border border-cream/20 bg-cream/95 p-3.5 shadow-lift backdrop-blur-md">
                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
                      {picks[0]?.location?.replace(/,?\s*Pakistan$/i, '').slice(0, 34) || 'F-8, Islamabad'}
                    </p>
                    <p className="mt-1 truncate text-[13px] font-extrabold text-ink">
                      {picks[0]?.title?.slice(0, 42) || 'The Centaurus · 2 bed apartment'}
                    </p>
                    <p className="display mt-1 text-2xl font-semibold text-forest">
                      {picks[0] ? formatPKR(picks[0].price) : 'PKR 8.8 crore'}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-center">
                    <ScoreRing score={sampleScore} band="safe" size={62} stroke={5} showMax={false} />
                    <span className="mt-1 text-[9px] font-black uppercase tracking-[0.12em] text-safe-deep">Safe</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -left-3 top-24 hidden animate-float rounded-2xl border border-line bg-cream p-3 shadow-lift sm:block lg:-left-8">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-safe-soft text-safe">
                  <ShieldCheck size={16} />
                </span>
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">Photo reused?</p>
                  <p className="text-[11px] font-extrabold text-ink">No match found</p>
                </div>
              </div>
            </div>

            <div
              className="absolute -right-2 top-[42%] hidden animate-float rounded-2xl border border-line bg-cream p-3 shadow-lift sm:block lg:-right-7"
              style={{ animationDelay: '1.4s' }}
            >
              <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">Price vs market</p>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="text-[13px] font-black text-safe-deep">−6%</span>
                <span className="text-[10px] font-semibold text-muted">inside normal range</span>
              </div>
              <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full bg-line">
                <div className="h-full w-[72%] rounded-full bg-safe" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="container-x">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[1.75rem] border border-line bg-line/70 shadow-soft lg:grid-cols-4">
          {[
            { value: data?.stats.listings || 69949, label: 'listings indexed', suffix: '' },
            { value: data?.stats.high_risk || 77, label: 'high-risk flags', suffix: '' },
            { value: data?.stats.sellers || 3415, label: 'seller profiles', suffix: '' },
            { value: data?.stats.cities || 74, label: 'cities and sectors', suffix: '' },
          ].map((stat) => (
            <div key={stat.label} className="bg-cream px-5 py-6 text-center sm:px-6 sm:py-7">
              <p className="display text-[34px] font-semibold leading-none tracking-[-0.04em] text-forest sm:text-[40px]">
                {formatNumber(stat.value)}
              </p>
              <p className="mt-2 text-[10px] font-extrabold uppercase tracking-[0.15em] text-muted">{stat.label}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-center text-[10px] font-semibold text-muted/60">
          Live index · last refreshed {timeAgo(data?.generatedAt)} · scores recalculated after every report
        </p>
      </section>

      {/* SOURCES */}
      <section className="container-x pt-14 sm:pt-20">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">
              <Sparkles size={12} className="text-gold" /> Unified search
            </span>
            <h2 className="display mt-2 max-w-xl text-3xl font-semibold leading-tight sm:text-[40px]">
              One search. Three marketplaces.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-muted">
            We never repost or replace an ad. Every result links straight back to the original marketplace, so the
            seller keeps control.
          </p>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-3">
          {(data?.sources?.length ? data.sources : [
            { source: 'zameen', source_label: 'Zameen', count: 56507 },
            { source: 'pakwheels', source_label: 'PakWheels', count: 1120 },
            { source: 'olx', source_label: 'OLX', count: 79 },
          ]).map((source) => {
            const meta = SOURCE_COPY[source.source] || { domain: source.source, blurb: 'Marketplace listings' };
            const color =
              source.source === 'zameen' ? '#059669' : source.source === 'pakwheels' ? '#EA580C' : '#0D9488';
            return (
              <Link
                key={source.source}
                to={`/search?source=${source.source}`}
                className="group flex items-center gap-4 rounded-[1.5rem] border border-line bg-cream p-4 shadow-soft transition hover:-translate-y-1 hover:border-forest/15 hover:shadow-card"
              >
                <span
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-lg font-black text-white shadow-soft"
                  style={{ background: color }}
                >
                  {source.source === 'zameen' ? 'Z' : source.source === 'pakwheels' ? 'P' : 'O'}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold">{SOURCE_META[source.source]?.label || source.source_label}</p>
                  <p className="text-[11px] font-semibold text-muted">{meta.domain} · {meta.blurb}</p>
                  <p className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-forest/60">
                    {formatNumber(source.count)} listings
                  </p>
                </div>
                <ChevronRight size={16} className="text-muted transition group-hover:translate-x-0.5 group-hover:text-forest" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED */}
      <section className="container-x pt-14 sm:pt-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">
              <ShieldCheck size={12} /> High-trust picks
            </span>
            <h2 className="display mt-2 text-3xl font-semibold leading-tight sm:text-[40px]">
              Listings that passed the checks.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
              Real ads from the live index, ranked by their trust report — not by who paid for a boost.
            </p>
          </div>
          <Link to="/search" className="btn-outline w-fit">
            Explore all listings <ArrowRight size={15} />
          </Link>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {picks.length > 0
            ? picks.map((listing, index) => <ListingCard key={listing.uid} listing={listing} priority={index < 3} />)
            : Array.from({ length: 6 }).map((_, index) => <ListingCardSkeleton key={index} />)}
        </div>
      </section>

      {/* TRUST REPORT */}
      <section className="container-x pt-16 sm:pt-24">
        <div className="surface-dark grain relative overflow-hidden rounded-[2rem] px-5 py-10 text-cream shadow-lift sm:px-8 sm:py-12 lg:px-12">
          <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />
          <div className="relative grid gap-10 lg:grid-cols-[0.86fr_1.14fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-cream/15 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-cream/70">
                <ShieldCheck size={12} className="text-gold" /> The trust report
              </span>
              <h2 className="display mt-5 max-w-md text-4xl font-semibold leading-[1.02] sm:text-[48px]">
                A score you can actually <span className="text-gold">read.</span>
              </h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-cream/60">
                No mystery algorithm. Every listing shows the five checks, the points each one earned, and the exact
                evidence behind it. A safe word and a colour are always shown together.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  ['Photos', 30],
                  ['Price', 25],
                  ['Text', 20],
                  ['Seller', 15],
                  ['Reports', 10],
                ].map(([label, weight]) => (
                  <span key={label} className="rounded-full border border-cream/15 bg-cream/[0.06] px-3 py-1.5 text-[10px] font-extrabold text-cream/80">
                    {label} <span className="text-gold">{weight}</span>
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/trust" className="btn-gold">
                  See how scoring works <ArrowUpRight size={15} />
                </Link>
                <Link to="/search?band=high" className="btn border border-cream/20 px-5 py-3 text-cream hover:bg-cream/10">
                  See flagged ads
                </Link>
              </div>

              <p className="mt-5 max-w-sm text-[10.5px] leading-5 text-cream/40">
                The score is an automatic check, not a guarantee. Trufynd never deletes an ad and never asks for a
                payment.
              </p>
            </div>

            <div className="rounded-[1.6rem] border border-cream/10 bg-cream/[0.055] p-4 backdrop-blur-sm sm:p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <ScoreRing score={sampleScore} band="safe" size={72} dark />
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-cream/45">Live report</p>
                    <p className="mt-1 text-sm font-extrabold">{picks[0]?.title?.slice(0, 46) || 'The Centaurus apartment'}</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <BandBadge band="safe" dark size="xs" />
                      <span className="text-[10px] font-semibold text-cream/45">Checked {timeAgo(picks[0]?.lastSeen)}</span>
                    </div>
                  </div>
                </div>
                <ShieldCheck size={28} className="hidden text-gold sm:block" />
              </div>
              <div className="mt-4 space-y-2">
                {sampleFactors.slice(0, 4).map((factor) => (
                  <FactorRow key={factor.key} factor={factor} dark />
                ))}
                <Link to={picks[0] ? `/listing/${picks[0].uid}` : '/trust'} className="flex items-center justify-center gap-1.5 rounded-2xl border border-cream/10 py-2.5 text-[11px] font-extrabold text-cream/70 transition hover:bg-cream/10 hover:text-cream">
                  Open the full report <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container-x pt-16 sm:pt-24">
        <div className="text-center">
          <span className="eyebrow justify-center">
            <Sparkles size={12} className="text-gold" /> Three steps
          </span>
          <h2 className="display mx-auto mt-2 max-w-2xl text-3xl font-semibold leading-tight sm:text-[40px]">
            From a hunch to a real answer, in about a minute.
          </h2>
        </div>
        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {[
            {
              icon: Search,
              step: '01',
              title: 'Describe what you need',
              copy: 'Type a sentence, use filters or speak. “3 bed house in F-8 under 5 crore” becomes a real search across all three sites.',
            },
            {
              icon: ShieldCheck,
              step: '02',
              title: 'Read the trust report',
              copy: 'Photos, price against the market, Roman-Urdu scam phrases, seller history and buyer reports — with the evidence.',
            },
            {
              icon: Bell,
              step: '03',
              title: 'Save it and stay ahead',
              copy: 'Add it to your watchlist. If the price moves or a new report lands, Trufynd tells you before you travel or pay.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="card card-hover relative p-6 sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-mint-soft text-forest">
                    <Icon size={20} strokeWidth={1.9} />
                  </span>
                  <span className="display text-3xl font-semibold text-line">{item.step}</span>
                </div>
                <h3 className="mt-4 text-lg font-extrabold tracking-[-0.01em]">{item.title}</h3>
                <p className="mt-2 text-[12.5px] leading-6 text-muted">{item.copy}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SAFETY */}
      <section className="container-x pt-16 sm:pt-24">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1fr]">
          <div>
            <span className="eyebrow">
              <TriangleAlert size={12} className="text-risk" /> Before you pay
            </span>
            <h2 className="display mt-2 max-w-lg text-3xl font-semibold leading-[1.05] sm:text-[42px]">
              A great price is not always a great deal.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-muted">
              The ads that hurt buyers usually look perfect: clean photos, a friendly seller, and a price just low
              enough to rush you. Trufynd slows that moment down and shows the signals you cannot see from the listing
              alone.
            </p>
            <ul className="mt-5 space-y-3">
              {[
                'Price compared with the same category, city and size',
                'Roman Urdu scam phrases and payment requests',
                'Reused photos and repeat phone numbers',
                'Open reports from other buyers',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[12.5px] font-semibold text-ink/70">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-safe-soft text-safe">
                    <Check size={11} strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <Link to="/trust" className="btn-outline mt-6">
              What the five checks mean <ArrowRight size={15} />
            </Link>
          </div>

          <div className="relative">
            <div className="absolute -inset-3 rounded-[2.2rem] bg-risk-soft/60" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[1.8rem] border border-risk/15 bg-cream shadow-card">
              <div className="relative h-52">
                <img
                  src={risky?.cover || '/img/house-3.jpg'}
                  alt={risky?.title || 'Example risky listing'}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/60 to-transparent" />
                <div className="absolute left-3 top-3">
                  <BandBadge band="high" score={risky?.score || 37} />
                </div>
                <span className="absolute right-3 top-3 rounded-full bg-cream/90 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.1em] text-risk-deep">
                  Example signal
                </span>
                <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold text-cream/70">{risky?.location || 'Rawalpindi'}</p>
                    <p className="text-sm font-extrabold text-cream">{risky?.title?.slice(0, 42) || '5 Marla house, urgent sale'}</p>
                  </div>
                  <p className="display shrink-0 text-xl font-semibold text-cream">{formatPKR(risky?.price || 4_500_000)}</p>
                </div>
              </div>
              <div className="space-y-2 p-4">
                {[
                  { icon: Camera, label: 'Only 1 photo, no interior shots', tone: 'risk' },
                  { icon: MessageSquareText, label: '“Advance payment, no visit” in description', tone: 'risk' },
                  { icon: UserRoundCheck, label: 'No matching seller profile', tone: 'caution' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-center gap-2.5 rounded-xl border border-line bg-paper/60 px-3 py-2.5">
                      <span className={`grid h-7 w-7 place-items-center rounded-lg ${item.tone === 'risk' ? 'bg-risk-soft text-risk' : 'bg-caution-soft text-caution'}`}>
                        <Icon size={13} />
                      </span>
                      <p className="text-[11px] font-bold text-ink/70">{item.label}</p>
                    </div>
                  );
                })}
                <div className="flex items-center justify-between pt-1">
                  <p className="text-[10px] font-semibold text-muted">3 signals · score 37 / 100</p>
                  {risky ? (
                    <Link to={`/listing/${risky.uid}`} className="text-[11px] font-extrabold text-forest underline decoration-line underline-offset-4">
                      Open report
                    </Link>
                  ) : (
                    <span className="text-[11px] font-extrabold text-forest">High risk</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-x pt-16 sm:pt-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-forest px-6 py-12 text-cream shadow-lift sm:px-10 sm:py-14">
          <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border-[22px] border-gold/15" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-mint/10 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-gold">Free · no payment data</p>
              <h2 className="display mt-3 max-w-xl text-4xl font-semibold leading-[1.02] sm:text-[46px]">
                Check the next ad before you <span className="text-gold">pay.</span>
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-cream/60">
                Search 69,000 listings from three marketplaces, read the evidence, and save anything you want us to
                watch.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/search" className="btn-gold btn-lg">
                Start searching <ArrowRight size={17} />
              </Link>
              <Link to="/register" className="btn border border-cream/20 px-6 py-4 text-cream hover:bg-cream/10">
                Create free account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
