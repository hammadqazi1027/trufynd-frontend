/**
 * FILE: web/src/pages/Home.tsx
 * WHAT: Landing page: hero search, live stats, sources, sample trust pickup cards and explainer sections.
 */
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Banknote,
  Camera,
  CameraOff,
  Flag,
  MessageSquareText,
  ShieldCheck,
  UserRoundCheck,
} from 'lucide-react';
import { SearchBar } from '../components/SearchBar';
import { ListingCard } from '../components/ListingCard';
import { ListingCardSkeleton } from '../components/Skeletons';
import { ScoreRing } from '../components/ScoreRing';
import { cleanLocation, formatNumber, formatPKR, timeAgo } from '../lib/format';
import { fallbackPhoto, representativePhoto } from '../lib/images';
import { safeImageUrl } from '../lib/url';
import { QUICK_SEARCHES, SAFETY_ITEMS, SOURCE_COPY, STEPS, useHomeData } from '../lib/homeData';

const CHECK_DETAILS = [
  {
    key: 'photos',
    label: 'Photos',
    short: 'Photos',
    weight: 30,
    icon: Camera,
    copy: 'Reused images, missing galleries and copy-paste listings.',
  },
  {
    key: 'price',
    label: 'Price',
    short: 'Price',
    weight: 25,
    icon: Banknote,
    copy: 'Compared with the median for the same type, city and size.',
  },
  {
    key: 'text',
    label: 'Text',
    short: 'Text',
    weight: 20,
    icon: MessageSquareText,
    copy: 'Roman Urdu scam phrases, advance-payment requests and overseas-seller stories.',
  },
  {
    key: 'seller',
    label: 'Seller',
    short: 'Seller',
    weight: 15,
    icon: UserRoundCheck,
    copy: 'A named agency helps, but a matched profile, reviews and a verified phone raise it further.',
  },
  {
    key: 'reports',
    label: 'Buyer reports',
    short: 'Reports',
    weight: 10,
    icon: Flag,
    copy: 'Open reports count against the score until a moderator reviews them.',
  },
] as const;

function checkIcon(key: string) {
  return CHECK_DETAILS.find((check) => check.key === key)?.icon || ShieldCheck;
}

