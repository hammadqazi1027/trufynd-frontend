import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BedDouble, Bath, CarFront, MapPin, Maximize, Zap } from 'lucide-react';
import type { Listing } from '../lib/types';
import { BAND_META, cn, formatPKR, timeAgo } from '../lib/format';
import { BandBadge } from './BandBadge';
import { SourceBadge } from './SourceBadge';
import { SaveButton } from './SaveButton';
import { fallbackPhoto } from '../lib/images';

export function ListingCard({ listing, priority = false }: { listing: Listing; priority?: boolean }) {
  const [img, setImg] = useState(listing.cover);
  const band = BAND_META[listing.band];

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
      className="group relative flex flex-col overflow-hidden rounded-[1.6rem] border border-line/80 bg-cream shadow-soft transition duration-300 hover:-translate-y-1 hover:border-forest/15 hover:shadow-lift"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-mint-soft">
        <img
          src={img}
          alt={listing.title}
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setImg(fallbackPhoto(listing.group))}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.045]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/45 via-transparent to-transparent opacity-70" />

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/95 px-2.5 py-1.5 shadow-soft backdrop-blur">
            <span className={cn('h-2 w-2 rounded-full', band.dot)} />
            <span className={cn('text-[11px] font-black', band.text)}>{listing.bandLabel}</span>
            <span className="text-[11px] font-black tabular-nums text-ink/50">{listing.score}</span>
          </span>
          {listing.priceChange && listing.priceChange.amount < 0 && (
            <span className="rounded-full bg-safe px-2 py-1 text-[10px] font-black text-white shadow-soft">
              ↓ {Math.abs(listing.priceChange.percent)}%
            </span>
          )}
        </div>

        <div className="absolute right-3 top-3">
          <SaveButton uid={listing.uid} saved={listing.saved} />
        </div>

        <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
          <SourceBadge source={listing.source} size="xs" />
          {listing.imageCount === 0 && (
            <span className="rounded-full bg-forest-deep/80 px-2 py-1 text-[9px] font-bold text-cream backdrop-blur">
              No photos on source
            </span>
          )}
        </div>

        <span className="absolute bottom-3 right-3 rounded-full bg-forest-deep/70 px-2 py-1 text-[9px] font-bold text-cream backdrop-blur">
          {listing.imageCount || 1} photos
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-2">
          <p className="display text-[22px] font-semibold leading-none tracking-[-0.03em]">
            {formatPKR(listing.price, { purpose: listing.purpose })}
          </p>
          <span className="shrink-0 rounded-full bg-paper px-2 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
            {listing.purpose === 'for-rent' ? 'Rent' : 'Sale'}
          </span>
        </div>

        <h3 className="mt-2.5 line-clamp-2 min-h-[2.6rem] text-[14px] font-extrabold leading-[1.35] tracking-[-0.01em] text-ink group-hover:text-forest">
          {listing.title}
        </h3>

        <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-muted">
          <MapPin size={12} className="shrink-0 text-forest/50" />
          <span className="truncate">{listing.location?.replace(/,?\s*Pakistan$/i, '') || listing.city}</span>
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-bold text-ink/65">
          {specItems.filter(Boolean).map((item, index) => {
            const Icon = item!.icon;
            return (
              <span key={index} className="inline-flex items-center gap-1">
                <Icon size={13} className="text-forest/45" /> {item!.text}
              </span>
            );
          })}
        </div>

        <div className="mt-3.5 flex items-end gap-2 rounded-2xl bg-paper/80 px-3 py-2.5">
          <span className={cn('mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full', band.dot)} />
          <p className="line-clamp-2 flex-1 text-[10.5px] font-semibold leading-4 text-ink/60">{listing.topReason}</p>
          <ArrowUpRight size={14} className="shrink-0 text-forest/50 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest" />
        </div>

        <div className="mt-2.5 flex items-center justify-between text-[9.5px] font-bold text-muted/60">
          <span className="inline-flex items-center gap-1">
            <Zap size={10} className="text-gold" /> Checked {timeAgo(listing.lastSeen)}
          </span>
          <BandBadge band={listing.band} size="xs" />
        </div>
      </div>
    </Link>
  );
}
