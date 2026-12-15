/**
 * FILE: web/src/lib/url.ts
 * WHAT: Safe URL helpers for external links, listing images, marketplace links and next paths.
 */
/**
 * URL helpers. Values rendered from API data must pass through these before
 * they reach an href/src, so a compromised or scraped listing cannot inject a
 * `javascript:` URL or point users at an unexpected origin.
 */

export function safeExternalUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const raw = value.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null;
  } catch {
    return null;
  }
}

export function safeImageUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const raw = value.trim();
  if (!raw) return null;
  // Reject backslashes and control characters: browsers treat `/\evil.com`
  // like `//evil.com`, which would turn a local path into an external request.
  if (/[\\\u0000-\u001f\u007f]/.test(raw)) return null;
  if (raw.startsWith('/') && !raw.startsWith('//')) return raw;
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' ? url.toString() : null;
  } catch {
    return null;
  }
}

const MARKETPLACE_DOMAINS = ['zameen.com', 'pakwheels.com', 'olx.com.pk'];

function isMarketplaceHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return MARKETPLACE_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

/**
 * Listing links must point at one of the supported marketplaces over HTTPS.
 * Prevents a compromised backend/scrape from turning "View original ad" into a
 * `javascript:` payload or a phishing redirect.
 */
export function safeMarketplaceUrl(value: unknown): string | null {
  const safe = safeExternalUrl(value);
  if (!safe) return null;
  try {
    const url = new URL(safe);
    if (url.protocol !== 'https:' || !isMarketplaceHost(url.hostname)) return null;
    return url.toString();
  } catch {
    return null;
  }
}

/**
 * Only allow in-app, same-origin return paths. Blocks `https://evil`,
 * protocol-relative `//evil`, and backslash tricks before they reach the router.
 */
export function safeNextPath(value: unknown, fallback = '/watchlist'): string {
  if (typeof value !== 'string') return fallback;
  const next = value.trim();
  if (!next.startsWith('/') || next.startsWith('//') || next.includes('\\')) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(next)) return fallback;
  return next;
}