export function HomePage() {
  const navigate = useNavigate();
  const { picks, factors, score, risky, stats, sources, data } = useHomeData();
  const lead = picks.find((item) => item.group === 'houses' && item.factors?.length === 5) || picks[0];

  const evidenceFactors = lead?.factors?.length === 5 ? lead.factors : factors;
  const evidenceScore = lead?.score ?? score;
  const evidenceBand = lead?.band || 'safe';
  const totalPoints = Math.round(evidenceFactors.reduce((sum, factor) => sum + factor.points, 0));
  const evidenceTitle = lead?.title || 'The Centaurus apartment';
  const evidenceLocation = cleanLocation(lead?.location, lead?.city || 'Islamabad');
  const evidencePrice = lead?.price ?? 24_500_000;
  const evidenceImage = lead
    ? lead.representativeImages
      ? representativePhoto(lead.group, lead.uid)
      : safeImageUrl(lead.cover) || fallbackPhoto(lead.group)
    : '/img/house-3.jpg';
  const evidenceSource = lead?.sourceLabel || 'Zameen';
  const evidencePurpose = lead?.purpose === 'for-rent' ? 'For rent' : 'For sale';
  const evidenceChecked = timeAgo(lead?.lastChecked || lead?.lastSeen);
  const evidenceReports = lead?.openReports ?? 0;
  const riskyFactors = risky?.factors || [];
  const riskyImage = risky
    ? risky.representativeImages
      ? representativePhoto(risky.group, risky.uid)
      : safeImageUrl(risky.cover)
    : null;
  const riskyHasPhoto = Boolean(riskyImage && (risky?.imageCount ?? 0) > 0);
  const secondRisky = data?.risky?.[1];
  const gridListings = [
    ...(picks[0] ? [picks[0]] : []),
    ...(secondRisky ? [secondRisky] : []),
    ...picks.slice(1, 5),
  ].slice(0, 6);
  const photoIndexByGroup = new Map<string, number>();
  const gridItems = gridListings.map((listing) => {
    const photoIndex = photoIndexByGroup.get(listing.group) ?? 0;
    photoIndexByGroup.set(listing.group, photoIndex + 1);
    return { listing, photoIndex };
  });

  const factorFor = (key: string) => evidenceFactors.find((factor) => factor.key === key);

  return (
    <>
      <section className="px-5 pb-12 pt-12 sm:pt-16">
        <div className="mx-auto max-w-[1000px] text-center">
          <h1 className="display-serif mx-auto max-w-[840px] text-[54px] leading-[0.92] tracking-[-0.02em] sm:text-[80px] lg:text-[92px]">
            Know the ad before you <em className="text-gold">pay.</em>
          </h1>
          <p className="mx-auto mt-5 max-w-[600px] text-[14px] font-medium leading-7 text-ink/60 sm:text-[15px]">
            One search across Zameen, PakWheels and OLX. Every listing gets a clear trust score, with the photos,
            price, seller and buyer reports behind it.
          </p>

          <div className="mx-auto mt-8 max-w-[1000px] text-left">
            <SearchBar />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] font-semibold text-muted">
            <span className="text-muted">Popular:</span>
            {QUICK_SEARCHES.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate(`/search?q=${encodeURIComponent(item.q)}`)}
                className="underline decoration-line underline-offset-4 transition hover:text-ink"
              >
                {item.label}
              </button>
            ))}
          </div>

          <p className="mt-5 text-[11px] font-semibold text-muted">
            Free to check
            <span className="px-1.5 text-muted">·</span>
            No account needed to see a score
            <span className="px-1.5 text-muted">·</span>
            Every score shows its evidence
          </p>

          <div className="mt-9 border-t border-line/70 pt-5">
            <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-center sm:gap-x-5">
              <span className="hidden text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted sm:inline">
                Searches across
              </span>
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
                {sources.map((source) => {
                  const meta = SOURCE_COPY[source.source];
                  return (
                    <span key={source.source} className="inline-flex items-center gap-2">
                      {meta?.markLogo ? (
                        <>
                          <img src={meta.markLogo} alt="" aria-hidden="true" className="h-5 w-5 object-contain" />
                          <span className="text-[12px] font-bold text-ink/70">{source.source_label}</span>
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-ink/70">
                          <span
                            className="grid h-4 w-4 place-items-center rounded-full text-[7px] font-black text-white"
                            style={{ background: meta?.color || '#111' }}
                          >
                            {meta?.mark || source.source.slice(0, 1).toUpperCase()}
                          </span>
                          {source.source_label}
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
              <span className="hidden h-3 w-px bg-line sm:block" />
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-safe-deep">
                <ShieldCheck size={12} /> {formatNumber(stats[0].value)} ads checked
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-cream/50">
        <div className="mx-auto grid w-full max-w-[1200px] grid-cols-2 gap-x-4 gap-y-7 px-5 py-9 sm:grid-cols-4 sm:px-8">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="display-serif text-[40px] leading-none">{formatNumber(stat.value)}</p>
              <p className="mt-2 text-[12px] font-bold uppercase tracking-[0.16em] text-muted">{stat.label}</p>
            </div>
          ))}
          <p className="col-span-2 mt-1 text-center text-[12px] font-semibold text-muted sm:col-span-4">
            Live index across Zameen, PakWheels and OLX · updated {timeAgo(data?.stats.last_updated)}
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-5 pt-16 sm:px-8 sm:pt-24">
        <div className="grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:items-stretch">
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-muted">The ad</p>
              {!lead && <p className="text-[12px] font-semibold text-muted">Example report</p>}
            </div>

            <Link
              to={lead ? `/listing/${lead.uid}` : '/trust'}
              className="group mt-3 flex flex-1 flex-col overflow-hidden rounded-[1.25rem] border border-line bg-cream"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-mint-soft lg:aspect-auto lg:min-h-[360px] lg:flex-1">
                <img
                  src={evidenceImage}
                  alt={evidenceTitle}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.02]"
                />
                <span className="absolute left-3 top-3 rounded-full bg-cream/95 px-2.5 py-1 text-[12px] font-bold text-ink/70 backdrop-blur">
                  {evidenceSource}
                </span>
              </div>
              <div className="p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
                  <span>
                    {evidencePurpose} · {lead?.categoryName || 'Apartment'}
                  </span>
                  <span>{lead?.areaLabel || '—'}</span>
                </div>
                <h2 className="display-serif mt-2 text-[27px] leading-[1.02] text-ink transition group-hover:text-forest">
                  {evidenceTitle}
                </h2>
                <p className="mt-1.5 text-[12.5px] font-semibold text-muted">{evidenceLocation}</p>
                <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
                  <p className="display-serif text-[31px] leading-none">
                    {formatPKR(evidencePrice, { purpose: lead?.purpose })}
                  </p>
                  <p className="max-w-[160px] text-left text-[12px] font-semibold leading-4 text-muted sm:text-right">
                    {lead?.agencyName || lead?.sellerName || 'Marketplace seller'}
                  </p>
                </div>
              </div>
            </Link>

            <p className="mt-3 max-w-md text-[12px] leading-5 text-muted">
              The ad is never reposted. Every result links back to the original marketplace, so the seller keeps
              control. Some source photos are representative.
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-muted">The check</p>
              <span className="text-[12px] font-semibold text-muted">Checked {evidenceChecked}</span>
            </div>

            <div className="mt-3 rounded-[1.25rem] border border-line bg-cream p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-4">
                <ScoreRing score={evidenceScore} band={evidenceBand} size={74} stroke={5} />
                <div className="min-w-0 flex-1">
                  <p className="display-serif text-[26px] leading-none">{lead?.bandLabel || 'Safe'}</p>
                  <p className="mt-1.5 text-[12.5px] font-semibold text-muted">
                    {totalPoints} of 100 points · automatic check
                  </p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-[12px] font-extrabold uppercase tracking-[0.14em] text-muted">Open reports</p>
                  <p className="display-serif mt-0.5 text-[26px] leading-none">{evidenceReports}</p>
                </div>
              </div>

              <div className="mt-5">
                {CHECK_DETAILS.map((check, index) => {
                  const factor = factorFor(check.key);
                  const Icon = checkIcon(check.key);
                  const reason = factor?.reason || check.copy;
                  const detail = factor?.evidence?.find((item) => item.length > 8) || factor?.evidence?.[0];
                  return (
                    <div
                      key={check.key}
                      className="grid grid-cols-[20px_1fr_auto] gap-3 border-t border-line/70 py-3 first:border-t-0 first:pt-0"
                    >
                      <span className="pt-0.5 text-[12px] tabular-nums text-muted">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 text-[15px] font-extrabold">
                          <Icon size={14} className="text-forest/60" /> {check.label}
                        </p>
                        <p className="mt-1 text-[13px] leading-5 text-ink/65">{reason}</p>
                        {detail && (
                          <p className="mt-0.5 text-[12.5px] leading-5 text-muted">{detail}</p>
                        )}
                      </div>
                      <span className="pt-0.5 text-[13px] font-bold tabular-nums text-ink/70">
                        {factor ? `${factor.points}/${factor.max}` : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line pt-4">
                <Link
                  to={lead ? `/listing/${lead.uid}` : '/trust'}
                  className="inline-flex items-center gap-1 text-[12px] font-extrabold text-forest"
                >
                  Open the full report <ArrowRight size={13} />
                </Link>
                <Link
                  to="/trust"
                  className="text-[12px] font-semibold text-muted underline decoration-line underline-offset-4 hover:text-ink"
                >
                  How scoring works
                </Link>
              </div>
            </div>

            <p className="mt-3 text-[12px] leading-5 text-muted">
              This is an automatic check, not an accusation or a guarantee. The seller can raise the score by
              verifying their details.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-5 pt-16 sm:px-8 sm:pt-24">
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr]">
          <div>
            <h2 className="display-serif max-w-md text-[44px] leading-[0.94] sm:text-[58px]">
              Five checks.<br className="hidden sm:block" /> One score.
            </h2>
            <p className="mt-4 max-w-sm text-[13px] leading-6 text-muted">
              No black box. Every point has a reason, and every reason has evidence you can read before you contact
              the seller.
            </p>
            <Link to="/trust" className="mt-5 inline-flex items-center gap-1 text-[11px] font-extrabold text-forest">
              How scoring works <ArrowRight size={13} />
            </Link>
          </div>

          <div>
            {CHECK_DETAILS.map((check, index) => {
              const Icon = check.icon;
              return (
                <div
                  key={check.key}
                  className="grid grid-cols-[36px_1fr_66px] gap-4 border-t border-line py-5 first:border-t-0 first:pt-0"
                >
                  <span className="mt-0.5 grid h-8 w-8 place-items-center rounded-full border border-line text-forest">
                    <Icon size={14} />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <p className="text-[14px] font-extrabold">{check.label}</p>
                      <span className="text-[11px] tabular-nums text-muted">0{index + 1}</span>
                    </div>
                    <p className="mt-1.5 max-w-xl text-[12px] leading-5 text-muted">{check.copy}</p>
                  </div>
                  <span className="text-right text-[12px] font-bold tabular-nums text-ink/65">
                    {check.weight} pts
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-5 pt-16 sm:px-8 sm:pt-24">
        <div className="grid gap-9 lg:grid-cols-[1.02fr_0.98fr] lg:items-center">
          <div>
            <h2 className="display-serif max-w-lg text-[44px] leading-[0.96] sm:text-[56px]">
              A great price is not always a great deal.
            </h2>
            <p className="mt-4 max-w-md text-[13px] leading-6 text-muted">
              The ads that hurt buyers usually look perfect: clean photos, a friendly seller and a price just low
              enough to rush you. Trufynd slows that moment down.
            </p>
            <p className="mt-6 text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">What we check</p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {SAFETY_ITEMS.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[11.5px] font-semibold text-ink/70">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-deep/70" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4 text-[11px] font-semibold text-muted">
              <span>No payments handled</span>
              <span>No ads reposted</span>
              <span>No automatic deletion</span>
            </div>
          </div>

          <div className="overflow-hidden rounded-[1.25rem] border border-line bg-cream">
            <div className="relative aspect-[4/3] overflow-hidden bg-paper">
              {riskyHasPhoto ? (
                <img
                  src={riskyImage || fallbackPhoto(risky?.group)}
                  alt={risky?.title || 'Example risky listing'}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
                  <CameraOff size={26} className="text-muted/70" />
                  <p className="text-[11px] font-semibold text-muted">No photos on the source listing</p>
                </div>
              )}
              <span className="absolute left-3 top-3 rounded-full bg-cream/95 px-2.5 py-1 text-[11px] font-bold text-risk-deep">
                {risky?.bandLabel || 'High risk'} · {risky?.score ?? 37}
              </span>
            </div>
            <div className="p-4 sm:p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                {cleanLocation(risky?.location, 'Rawalpindi')}
              </p>
              <h3 className="display-serif mt-1.5 text-[24px] leading-tight">
                {risky?.title || '5 Marla house, urgent sale'}
              </h3>
              <p className="display-serif mt-2 text-[28px] text-risk-deep">{formatPKR(risky?.price || 4_500_000)}</p>
              <p className="mt-2 border-t border-line pt-2 text-[11px] leading-5 text-muted">
                {risky?.topReason || 'Very few photos and a price far below the market.'}
              </p>

              {riskyFactors.length > 0 && (
                <div className="mt-3 grid grid-cols-5 gap-1 border-t border-line pt-3">
                  {riskyFactors.map((factor) => (
                    <div key={factor.key} className="text-center">
                      <p className="text-[11px] font-bold tabular-nums">
                        {factor.points}
                        <span className="text-muted">/{factor.max}</span>
                      </p>
                      <p className="mt-0.5 text-[11px] uppercase tracking-[0.06em] text-muted">
                        {CHECK_DETAILS.find((check) => check.key === factor.key)?.short || factor.label}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <Link
                to={risky ? `/listing/${risky.uid}` : '/search?band=high'}
                className="mt-3 inline-flex items-center gap-1 text-[11px] font-extrabold text-forest"
              >
                Open the full report <ArrowRight size={12} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-5 pt-16 sm:px-8 sm:pt-24">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="display-serif text-[42px] leading-none sm:text-[54px]">Recent checks.</h2>
            <p className="mt-2 text-[13px] text-muted">
              A sample of the live index. Ranked by their trust report, not by who paid.
            </p>
          </div>
          <Link to="/search" className="btn-outline w-fit">
            Browse checked listings <ArrowRight size={14} />
          </Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {gridItems.length > 0
            ? gridItems.map(({ listing, photoIndex }, index) => (
                <ListingCard
                  key={listing.uid}
                  listing={listing}
                  priority
                  photoIndex={photoIndex}
                  className={index >= 3 ? 'max-sm:hidden' : undefined}
                />
              ))
            : Array.from({ length: 6 }).map((_, index) => <ListingCardSkeleton key={index} />)}
        </div>
        <Link
          to="/search"
          className="mt-5 inline-flex items-center gap-1 text-[11px] font-extrabold text-forest sm:hidden"
        >
          See all checks <ArrowRight size={12} />
        </Link>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-5 pt-16 sm:px-8 sm:pt-24">
        <h2 className="display-serif max-w-2xl text-[42px] leading-[0.96] sm:text-[54px]">
          From a hunch to a real answer, in about a minute.
        </h2>
        <div className="mt-8 grid border-y border-line md:grid-cols-3">
          {STEPS.map((item, index) => (
            <div
              key={item.step}
              className="border-b border-line py-6 last:border-b-0 md:border-b-0 md:border-r md:px-6 md:first:pl-0 md:last:border-r-0 md:last:pr-0"
            >
              <span className="display-serif text-[38px] leading-none text-muted/80">{item.step}</span>
              <h3 className="mt-3 text-[14px] font-extrabold">{item.title}</h3>
              <p className="mt-1.5 max-w-xs text-[11.5px] leading-5 text-muted">{item.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-5 pb-2 pt-16 sm:px-8 sm:pt-24">
        <div className="bg-forest-deep px-6 py-12 text-center text-white sm:px-10 sm:py-16">
          <h2 className="display-serif mx-auto max-w-[680px] text-[44px] leading-[0.95] sm:text-[58px]">
            Check the next ad before you <em className="text-gold">pay.</em>
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-[13px] leading-6 text-white/60">
            Search Zameen, PakWheels and OLX, read the evidence, and save anything you want us to watch.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/search" className="btn-gold btn-lg">
              Start a search <ArrowRight size={16} />
            </Link>
            <Link to="/register" className="btn border border-white/20 px-6 py-4 text-white hover:bg-white/10">
              Create a free account
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
