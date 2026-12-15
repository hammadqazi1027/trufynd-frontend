/**
 * FILE: web/src/lib/images.ts
 * WHAT: Fallback/representative image helpers for missing listing photos.
 */
export function fallbackPhoto(group?: string): string {
  switch (group) {
    case 'houses':
      return '/img/house-4.jpg';
    case 'flats':
      return '/img/flat-2.jpg';
    case 'plots':
      return '/img/plot-1.jpg';
    case 'commercial':
      return '/img/commercial-1.jpg';
    case 'cars':
      return '/img/car-1.jpg';
    default:
      return '/img/house-2.jpg';
  }
}

export function fallbackGallery(group?: string): string[] {
  switch (group) {
    case 'houses':
      return ['/img/house-1.jpg', '/img/interior-1.jpg', '/img/house-3.jpg', '/img/interior-3.jpg'];
    case 'flats':
      return ['/img/flat-1.jpg', '/img/interior-4.jpg', '/img/flat-3.jpg', '/img/interior-5.jpg'];
    case 'plots':
      return ['/img/plot-5.jpg', '/img/plot-1.jpg'];
    case 'commercial':
      return ['/img/commercial-1.jpg', '/img/commercial-2.jpg', '/img/commercial-3.jpg'];
    case 'cars':
      return ['/img/car-1.jpg', '/img/car-2.jpg', '/img/car-4.jpg'];
    default:
      return ['/img/house-2.jpg', '/img/interior-2.jpg'];
  }
}

/** Pick a stable, group-appropriate representative image for a listing. */
export function representativePhoto(group: string | undefined, seed: string, photoIndex?: number): string {
  const gallery = fallbackGallery(group);
  if (!gallery.length) return fallbackPhoto(group);
  if (typeof photoIndex === 'number') {
    return gallery[Math.abs(photoIndex) % gallery.length];
  }
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  return gallery[hash % gallery.length];
}
