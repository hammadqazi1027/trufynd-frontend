/**
 * FILE: web/src/components/ListingCard.tsx
 * WHAT: Grid card and horizontal row card for a listing, with save/report/trust report links.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, Bath, CameraOff, CarFront, MapPin, Maximize, Zap } from 'lucide-react';
import type { Listing } from '../lib/types';
import { bandMeta, cleanLocation, cn, formatPKR, timeAgo } from '../lib/format';
import { safeImageUrl } from '../lib/url';
import { SourceBadge } from './SourceBadge';
import { SaveButton } from './SaveButton';
import { ReportButton } from './ReportModal';
import { TrustBar, getTrustLine } from './TrustBar';
import { fallbackPhoto, representativePhoto } from '../lib/images';

function getImage(listing: Listing, photoIndex?: number) {
  return listing.representativeImages
    ? representativePhoto(listing.group, listing.uid, photoIndex)
    : listing.cover;
}

export function ListingCard({
  listing,
  priority = false,
  photoIndex,
  className,
}: {
  listing: Listing;
  priority?: boolean;
  photoIndex?: number;
  className?: string;
}) {
  const [img, setImg] = useState(() => getImage(listing, photoIndex));
  const band = bandMeta(listing.band);
  const hasPhoto = listing.imageCount > 0;
  const factors = Array.isArray(listing.factors) ? listing.factors : [];
  const trustLine = getTrustLine(factors, listing.topReason);

  const specItems = listing.group === 'cars'
    ? [
        listing.car?.year ? { icon: CarFront, text: String(listing.car.year) } : null,
        listing.car?.mileageKm ? { icon: Zap, text: `${Math.round(Number(listing.car.mileageKm) / 1000)}k km` } : null,
        listing.car?.engineCc ? { icon: Maximize, text: `${listing.car.engineCc} cc` } : null,
      ]
    : [
        listing.rooms ? { icon: BedDouble, text: `${listing.rooms} bed` } : null,
        listing.baths ? { icon: Bath, text: `${listing.baths} bath` } : null,
        listing.areaLabel ? { icon: Maximize, text: listing.areaLabel } : null,
      ];

  return (
    <Link
      to={`/listing/${listing.uid}`}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-[1.25rem] border border-line/70 bg-cream shadow-soft transition duration-300 hover:border-forest/25',
        className,
      )}
    >
      <div className={cn('relative aspect-[4/3] overflow-hidden', hasPhoto ? 'bg-mint-soft' : 'bg-paper')}>
        {hasPhoto ? (
          <>
            <img
              src={safeImageUrl(img) || fallbackPhoto(listing.group)}
              alt={listing.title}
              loading={priority ? 'eager' : 'lazy'}
              onError={() => setImg(fallbackPhoto(listing.group))}
              className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/45 via-transparent to-transparent opacity-70" />
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
            <CameraOff size={26} className="text-muted/70" />
            <p className="text-[11px] font-semibold text-muted">No photos on the source listing</p>
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-2 rounded-[7px] bg-cream/95 px-2.5 py-1.5 shadow-soft backdrop-blur">
            <span className={cn('text-[11px] font-semibold uppercase tracking-[0.08em]', band.text)}>
              {listing.bandLabel}
            </span>
            <span className="text-[12px] font-semibold tabular-nums text-ink/80">{listing.score}</span>
          </span>
          {listing.priceChange && listing.priceChange.amount < 0 && (
            <span className="rounded-[7px] bg-safe px-2 py-1 text-[11px] font-semibold text-white shadow-soft">
              ↓ {Math.abs(listing.priceChange.percent)}%
            </span>
          )}
        </div>

        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          {!listing.isOwner && <ReportButton uid={listing.uid} variant="icon" />}
          <SaveButton uid={listing.uid} saved={listing.saved} alertEnabled={listing.alertEnabled} />
        </div>

        <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
          <SourceBadge source={listing.source} size="xs" />
        </div>

        {hasPhoto && (
          <span className="absolute bottom-3 right-3 rounded-[7px] bg-forest-deep/70 px-2 py-1 text-[11px] font-bold text-white backdrop-blur">
            {listing.imageCount} photos
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-2">
          <p className="display-serif text-[27px] font-semibold leading-none">
            {formatPKR(listing.price, { purpose: listing.purpose })}
          </p>
          <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            {listing.purpose === 'for-rent' ? 'Rent' : 'Sale'}
          </span>
        </div>

        <h3 className="mt-2.5 line-clamp-2 min-h-[2.6rem] text-[14px] font-semibold leading-[1.35] tracking-[-0.01em] text-ink group-hover:text-forest">
          {listing.title}
        </h3>

        <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-muted">
          <MapPin size={12} className="shrink-0 text-forest/50" />
          <span className="truncate">{cleanLocation(listing.location, listing.city || 'Pakistan')}</span>
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-bold text-ink/65">
          {specItems.filter(Boolean).map((item, index) => {
            const Icon = item!.icon;
            return (
              <span key={index} className="inline-flex items-center gap-1">
                <Icon size={13} className="text-forest/45" /> {item!.text}
              </span>
            );
          })}
        </div>

        <div className="mt-auto pt-3.5">
          <div className="border-t border-line/70 pt-3">
            <TrustBar factors={factors} />
            <p className={cn('line-clamp-2 text-[11px] font-semibold leading-4 text-ink/70', factors.length > 0 && 'mt-2')}>
              {trustLine}
            </p>
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] font-bold text-muted">
            <span className="inline-flex items-center gap-1">
              <Zap size={10} className="text-gold" /> Checked {timeAgo(listing.lastSeen)}
            </span>
            <span className="text-forest group-hover:underline">View trust report →</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function ListingRow({ listing }: { listing: Listing }) {
  const [img, setImg] = useState(() => getImage(listing));
  const band = bandMeta(listing.band);
  const hasPhoto = listing.imageCount > 0;
  const factors = Array.isArray(listing.factors) ? listing.factors : [];
  const trustLine = getTrustLine(factors, listing.topReason);

  return (
    <Link
      to={`/listing/${listing.uid}`}
      className="group flex overflow-hidden rounded-[1.25rem] border border-line/70 bg-cream shadow-soft transition hover:border-forest/25"
    >
      <div className={cn('relative w-36 shrink-0 overflow-hidden sm:w-44', hasPhoto ? 'bg-mint-soft' : 'bg-paper')}>
        {hasPhoto ? (
          <>
            <img
              src={safeImageUrl(img) || fallbackPhoto(listing.group)}
              alt={listing.title}
              loading="lazy"
              onError={() => setImg(fallbackPhoto(listing.group))}
              className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/40 via-transparent to-transparent opacity-70" />
          </>
        ) : (
          <div className="flex h-full min-h-[132px] flex-col items-center justify-center gap-1.5 px-3 text-center">
            <CameraOff size={22} className="text-muted/70" />
            <p className="text-[11px] font-semibold leading-4 text-muted">No photos</p>
          </div>
        )}
        <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-[7px] bg-cream/95 px-2 py-1 shadow-soft backdrop-blur">
          <span className={cn('text-[11px] font-semibold uppercase tracking-[0.06em]', band.text)}>{listing.bandLabel}</span>
          <span className="text-[11px] font-semibold tabular-nums text-ink/80">{listing.score}</span>
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <p className="display-serif text-[22px] font-semibold leading-none">
            {formatPKR(listing.price, { purpose: listing.purpose })}
          </p>
          <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
            {listing.purpose === 'for-rent' ? 'Rent' : 'Sale'}
          </span>
        </div>

        <h3 className="mt-1.5 line-clamp-2 text-[13px] font-semibold leading-[1.35] text-ink group-hover:text-forest">
          {listing.title}
        </h3>

        <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-muted">
          <MapPin size={12} className="shrink-0 text-forest/50" />
          <span className="truncate">{cleanLocation(listing.location, listing.city || 'Pakistan')}</span>
        </p>

        <div className="mt-2.5 border-t border-line/70 pt-2.5">
          <TrustBar factors={factors} />
          <p className={cn('line-clamp-2 text-[11px] font-semibold leading-4 text-ink/70', factors.length > 0 && 'mt-1.5')}>
            {trustLine}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2.5 text-[11px] font-bold text-muted">
          <span className="inline-flex items-center gap-1">
            <Zap size={10} className="text-gold" /> Checked {timeAgo(listing.lastSeen)}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="text-forest group-hover:underline">View trust report →</span>
            <SourceBadge source={listing.source} size="xs" />
          </span>
        </div>
      </div>
    </Link>
  );
}
