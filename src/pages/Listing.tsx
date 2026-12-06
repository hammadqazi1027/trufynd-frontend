import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Bath,
  BedDouble,
  Building2,
  CalendarDays,
  CarFront,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Flag,
  Fuel,
  Gauge,
  Lock,
  MapPin,
  Maximize,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Star,
  TrendingDown,
  TrendingUp,
  UserRound,
  X,
  Zap,
} from 'lucide-react';
import type { Listing } from '../lib/types';
import { api, ApiError } from '../lib/api';
import { useToast } from '../context/ToastContext';
import { BandBadge } from '../components/BandBadge';
import { SourceBadge } from '../components/SourceBadge';
import { ScoreRing } from '../components/ScoreRing';
import { SaveButton } from '../components/SaveButton';
import { ReportButton } from '../components/ReportModal';
import { FactorRow } from '../components/FactorRow';
import { ListingCard } from '../components/ListingCard';
import { DetailSkeleton } from '../components/Skeletons';
import { EmptyState } from '../components/EmptyState';
import { MapView } from '../components/MapView';
import {
  BAND_META,
  cn,
  formatDate,
  formatNumber,
  formatPKR,
  initials,
  timeAgo,
} from '../lib/format';
import { fallbackPhoto } from '../lib/images';

function Gallery({ images, title }: { images: string[]; title: string }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const shown = images.slice(0, 5);
  const show = (i: number) => {
    setIndex(i);
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
      if (event.key === 'ArrowRight') setIndex((i) => (i + 1) % images.length);
      if (event.key === 'ArrowLeft') setIndex((i) => (i - 1 + images.length) % images.length);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, images.length]);

  const img = (src: string, i: number) => (failed[i] ? fallbackPhoto() : src);

  return (
    <>
      {images.length < 3 ? (
        <div className="relative overflow-hidden rounded-[1.6rem]">
          <button type="button" onClick={() => show(0)} className="group block w-full">
            <img src={img(shown[0], 0)} alt={title} className="aspect-[16/9] max-h-[560px] w-full object-cover transition duration-700 group-hover:scale-[1.02]" />
          </button>
          <span className="absolute bottom-3 left-3 rounded-full bg-forest-deep/70 px-3 py-1.5 text-[10px] font-extrabold text-cream backdrop-blur">
            {images.length} photo{images.length === 1 ? '' : 's'}
          </span>
        </div>
      ) : (
        <>
          <div className="hidden gap-2 overflow-hidden rounded-[1.6rem] lg:grid lg:grid-cols-[1.55fr_1fr] lg:grid-rows-2">
            <button type="button" onClick={() => show(0)} className="group relative row-span-2 overflow-hidden bg-mint-soft">
              <img
                src={img(shown[0], 0)}
                onError={() => setFailed((prev) => ({ ...prev, 0: true }))}
                alt={title}
                className="h-full min-h-[420px] w-full object-cover transition duration-700 group-hover:scale-[1.03]"
              />
              <span className="absolute bottom-3 left-3 rounded-full bg-forest-deep/70 px-3 py-1.5 text-[10px] font-extrabold text-cream backdrop-blur">
                {images.length} photos · representative
              </span>
            </button>
            {shown.slice(1, 5).map((image, i) => (
              <button
                key={`${image}-${i}`}
                type="button"
                onClick={() => show(i + 1)}
                className="group relative min-h-[205px] overflow-hidden bg-mint-soft"
              >
                <img
                  src={img(image, i + 1)}
                  onError={() => setFailed((prev) => ({ ...prev, [i + 1]: true }))}
                  alt={`${title} photo ${i + 2}`}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                />
                {i === 3 && images.length > 5 && (
                  <span className="absolute inset-0 grid place-items-center bg-forest-deep/55 text-sm font-extrabold text-cream">
                    +{images.length - 5} more photos
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="relative overflow-hidden rounded-[1.6rem] lg:hidden">
            <button type="button" onClick={() => show(0)} className="block w-full">
              <img src={img(shown[0], 0)} alt={title} className="aspect-[4/3] w-full object-cover" />
            </button>
            <span className="absolute bottom-3 left-3 rounded-full bg-forest-deep/70 px-3 py-1.5 text-[10px] font-extrabold text-cream backdrop-blur">
              1 / {images.length}
            </span>
          </div>
        </>
      )}

      {open && (
        <div className="fixed inset-0 z-[95] flex flex-col bg-forest-deep/95 p-4 backdrop-blur">
          <div className="flex items-center justify-between text-cream">
            <span className="text-xs font-bold">
              {index + 1} / {images.length}
            </span>
            <button type="button" onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full bg-cream/10 hover:bg-cream/20" aria-label="Close gallery">
              <X size={18} />
            </button>
          </div>
          <div className="relative flex flex-1 items-center justify-center">
            <button type="button" onClick={() => setIndex((i) => (i - 1 + images.length) % images.length)} className="absolute left-0 z-10 grid h-11 w-11 place-items-center rounded-full bg-cream/10 text-cream hover:bg-cream/20" aria-label="Previous photo">
              <ChevronLeft size={20} />
            </button>
            <img src={img(images[index], index)} alt={`${title} ${index + 1}`} className="max-h-[82vh] max-w-full rounded-2xl object-contain" />
            <button type="button" onClick={() => setIndex((i) => (i + 1) % images.length)} className="absolute right-0 z-10 grid h-11 w-11 place-items-center rounded-full bg-cream/10 text-cream hover:bg-cream/20" aria-label="Next photo">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function ListingPage() {
  const { uid = '' } = useParams();
  const [listing, setListing] = useState<Listing | null>(null);
  const [similar, setSimilar] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const { toast } = useToast();

  const load = useCallback(async () => {
    try {
      const res = await api.get<{ listing: Listing }>(`/listings/${uid}`);
      setListing(res.listing);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load this listing.');
    } finally {
      setLoading(false);
    }
  }, [uid]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  useEffect(() => {
    let alive = true;
    setSimilar([]);
    api
      .get<{ items: Listing[] }>(`/listings/${uid}/similar`)
      .then((res) => {
        if (alive) setSimilar(res.items);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [uid]);

  const refreshed = useMemo(() => listing, [listing]);

  if (loading) return <DetailSkeleton />;

  if (error || !refreshed) {
    return (
      <div className="container-x py-16">
        <EmptyState
          icon="search"
          title="We could not find this listing"
          description={error || 'It may have been removed from the source marketplace. Try another result.'}
          action={<Link to="/search" className="btn-primary">Back to search</Link>}
        />
      </div>
    );
  }

  const listingData = refreshed;
  const seller = listingData.seller || {
    sellerId: null,
    name: listingData.agencyName || listingData.sellerName || 'Marketplace seller',
    agencyName: listingData.agencyName,
    sellerType: 'individual',
    source: listingData.source,
    rating: null,
    reviewCount: 0,
    marketplaceVerified: listingData.isVerified,
    trustScore: null,
    trustConfidence: null,
    trustComponents: null,
    city: listingData.city,
    memberSince: null,
    activeAds: null,
    phones: listingData.phones || [],
  };
  const band = BAND_META[listingData.band];
  const totalPoints = listingData.factors.reduce((sum, factor) => sum + factor.points, 0);

  const carSpecs = [
    listingData.car?.year ? { icon: CalendarDays, label: 'Year', value: String(listingData.car.year) } : null,
    listingData.car?.mileageKm ? { icon: Gauge, label: 'Mileage', value: `${Number(listingData.car.mileageKm).toLocaleString('en-PK')} km` } : null,
    listingData.car?.engineCc ? { icon: Zap, label: 'Engine', value: `${listingData.car.engineCc} cc` } : null,
    listingData.car?.fuel ? { icon: Fuel, label: 'Fuel', value: listingData.car.fuel } : null,
    listingData.car?.transmission ? { icon: CarFront, label: 'Transmission', value: listingData.car.transmission } : null,
  ].filter(Boolean) as Array<{ icon: typeof CalendarDays; label: string; value: string }>;

  const propertySpecs = [
    listingData.rooms ? { icon: BedDouble, label: 'Bedrooms', value: String(listingData.rooms) } : null,
    listingData.baths ? { icon: Bath, label: 'Bathrooms', value: String(listingData.baths) } : null,
    listingData.areaLabel ? { icon: Maximize, label: 'Area', value: listingData.areaLabel } : null,
    { icon: Building2, label: 'Type', value: listingData.categoryName },
  ].filter(Boolean) as Array<{ icon: typeof CalendarDays; label: string; value: string }>;

  const specs = listingData.group === 'cars' ? carSpecs : propertySpecs;
  const description = listingData.description || listingData.summary || 'The seller did not provide a description.';
  const longDescription = description.length > 520;
  const priceChanged = new Set((listingData.priceHistory || []).map((event) => event.price)).size > 1;
  const uniquePhones = (seller.phones || []).filter(
    (phone, index, all) => all.findIndex((item) => item.masked === phone.masked) === index,
  );

  return (
    <div className="container-x py-6 sm:py-8">
      <nav className="flex items-center gap-1.5 text-[10px] font-bold text-muted/70" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-forest">Home</Link>
        <span>/</span>
        <Link to="/search" className="hover:text-forest">Search</Link>
        <span>/</span>
        <span className="max-w-[200px] truncate text-ink/60">{listingData.title}</span>
      </nav>

      <div className="mt-4">
        <Gallery images={listingData.images} title={listingData.title} />
        {listingData.imageNote && (
          <p className="mt-2 text-[10px] font-medium text-muted/70">{listingData.imageNote}</p>
        )}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.62fr_1fr]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <SourceBadge source={listingData.source} />
            {listingData.isVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-safe-soft px-2.5 py-1.5 text-[10px] font-extrabold text-safe-deep ring-1 ring-safe/20">
                <ShieldCheck size={11} /> Source verified
              </span>
            )}
            <BandBadge band={listingData.band} score={listingData.score} size="sm" />
            {listingData.openReports ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-risk-soft px-2.5 py-1.5 text-[10px] font-extrabold text-risk-deep">
                <Flag size={11} /> {listingData.openReports} open report{listingData.openReports === 1 ? '' : 's'}
              </span>
            ) : null}
          </div>

          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">
                {listingData.purpose === 'for-rent' ? 'For rent' : 'For sale'} · {listingData.categoryName}
              </p>
              <h1 className="display mt-1.5 text-[30px] font-semibold leading-[1.06] tracking-[-0.035em] sm:text-[40px]">
                {listingData.title}
              </h1>
              <p className="mt-2 flex items-center gap-1.5 text-[12px] font-semibold text-muted">
                <MapPin size={14} className="text-forest/60" />
                {listingData.location?.replace(/,?\s*Pakistan$/i, '') || listingData.city}
                <span className="mx-1 text-line">·</span>
                <Clock size={12} /> checked {timeAgo(listingData.lastChecked || listingData.lastSeen)}
              </p>
            </div>
            <div className="shrink-0 sm:text-right">
              <p className="display text-[34px] font-semibold leading-none tracking-[-0.04em] text-forest sm:text-[40px]">
                {formatPKR(listingData.price, { purpose: listingData.purpose })}
              </p>
              <p className="mt-1 text-[10px] font-bold text-muted">
                {listingData.areaLabel && listingData.group !== 'cars'
                  ? `${formatPKR(Math.round(listingData.price / (listingData.area || 1) / 10.7639))} per sqft`
                  : `Ad ID ${listingData.sourceAdId || '—'}`}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <SaveButton uid={listingData.uid} saved={listingData.saved} variant="button" />
            <ReportButton
              uid={listingData.uid}
              onScoreChange={() => {
                load();
                window.dispatchEvent(new Event('tf:alerts-changed'));
              }}
            />
            <a href={listingData.url} target="_blank" rel="noopener noreferrer" className="btn-primary">
              View original ad <ExternalLink size={14} />
            </a>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {specs.map((spec) => {
              const Icon = spec.icon;
              return (
                <div key={spec.label} className="rounded-2xl border border-line bg-cream p-3.5">
                  <Icon size={16} className="text-forest/60" />
                  <p className="mt-2 text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">{spec.label}</p>
                  <p className="mt-0.5 truncate text-[13px] font-extrabold">{spec.value}</p>
                </div>
              );
            })}
          </div>

          {/* TRUST REPORT */}
          <div className="surface-dark grain relative mt-6 overflow-hidden rounded-[1.8rem] p-5 text-cream shadow-lift sm:p-6">
            <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-gold/10 blur-3xl" />
            <div className="relative flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <ScoreRing score={listingData.score} band={listingData.band} size={86} dark />
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-cream/40">Trufynd trust report</p>
                  <p className="display mt-1 text-xl font-semibold">{listingData.bandLabel}</p>
                  <p className="mt-1 text-[10.5px] font-semibold text-cream/50">
                    {Math.round(totalPoints)} of 100 points · automatic check
                  </p>
                </div>
              </div>
              <div className="rounded-2xl border border-cream/10 bg-cream/[0.05] px-3 py-2 text-right">
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-cream/40">Open reports</p>
                <p className="display mt-0.5 text-2xl font-semibold">{listingData.openReports || 0}</p>
              </div>
            </div>

            <div className="relative mt-5 space-y-2">
              {listingData.factors.map((factor) => (
                <FactorRow key={factor.key} factor={factor} dark />
              ))}
            </div>

            <div className="relative mt-4 flex flex-col gap-2 rounded-2xl border border-cream/10 bg-cream/[0.04] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-md text-[10px] leading-5 text-cream/45">
                This is an automatic check, not an accusation or a guarantee. The seller can raise the score by
                verifying their phone number.
              </p>
              <Link to="/trust" className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-extrabold text-gold hover:text-[#FDBA74]">
                How scoring works <ArrowUpRight size={12} />
              </Link>
            </div>
          </div>

          {/* DESCRIPTION */}
          <section className="card mt-6 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="display text-2xl font-semibold">About this listing</h2>
              <span className="chip chip-forest">{listingData.sourceLabel}</span>
            </div>
            <p className={cn('mt-3 whitespace-pre-line text-[12.5px] leading-6 text-ink/70', !expanded && longDescription && 'line-clamp-[8]')}>
              {description}
            </p>
            {longDescription && (
              <button type="button" onClick={() => setExpanded((v) => !v)} className="mt-2 text-[11px] font-extrabold text-forest underline decoration-line underline-offset-4">
                {expanded ? 'Show less' : 'Read the full description'}
              </button>
            )}
            <div className="mt-5 grid gap-2 sm:grid-cols-3">
              <div className="rounded-2xl bg-paper/80 p-3">
                <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">Marketplace</p>
                <p className="mt-1 text-[12px] font-extrabold">{listingData.sourceLabel}</p>
              </div>
              <div className="rounded-2xl bg-paper/80 p-3">
                <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">First seen</p>
                <p className="mt-1 text-[12px] font-extrabold">{formatDate(listingData.trackedSince || listingData.firstSeen)}</p>
              </div>
              <div className="rounded-2xl bg-paper/80 p-3">
                <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">Last checked</p>
                <p className="mt-1 text-[12px] font-extrabold">{timeAgo(listingData.lastChecked || listingData.lastSeen)}</p>
              </div>
            </div>
          </section>

          {/* PRICE HISTORY */}
          <section className="card mt-6 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="display text-2xl font-semibold">Price &amp; listing history</h2>
              {priceChanged ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-caution-soft px-2.5 py-1.5 text-[10px] font-extrabold text-caution-deep">
                  <TrendingDown size={11} /> Price changed
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-mint-soft px-2.5 py-1.5 text-[10px] font-extrabold text-forest">
                  <Check size={11} /> No change seen
                </span>
              )}
            </div>
            <div className="mt-4 space-y-0">
              {(listingData.priceHistory || []).map((event, index) => (
                <div key={`${event.date}-${index}`} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span className={cn('mt-1 h-2.5 w-2.5 rounded-full ring-4', index === 0 ? 'bg-forest ring-mint-soft' : 'bg-gold ring-gold-soft')} />
                    {index < (listingData.priceHistory?.length || 0) - 1 && <span className="my-1 h-10 w-px bg-line" />}
                  </div>
                  <div className="pb-4">
                    <p className="text-[12px] font-extrabold">{formatPKR(event.price, { purpose: listingData.purpose })}</p>
                    <p className="text-[10.5px] font-semibold text-muted">
                      {event.label} · {formatDate(event.date)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-1 rounded-xl bg-paper/80 px-3 py-2 text-[10px] leading-4 text-muted">
              We record the price every time the source is checked. A change creates an alert for everyone who saved
              this listing.
            </p>
          </section>

          {/* LOCATION */}
          {listingData.lat && listingData.lng && (
            <section className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="display text-2xl font-semibold">Location</h2>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${listingData.lat}&mlon=${listingData.lng}#map=15/${listingData.lat}/${listingData.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[10.5px] font-extrabold text-forest"
                >
                  Open map <ArrowUpRight size={12} />
                </a>
              </div>
              <MapView listings={[listingData]} className="h-64" />
            </section>
          )}

          {/* SIMILAR */}
          {similar.length > 0 && (
            <section className="mt-8">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <span className="eyebrow">Keep comparing</span>
                  <h2 className="display mt-1 text-2xl font-semibold sm:text-3xl">Similar listings</h2>
                </div>
                <Link to="/search" className="text-[10.5px] font-extrabold text-forest">See all</Link>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {similar.slice(0, 4).map((item) => (
                  <ListingCard key={item.uid} listing={item} />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* SIDEBAR */}
        <aside className="space-y-4 lg:sticky lg:top-[88px] lg:self-start">
          <div className="card p-5">
            <div className="flex items-start gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-forest text-[14px] font-black text-cream ring-2 ring-gold/40">
                {initials(seller.name)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="truncate text-sm font-extrabold">{seller.name}</p>
                  {seller.marketplaceVerified && <ShieldCheck size={14} className="shrink-0 text-safe" />}
                </div>
                <p className="mt-0.5 text-[10.5px] font-semibold capitalize text-muted">
                  {seller.sellerType} · {seller.agencyName || seller.source}
                </p>
                {seller.rating ? (
                  <p className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-bold text-gold-deep">
                    <Star size={11} fill="currentColor" /> {seller.rating.toFixed(1)} · {seller.reviewCount} reviews
                  </p>
                ) : (
                  <p className="mt-1 text-[10px] font-semibold text-muted/70">No public reviews matched</p>
                )}
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-line bg-paper/70 p-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Seller trust</p>
                <p className="text-[11px] font-black text-forest">
                  {seller.trustScore !== null ? `${Math.round(seller.trustScore)}/100` : 'Not matched'}
                </p>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-safe transition-all duration-700"
                  style={{ width: `${seller.trustScore !== null ? seller.trustScore : 20}%` }}
                />
              </div>
              <p className="mt-1.5 text-[9.5px] leading-4 text-muted">
                Built from profile completeness, reviews, tenure and active inventory.
              </p>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-paper/70 p-2.5 text-center">
                <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-muted">Active ads</p>
                <p className="mt-0.5 text-sm font-extrabold">{seller.activeAds ? formatNumber(seller.activeAds) : '—'}</p>
              </div>
              <div className="rounded-xl bg-paper/70 p-2.5 text-center">
                <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-muted">Member since</p>
                <p className="mt-0.5 text-sm font-extrabold">{seller.memberSince ? new Date(seller.memberSince).getFullYear() : '—'}</p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {(uniquePhones || []).slice(0, 3).map((phone, index) => (
                <div key={`${phone.kind}-${index}`} className="flex items-center justify-between rounded-xl border border-line bg-surface px-3 py-2.5">
                  <span className="inline-flex items-center gap-2 text-[11px] font-bold capitalize text-ink/70">
                    <Phone size={13} className="text-forest/50" /> {phone.kind}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-ink">
                    <Lock size={11} className="text-muted/60" /> {phone.masked}
                  </span>
                </div>
              ))}
              {(!uniquePhones || uniquePhones.length === 0) && (
                <div className="rounded-xl border border-line bg-surface px-3 py-2.5 text-[10.5px] font-semibold text-muted">
                  Contact details are only visible on the original marketplace.
                </div>
              )}
            </div>

            <a href={listingData.url} target="_blank" rel="noopener noreferrer" className="btn-primary mt-4 w-full">
              Contact on {listingData.sourceLabel} <ArrowUpRight size={14} />
            </a>
            <p className="mt-2 text-center text-[9px] leading-4 text-muted/70">
              Trufynd never asks for bank details or advance payments.
            </p>
          </div>

          <div className="rounded-[1.6rem] border border-line bg-cream p-5">
            <p className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest">
              <ShieldAlert size={14} /> Before you pay
            </p>
            <ul className="mt-3 space-y-2.5">
              {[
                'Visit the property or inspect the car in person.',
                'Never send a token or advance before seeing it.',
                'Match the seller name and phone on the source site.',
                'Meet in a public place and use a written agreement.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-[10.5px] font-semibold leading-4 text-ink/65">
                  <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-safe-soft text-safe">
                    <Check size={9} strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[1.6rem] border border-line bg-cream p-4">
            <div className="flex items-center justify-between">
              <SourceBadge source={listingData.source} />
              <a href={listingData.url} target="_blank" rel="noopener noreferrer" className="text-[10px] font-extrabold text-forest">
                Open source
              </a>
            </div>
            <div className="mt-3 space-y-1.5 text-[10px] font-semibold text-muted">
              <p className="flex justify-between gap-2"><span>Source ad ID</span><span className="font-bold text-ink/70">{listingData.sourceAdId || '—'}</span></p>
              <p className="flex justify-between gap-2"><span>First seen</span><span className="font-bold text-ink/70">{formatDate(listingData.trackedSince)}</span></p>
              <p className="flex justify-between gap-2"><span>Last checked</span><span className="font-bold text-ink/70">{timeAgo(listingData.lastChecked)}</span></p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
