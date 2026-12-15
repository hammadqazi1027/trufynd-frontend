/**
 * FILE: web/src/pages/Listing.tsx
 * WHAT: Listing detail page: gallery, trust report, save/alert/report actions and owner ad controls.
 */
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowUpRight,
  BadgeCheck,
  Bath,
  BedDouble,
  Building2,
  CalendarDays,
  CameraOff,
  CarFront,
  ChevronLeft,
  ChevronRight,
  CirclePause,
  CirclePlay,
  Clock,
  ExternalLink,
  Flag,
  Fuel,
  Gauge,
  Lock,
  MapPin,
  Maximize,
  Pencil,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
  TrendingDown,
  X,
  Zap,
} from 'lucide-react';
import type { Listing } from '../lib/types';
import { api, ApiError } from '../lib/api';
import { useToast } from '../context/ToastContext';
import { AlertButton } from '../components/AlertButton';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { BandBadge } from '../components/BandBadge';
import { SourceBadge } from '../components/SourceBadge';
import { SaveButton } from '../components/SaveButton';
import { ReportButton } from '../components/ReportModal';
import { FactorRow } from '../components/FactorRow';
import { ListingCard } from '../components/ListingCard';
import { DetailSkeleton } from '../components/Skeletons';
import { EmptyState } from '../components/EmptyState';
import { MapView } from '../components/MapView';
import { TrustBar } from '../components/TrustBar';
import {
  bandMeta,
  cleanLocation,
  cn,
  formatDate,
  formatNumber,
  formatPKR,
  initials,
  timeAgo,
} from '../lib/format';
import { safeImageUrl, safeMarketplaceUrl } from '../lib/url';
import { fallbackPhoto } from '../lib/images';

