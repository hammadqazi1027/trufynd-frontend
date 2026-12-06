import type { Band } from './types';

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function formatPKR(value: number | null | undefined, opts: { compact?: boolean; purpose?: string } = {}): string {
  const n = Number(value) || 0;
  if (!n) return 'Price on request';
  const suffix = opts.purpose === 'for-rent' ? ' /month' : '';
  if (n >= 10_000_000) {
    const v = n / 10_000_000;
    const digits = opts.compact ? (v >= 10 ? 1 : 2) : v >= 100 ? 0 : v >= 10 ? 1 : 2;
    return `PKR ${Number(v.toFixed(digits))} crore${suffix}`;
  }
  if (n >= 100_000) {
    const v = n / 100_000;
    return `PKR ${Number(v.toFixed(opts.compact ? 1 : v >= 10 ? 1 : 2))} lakh${suffix}`;
  }
  return `PKR ${n.toLocaleString('en-PK')}${suffix}`;
}

export function formatPriceShort(value: number | null | undefined): string {
  const n = Number(value) || 0;
  if (!n) return '—';
  if (n >= 10_000_000) return `${Number((n / 10_000_000).toFixed(n >= 100_000_000 ? 0 : 1))} cr`;
  if (n >= 100_000) return `${Number((n / 100_000).toFixed(0))} lac`;
  if (n >= 1_000) return `${Math.round(n / 1000)}k`;
  return String(n);
}

export function formatNumber(value: number | null | undefined): string {
  const n = Number(value) || 0;
  if (n >= 1_000_000) return `${Number((n / 1_000_000).toFixed(1))}M`;
  if (n >= 1_000) return `${Number((n / 1_000).toFixed(1))}k`;
  return n.toLocaleString('en-PK');
}

export const BAND_META: Record<Band, { label: string; text: string; bg: string; border: string; dot: string; hex: string }> = {
  safe: {
    label: 'Safe',
    text: 'text-safe-deep',
    bg: 'bg-safe-soft',
    border: 'border-safe/20',
    dot: 'bg-safe',
    hex: '#16A34A',
  },
  caution: {
    label: 'Caution',
    text: 'text-caution-deep',
    bg: 'bg-caution-soft',
    border: 'border-caution/20',
    dot: 'bg-caution',
    hex: '#D97706',
  },
  high: {
    label: 'High risk',
    text: 'text-risk-deep',
    bg: 'bg-risk-soft',
    border: 'border-risk/20',
    dot: 'bg-risk',
    hex: '#DC2626',
  },
};

export const SOURCE_META: Record<string, { label: string; short: string; color: string; mark: string }> = {
  zameen: { label: 'Zameen', short: 'ZM', color: '#059669', mark: 'Z' },
  pakwheels: { label: 'PakWheels', short: 'PW', color: '#EA580C', mark: 'P' },
  olx: { label: 'OLX', short: 'OLX', color: '#0D9488', mark: 'O' },
};

export function timeAgo(value: string | null | undefined): string {
  if (!value) return 'recently';
  const then = new Date(value).getTime();
  if (!Number.isFinite(then)) return 'recently';
  const diff = Date.now() - then;
  const min = Math.round(diff / 60_000);
  if (min < 2) return 'just now';
  if (min < 60) return `${min} min ago`;
  const hours = Math.round(min / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(value).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function compactLocation(value: string | null | undefined, city?: string | null): string {
  if (!value) return city || 'Pakistan';
  if (city && value.includes(city)) return value;
  return value.replace(/,?\s*Pakistan$/i, '');
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function priceRangeLabel(min?: number, max?: number): string {
  if (min && max) return `${formatPKR(min, { compact: true })} – ${formatPKR(max, { compact: true })}`;
  if (max) return `Under ${formatPKR(max, { compact: true })}`;
  if (min) return `Above ${formatPKR(min, { compact: true })}`;
  return 'Any price';
}
