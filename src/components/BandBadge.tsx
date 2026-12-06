import { ShieldAlert, ShieldCheck, TriangleAlert } from 'lucide-react';
import type { Band } from '../lib/types';
import { BAND_META, cn } from '../lib/format';

const ICONS = {
  safe: ShieldCheck,
  caution: TriangleAlert,
  high: ShieldAlert,
};

export function BandBadge({
  band,
  score,
  size = 'sm',
  dark = false,
}: {
  band: Band;
  score?: number;
  size?: 'xs' | 'sm' | 'md';
  dark?: boolean;
}) {
  const meta = BAND_META[band];
  const Icon = ICONS[band];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-extrabold',
        dark
          ? 'bg-cream/10 text-cream ring-1 ring-cream/15'
          : cn(meta.bg, meta.text, 'ring-1', meta.border),
        size === 'xs' && 'px-2 py-1 text-[10px]',
        size === 'sm' && 'px-2.5 py-1.5 text-[11px]',
        size === 'md' && 'px-3.5 py-2 text-xs',
      )}
    >
      <Icon size={size === 'md' ? 15 : 12} strokeWidth={2.4} aria-hidden="true" />
      {meta.label}
      {typeof score === 'number' && (
        <span className={cn('ml-0.5 tabular-nums', dark ? 'text-cream/65' : 'opacity-65')}>{score}</span>
      )}
    </span>
  );
}