function Gallery({ images: inputImages, title, group }: { images: string[]; title: string; group?: string }) {
  const images = Array.isArray(inputImages) ? inputImages.filter((src): src is string => typeof src === 'string') : [];
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const shown = images.slice(0, 3);
  const fallback = fallbackPhoto(group);
  const img = (src: string, i: number) => (failed[i] ? fallback : safeImageUrl(src) || fallback);
  const show = (i: number) => {
    if (!images.length) return;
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

  if (!images.length) {
    return (
      <div className="flex aspect-[16/9] max-h-[520px] flex-col items-center justify-center gap-2 border border-line bg-paper text-center">
        <CameraOff size={28} className="text-muted/70" />
        <p className="text-[12px] font-semibold text-muted">No photos on the source listing</p>
      </div>
    );
  }

  return (
    <>
      {images.length < 3 ? (
        <div className="relative overflow-hidden border border-line bg-mint-soft">
          <button type="button" onClick={() => show(0)} className="group block w-full">
            <img
              src={img(shown[0], 0)}
              onError={() => setFailed((prev) => ({ ...prev, 0: true }))}
              alt={title}
              className="aspect-[16/9] max-h-[520px] w-full object-cover transition duration-500 group-hover:scale-[1.02]"
            />
          </button>
          <span className="absolute bottom-3 left-3 bg-forest-deep/70 px-2.5 py-1.5 text-[11px] font-bold text-white backdrop-blur">
            {images.length} photo{images.length === 1 ? '' : 's'}
          </span>
        </div>
      ) : (
        <>
          <div className="hidden h-[420px] grid-cols-[1.55fr_1fr] grid-rows-2 gap-2 lg:grid xl:h-[460px]">
            <button
              type="button"
              onClick={() => show(0)}
              className="group relative row-span-2 overflow-hidden bg-mint-soft"
            >
              <img
                src={img(shown[0], 0)}
                onError={() => setFailed((prev) => ({ ...prev, 0: true }))}
                alt={title}
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
              />
              <span className="absolute bottom-3 left-3 bg-forest-deep/70 px-2.5 py-1.5 text-[11px] font-bold text-white backdrop-blur">
                {images.length} photos
              </span>
            </button>
            {shown.slice(1, 3).map((image, i) => (
              <button
                key={`${image}-${i}`}
                type="button"
                onClick={() => show(i + 1)}
                className="group relative overflow-hidden bg-mint-soft"
              >
                <img
                  src={img(image, i + 1)}
                  onError={() => setFailed((prev) => ({ ...prev, [i + 1]: true }))}
                  alt={`${title} photo ${i + 2}`}
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                {i === 1 && images.length > 3 && (
                  <span className="absolute inset-0 grid place-items-center bg-forest-deep/45 text-[12px] font-bold text-white">
                    +{images.length - 3} more photos
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="relative overflow-hidden border border-line bg-mint-soft lg:hidden">
            <button type="button" onClick={() => show(0)} className="block w-full">
              <img
                src={img(shown[0], 0)}
                onError={() => setFailed((prev) => ({ ...prev, 0: true }))}
                alt={title}
                className="aspect-[4/3] w-full object-cover"
              />
            </button>
            <span className="absolute bottom-3 left-3 bg-forest-deep/70 px-2.5 py-1.5 text-[11px] font-bold text-white backdrop-blur">
              1 / {images.length}
            </span>
          </div>
        </>
      )}

      {open && (
        <div className="fixed inset-0 z-[95] flex flex-col bg-forest-deep/95 p-4 backdrop-blur">
          <div className="flex items-center justify-between text-white">
            <span className="text-[12px] font-bold">
              {index + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid h-10 w-10 place-items-center border border-white/15 bg-white/10 text-white hover:bg-white/20"
              aria-label="Close gallery"
            >
              <X size={18} />
            </button>
          </div>
          <div className="relative flex flex-1 items-center justify-center">
            <button
              type="button"
              onClick={() => setIndex((i) => (i - 1 + images.length) % images.length)}
              className="absolute left-0 z-10 grid h-11 w-11 place-items-center border border-white/15 bg-white/10 text-white hover:bg-white/20"
              aria-label="Previous photo"
            >
              <ChevronLeft size={20} />
            </button>
            <img
              src={img(images[index], index)}
              alt={`${title} ${index + 1}`}
              className="max-h-[82vh] max-w-full object-contain"
            />
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % images.length)}
              className="absolute right-0 z-10 grid h-11 w-11 place-items-center border border-white/15 bg-white/10 text-white hover:bg-white/20"
              aria-label="Next photo"
            >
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
  const { toast } = useToast();
  const navigate = useNavigate();
  const [listing, setListing] = useState<Listing | null>(null);
  const [similar, setSimilar] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [busyAction, setBusyAction] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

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

  const ownerAction = async (action: 'activate' | 'pause' | 'sold') => {
    setBusyAction(action);
    try {
      await api.post(`/user-ads/${uid}/${action}`);
      toast(action === 'activate' ? 'Ad is now live.' : action === 'pause' ? 'Ad paused.' : 'Ad marked as sold.', 'success');
      await load();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not update this ad.', 'error');
      if (err instanceof ApiError && err.status === 403) {
        window.setTimeout(() => window.location.assign('/verification'), 900);
      }
    } finally {
      setBusyAction('');
    }
  };

  const deleteAd = async () => {
    setBusyAction('delete');
    try {
      await api.del(`/user-ads/${uid}`);
      toast('Ad deleted.', 'success');
      navigate('/my-ads', { replace: true });
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not delete this ad.', 'error');
      setBusyAction('');
    }
  };

  if (loading) return <DetailSkeleton />;

  if (error || !listing) {
    return (
      <div className="mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8">
        <EmptyState
          icon="search"
          title="We could not find this listing"
          description={error || 'It may have been removed from the source marketplace. Try another result.'}
          action={<Link to="/search" className="btn-primary">Back to search</Link>}
        />
      </div>
    );
  }

  const listingData = listing;
  const sourceUrl = safeMarketplaceUrl(listingData.url);
  const isTrufyndAd = Boolean(listingData.isTrufyndAd) || listingData.origin === 'trufynd' || listingData.source === 'trufynd';
  const isOwner = Boolean(listingData.isOwner);
  const adStatus = listingData.adStatus || 'active';
  const statusLabel: Record<string, string> = { draft: 'Draft', active: 'Live', paused: 'Paused', sold: 'Sold' };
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
  const factors = Array.isArray(listingData.factors) ? listingData.factors : [];
  const totalPoints = factors.reduce((sum, factor) => sum + factor.points, 0);
  const band = bandMeta(listingData.band);
  const history = listingData.priceHistory || [];
  const priceChanged = new Set(history.map((event) => event.price)).size > 1;
  const location = cleanLocation(listingData.location, listingData.city || 'Pakistan');
  const imageNote =
    listingData.imageNote ||
    (listingData.representativeImages ? 'Some photos are representative of the listing layout.' : null);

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
  const uniquePhones = (seller.phones || []).filter(
    (phone, index, all) => all.findIndex((item) => item.masked === phone.masked) === index,
  );
  const perSqft =
    listingData.areaLabel && listingData.group !== 'cars'
      ? `${formatPKR(Math.round(listingData.price / (listingData.area || 1) / 10.7639))} per sqft`
      : `Ad ID ${listingData.sourceAdId || '—'}`;

  return (
    <div className="mx-auto w-full max-w-[1320px] px-5 py-5 sm:px-8 sm:py-6">
      <nav className="flex items-center gap-1.5 text-[11px] font-bold text-muted" aria-label="Breadcrumb">
        <Link to="/" className="transition hover:text-forest">Home</Link>
        <span>/</span>
        <Link to="/search" className="transition hover:text-forest">Search</Link>
        <span>/</span>
        <span className="max-w-[220px] truncate text-ink/60">{listingData.title}</span>
      </nav>

      <div className="mt-4">
        <Gallery images={listingData.images} title={listingData.title} group={listingData.group} />
        {imageNote && <p className="mt-2 text-[11px] leading-5 text-muted">{imageNote}</p>}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <SourceBadge source={listingData.source} label={isTrufyndAd ? 'Trufynd ad' : undefined} />
        {listingData.isVerified && (
          <span className="inline-flex items-center gap-1.5 border border-safe/20 bg-safe-soft px-2.5 py-1.5 text-[11px] font-bold text-safe-deep">
            {isTrufyndAd ? <BadgeCheck size={12} /> : <ShieldCheck size={12} />}
            {isTrufyndAd ? 'Verified advertiser' : 'Source verified'}
          </span>
        )}
        {isTrufyndAd && (
          <span className="inline-flex items-center border border-line bg-paper px-2.5 py-1.5 text-[11px] font-bold text-muted">
            Hosted on Trufynd
          </span>
        )}
        {isOwner && (
          <span className="inline-flex items-center border border-gold/30 bg-gold-soft px-2.5 py-1.5 text-[11px] font-bold text-gold-deep">
            Your ad · {statusLabel[adStatus] || adStatus}
          </span>
        )}
        <BandBadge band={listingData.band} score={listingData.score} size="sm" />
        {listingData.openReports ? (
          <span className="inline-flex items-center gap-1.5 border border-risk/20 bg-risk-soft px-2.5 py-1.5 text-[11px] font-bold text-risk-deep">
            <Flag size={12} /> {listingData.openReports} open report{listingData.openReports === 1 ? '' : 's'}
          </span>
        ) : null}
      </div>

      <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
            {listingData.purpose === 'for-rent' ? 'For rent' : 'For sale'} · {listingData.categoryName}
          </p>
          <h1 className="display mt-2 text-[28px] font-semibold leading-[1.35] tracking-[-0.03em] sm:text-[38px]">
            {listingData.title}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-semibold text-muted">
            <MapPin size={14} className="text-forest/60" />
            {location}
            <span className="text-line">·</span>
            <Clock size={12} /> checked {timeAgo(listingData.lastChecked || listingData.lastSeen)}
          </p>
        </div>
        <div className="shrink-0 lg:text-right">
          <p className="display text-[30px] font-semibold leading-none tracking-[-0.03em] text-forest sm:text-[38px]">
            {formatPKR(listingData.price, { purpose: listingData.purpose })}
          </p>
          <p className="mt-1.5 text-[11px] font-semibold text-muted">{perSqft}</p>
        </div>
      </div>

      {isOwner ? (
        <div className="mt-5 flex flex-wrap items-center gap-2 border border-line bg-cream p-3">
          <span className="text-[11.5px] font-bold text-ink/70">
            Owner controls
            {adStatus !== 'active' && <span className="ml-1 font-semibold text-caution-deep">· only visible to you</span>}
          </span>
          {(adStatus === 'draft' || adStatus === 'paused') && (
            <button type="button" onClick={() => ownerAction('activate')} disabled={busyAction !== ''} className="btn-primary btn-sm">
              <CirclePlay size={14} /> Activate ad
            </button>
          )}
          {adStatus === 'active' && (
            <>
              <button type="button" onClick={() => ownerAction('pause')} disabled={busyAction !== ''} className="btn-outline btn-sm">
                <CirclePause size={14} /> Pause
              </button>
              <button type="button" onClick={() => ownerAction('sold')} disabled={busyAction !== ''} className="btn-outline btn-sm">
                Mark sold
              </button>
            </>
          )}
          {adStatus !== 'sold' && (
            <Link to={`/my-ads/${listingData.uid}/edit`} className="btn-outline btn-sm">
              <Pencil size={14} /> Edit ad
            </Link>
          )}
          <button type="button" onClick={() => setConfirmDelete(true)} disabled={busyAction !== ''} className="btn-ghost btn-sm text-risk-deep">
            <Trash2 size={14} /> Delete
          </button>
        </div>
      ) : (
        <div className="mt-5 flex flex-wrap gap-2">
          <SaveButton
            uid={listingData.uid}
            saved={listingData.saved}
            alertEnabled={listingData.alertEnabled}
            variant="button"
            onChange={(saved) =>
              setListing((prev) => (prev ? { ...prev, saved, alertEnabled: saved ? true : false } : prev))
            }
          />
          <AlertButton
            uid={listingData.uid}
            saved={listingData.saved}
            alertEnabled={listingData.alertEnabled}
            onChange={({ saved, alertEnabled }) =>
              setListing((prev) => (prev ? { ...prev, saved, alertEnabled } : prev))
            }
          />
          <ReportButton
            uid={listingData.uid}
            onScoreChange={() => {
              load();
              window.dispatchEvent(new Event('tf:alerts-changed'));
            }}
          />
          {isTrufyndAd ? (
            <span className="btn-outline pointer-events-none opacity-70">Trufynd-hosted ad</span>
          ) : (
            <a
              href={sourceUrl || undefined}
              target="_blank"
              rel="noopener noreferrer"
              aria-disabled={!sourceUrl}
              className="btn-primary"
            >
              View original ad <ExternalLink size={14} />
            </a>
          )}
        </div>
      )}

      <div
        className={cn(
          'mt-6 grid grid-cols-2 gap-px border border-line bg-line',
          specs.length >= 5 ? 'sm:grid-cols-5' : 'sm:grid-cols-4',
        )}
      >
        {specs.map((spec) => {
          const Icon = spec.icon;
          return (
            <div key={spec.label} className="bg-cream p-3.5">
              <Icon size={15} className="text-forest/60" />
              <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">{spec.label}</p>
              <p className="mt-0.5 truncate text-[14px] font-semibold">{spec.value}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0 space-y-6">
          <section className="border border-line bg-cream p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Trufynd trust report</p>
                <div className="mt-2 flex items-end gap-2">
                  <p className={cn('display text-[46px] font-semibold leading-none tracking-[-0.04em]', band.text)}>
                    {listingData.score}
                  </p>
                  <p className="pb-1 text-[12px] font-semibold text-muted">/ 100</p>
                  <p className={cn('pb-1 text-[14px] font-semibold', band.text)}>{listingData.bandLabel}</p>
                </div>
                <p className="mt-1.5 text-[11px] font-semibold text-muted">
                  {Math.round(totalPoints)} of 100 points · automatic check
                </p>
              </div>
              <div className="border border-line bg-paper px-3.5 py-2.5 text-right">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Open reports</p>
                <p className="display mt-0.5 text-[24px] font-semibold leading-none">{listingData.openReports || 0}</p>
              </div>
            </div>

            <div className="mt-4">
              <TrustBar factors={factors} />
            </div>
            <div className="mt-4">
              {factors.length > 0 ? (
                factors.map((factor) => <FactorRow key={factor.key} factor={factor} />)
              ) : (
                <p className="text-[12px] leading-5 text-muted">No factor breakdown is available for this listing yet.</p>
              )}
            </div>

            <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-lg text-[11px] leading-5 text-muted">
                This is an automatic check, not an accusation or a guarantee. Each check above shows the reason and the
                evidence used. {isTrufyndAd ? 'Verified advertisers earn the full seller score with a verified mobile number and approved CNIC.' : 'The seller can raise the score by verifying their details.'}
              </p>
              <Link
                to="/trust"
                className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-forest hover:underline"
              >
                How scoring works <ArrowUpRight size={12} />
              </Link>
            </div>
          </section>

          <section className="border border-line bg-cream p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="display text-[22px] font-semibold">About this listing</h2>
              <SourceBadge source={listingData.source} size="xs" />
            </div>
            <p
              className={cn(
                'mt-3 whitespace-pre-line text-[12.5px] leading-6 text-ink/70',
                !expanded && longDescription && 'line-clamp-[8]',
              )}
            >
              {description}
            </p>
            {longDescription && (
              <button
                type="button"
                onClick={() => setExpanded((value) => !value)}
                className="mt-2 text-[11px] font-bold text-forest underline decoration-line underline-offset-4"
              >
                {expanded ? 'Show less' : 'Read the full description'}
              </button>
            )}
            <div className="mt-5 grid gap-px border border-line bg-line sm:grid-cols-3">
              {[
                ['Marketplace', listingData.sourceLabel],
                ['First seen', formatDate(listingData.trackedSince || listingData.firstSeen)],
                ['Last checked', timeAgo(listingData.lastChecked || listingData.lastSeen)],
              ].map(([label, value]) => (
                <div key={label} className="bg-cream p-3">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">{label}</p>
                  <p className="mt-1 text-[12px] font-semibold">{value}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="border border-line bg-cream p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="display text-[22px] font-semibold">Price &amp; listing history</h2>
              {history.length > 0 && (
                priceChanged ? (
                  <span className="inline-flex items-center gap-1.5 border border-caution/20 bg-caution-soft px-2.5 py-1.5 text-[11px] font-bold text-caution-deep">
                    <TrendingDown size={12} /> Price changed
                  </span>
                ) : (
                  <span className="inline-flex items-center border border-safe/20 bg-safe-soft px-2.5 py-1.5 text-[11px] font-bold text-safe-deep">
                    No change seen
                  </span>
                )
              )}
            </div>

            {history.length > 0 ? (
              <div className="mt-4">
                {history.map((event, index) => (
                  <div key={`${event.date}-${index}`} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span className={cn('tf-square mt-1.5 h-2.5 w-2.5 shrink-0', index === 0 ? 'bg-forest' : 'bg-gold')} />
                      {index < history.length - 1 && <span className="my-1 w-px flex-1 bg-line" />}
                    </div>
                    <div className="pb-4">
                      <p className="text-[12px] font-semibold">{formatPKR(event.price, { purpose: listingData.purpose })}</p>
                      <p className="text-[11px] font-semibold text-muted">
                        {event.label} · {formatDate(event.date)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-[12px] text-muted">No price changes recorded yet.</p>
            )}

            <p className="mt-2 border-t border-line pt-3 text-[11px] leading-5 text-muted">
              We record the price every time the source is checked. A change creates an alert for everyone who saved
              this listing.
            </p>
          </section>

          {listingData.lat && listingData.lng && (
            <section>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="display text-[22px] font-semibold">Location</h2>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${Number(listingData.lat)}&mlon=${Number(listingData.lng)}#map=15/${Number(listingData.lat)}/${Number(listingData.lng)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-forest"
                >
                  Open map <ArrowUpRight size={12} />
                </a>
              </div>
              <MapView listings={[listingData]} className="h-64" />
            </section>
          )}

          {similar.length > 0 && (
            <section>
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Keep comparing</p>
                  <h2 className="display mt-1 text-[24px] font-semibold sm:text-[28px]">Similar listings</h2>
                </div>
                <Link to="/search" className="text-[11px] font-bold text-forest">See all</Link>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {similar.slice(0, 4).map((item) => (
                  <ListingCard key={item.uid} listing={item} />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-[84px]">
          <section className="border border-line bg-cream p-5">
            <div className="flex items-start gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center bg-forest text-[14px] font-black text-white">
                {initials(seller.name)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="truncate text-[15px] font-semibold">{seller.name}</p>
                  {seller.marketplaceVerified && (isTrufyndAd ? <BadgeCheck size={14} className="shrink-0 text-safe" /> : <ShieldCheck size={14} className="shrink-0 text-safe" />)}
                </div>
                <p className="mt-0.5 text-[11px] font-semibold capitalize text-muted">
                  {seller.sellerType} · {seller.agencyName || (isTrufyndAd ? 'Trufynd' : seller.source)}
                </p>
                {seller.rating ? (
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-gold-deep">
                    <Star size={11} fill="currentColor" /> {seller.rating.toFixed(1)} · {seller.reviewCount} reviews
                  </p>
                ) : isTrufyndAd ? (
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-safe-deep">
                    <BadgeCheck size={12} /> {seller.verifiedAdvertiser ? 'Verified by mobile + CNIC' : 'Verification incomplete'}
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] font-semibold text-muted">No public reviews matched</p>
                )}
              </div>
            </div>

            <div className="mt-4 border-t border-line pt-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Seller trust</p>
                <p className="text-[12px] font-bold text-forest">
                  {seller.trustScore !== null ? `${Math.round(seller.trustScore)}/100` : 'Not matched'}
                </p>
              </div>
              <div className="tf-square mt-2 h-1.5 overflow-hidden bg-line/60">
                <div
                  className="tf-square h-full bg-safe"
                  style={{ width: `${seller.trustScore !== null ? Math.max(0, Math.min(100, seller.trustScore)) : 20}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] leading-5 text-muted">
                {isTrufyndAd
                  ? 'Trufynd advertiser score: mobile verification and approved CNIC earn the full 15/15 seller points.'
                  : 'Built from profile completeness, reviews, tenure and active inventory.'}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-px border border-line bg-line">
              <div className="bg-cream p-3 text-center">
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">Active ads</p>
                <p className="mt-1 text-[14px] font-semibold">
                  {seller.activeAds ? formatNumber(seller.activeAds) : '—'}
                </p>
              </div>
              <div className="bg-cream p-3 text-center">
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">Member since</p>
                <p className="mt-1 text-[14px] font-semibold">
                  {seller.memberSince ? new Date(seller.memberSince).getFullYear() : '—'}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {uniquePhones.slice(0, 3).map((phone, index) => (
                <div
                  key={`${phone.kind}-${index}`}
                  className="flex items-center justify-between border border-line bg-paper px-3 py-2.5"
                >
                  <span className="inline-flex items-center gap-2 text-[11px] font-bold capitalize text-ink/70">
                    <Phone size={13} className="text-forest/50" /> {phone.kind}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink">
                    <Lock size={11} className="text-muted/60" /> {phone.masked}
                  </span>
                </div>
              ))}
              {uniquePhones.length === 0 && (
                <div className="border border-line bg-paper px-3 py-2.5 text-[11px] font-semibold text-muted">
                  Contact details are only visible on the original marketplace.
                </div>
              )}
            </div>

            {isTrufyndAd ? (
              <div className="btn-outline pointer-events-none mt-4 w-full justify-center opacity-80">
                <BadgeCheck size={14} /> Trufynd-hosted ad
              </div>
            ) : (
              <a
                href={sourceUrl || undefined}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={!sourceUrl}
                className="btn-primary mt-4 w-full"
              >
                Contact on {listingData.sourceLabel} <ArrowUpRight size={14} />
              </a>
            )}
            <p className="mt-2 text-center text-[11px] leading-4 text-muted">
              Trufynd never asks for bank details or advance payments.
            </p>
          </section>

          <section className="border border-line bg-cream p-5">
            <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em] text-forest">
              <ShieldAlert size={14} /> Before you pay
            </p>
            <ul className="mt-3 space-y-2.5">
              {[
                'Visit the property or inspect the car in person.',
                'Never send a token or advance before seeing it.',
                'Match the seller name and phone on the source site.',
                'Meet in a public place and use a written agreement.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-[11.5px] font-semibold leading-4 text-ink/65">
                  <span className="tf-square mt-1.5 h-1.5 w-1.5 shrink-0 bg-gold-deep" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="border border-line bg-cream p-4">
            <div className="flex items-center justify-between gap-3">
              <SourceBadge source={listingData.source} label={isTrufyndAd ? 'Trufynd ad' : undefined} />
              {!isTrufyndAd && (
                <a
                  href={sourceUrl || undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-disabled={!sourceUrl}
                  className="text-[11px] font-bold text-forest"
                >
                  Open source
                </a>
              )}
            </div>
            <div className="mt-3 space-y-1.5 text-[11px] font-semibold text-muted">
              <p className="flex justify-between gap-2">
                <span>Source ad ID</span>
                <span className="font-bold text-ink/70">{listingData.sourceAdId || '—'}</span>
              </p>
              <p className="flex justify-between gap-2">
                <span>First seen</span>
                <span className="font-bold text-ink/70">{formatDate(listingData.trackedSince)}</span>
              </p>
              <p className="flex justify-between gap-2">
                <span>Last checked</span>
                <span className="font-bold text-ink/70">{timeAgo(listingData.lastChecked)}</span>
              </p>
            </div>
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this ad?"
        description="This permanently removes the ad and its trust score from Trufynd."
        confirmLabel="Delete ad"
        busy={busyAction === 'delete'}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={deleteAd}
      />
    </div>
  );
}
