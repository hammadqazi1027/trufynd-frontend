/**
 * FILE: web/src/components/MapView.tsx
 * WHAT: Leaflet map showing listings as price pins with popup previews.
 */
import { useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import type { Listing } from '../lib/types';
import { formatPriceShort } from '../lib/format';
import { safeImageUrl } from '../lib/url';
import { fallbackPhoto } from '../lib/images';

function FitBounds({ listings }: { listings: Listing[] }) {
  const map = useMap();
  useEffect(() => {
    const points = listings
      .filter((l) => Number.isFinite(l.lat) && Number.isFinite(l.lng))
      .map((l) => [Number(l.lat), Number(l.lng)] as [number, number]);
    if (!points.length) return;
    if (points.length === 1) {
      map.setView(points[0], 12);
      return;
    }
    map.fitBounds(L.latLngBounds(points), { padding: [30, 30], maxZoom: 13 });
  }, [listings, map]);
  return null;
}

const SAFE_BANDS = new Set(['safe', 'caution', 'high']);

function priceIcon(listing: Listing) {
  // Build the pin as a DOM node and set text through textContent. Leaflet's
  // `html` option bypasses React escaping, so never interpolate API strings.
  const band = SAFE_BANDS.has(listing.band) ? listing.band : 'high';
  const pin = document.createElement('span');
  pin.className = `tf-price-pin is-${band}`;
  pin.textContent = formatPriceShort(listing.price);
  return L.divIcon({
    className: 'tf-price-marker',
    html: pin,
    iconSize: [80, 28],
    iconAnchor: [40, 28],
    popupAnchor: [0, -26],
  });
}

export function MapView({ listings, className = '' }: { listings: Listing[]; className?: string }) {
  const valid = listings.filter((l) => Number.isFinite(l.lat) && Number.isFinite(l.lng));
  if (!valid.length) {
    return (
      <div className={`grid place-items-center rounded-[1.5rem] border border-line bg-mint-soft p-8 text-center ${className}`}>
        <p className="max-w-xs text-sm font-bold text-forest/70">
          This set of listings does not include map coordinates. Switch back to the list to keep browsing.
        </p>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden rounded-[1.5rem] border border-line shadow-soft ${className}`}>
      <MapContainer
        center={[33.6844, 73.0479]}
        zoom={11}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
        attributionControl
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds listings={valid} />
        {valid.map((listing) => (
          <Marker key={listing.uid} position={[Number(listing.lat), Number(listing.lng)]} icon={priceIcon(listing)}>
            <Popup>
              <div className="w-56">
                <img src={safeImageUrl(listing.cover) || fallbackPhoto(listing.group)} alt="" className="h-24 w-full rounded-lg object-cover" />
                <p className="mt-2 text-[13px] font-extrabold leading-tight text-ink">{listing.title}</p>
                <p className="mt-1 text-[12px] font-bold text-forest">{formatPriceShort(listing.price)}</p>
                <Link to={`/listing/${listing.uid}`} className="mt-2 inline-block text-[11px] font-extrabold text-gold-deep underline">
                  Open trust report →
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
