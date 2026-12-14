import { Banknote, Camera, Flag, MessageSquareText, ShieldCheck, UserRoundCheck } from 'lucide-react';
import type { Factor } from '../lib/types';
import { BAND_META, cn } from '../lib/format';

const ICONS: Record<string, typeof Camera> = {
  photos: Camera,
  price: Banknote,
  text: MessageSquareText,
  seller: UserRoundCheck,
  reports: Flag,
};

const POINT_COLOR: Record<Factor['status'], string> = {
  good: 'text-safe-deep',
  warn: 'text-caution-deep',
  bad: 'text-risk-deep',
};

export function FactorRow({ factor }: { factor: Factor }) {
  const Icon = ICONS[factor.key] || ShieldCheck;
  return (
    <div className="grid grid-cols-[32px_minmax(0,1fr)_auto] gap-3 border-t border-line/70 py-4 first:border-t-0 first:pt-0">
      <span className="grid h-8 w-8 place-items-center border border-line bg-paper text-forest">
        <Icon size={15} strokeWidth={1.9} />
      </span>
      <div className="min-w-0">
        <p className="text-[14px] font-semibold leading-5 text-ink">{factor.label}</p>
        <p className="mt-1 text-[12px] leading-5 text-muted">{factor.reason}</p>
        {factor.evidence?.length > 0 && (
          <p className="mt-1 text-[11px] leading-4 text-muted">
            {factor.evidence.slice(0, 2).join(' · ')}
          </p>
        )}
      </div>
      <span className={cn('pt-0.5 text-[13px] font-bold tabular-nums', POINT_COLOR[factor.status] || 'text-muted')}>
        {factor.points}
        <span className="text-muted">/{factor.max}</span>
      </span>
    </div>
  );
}

export function FactorLegend() {
  return (
    <div className="flex flex-wrap gap-3 text-[11px] font-bold text-muted">
      {(['safe', 'caution', 'high'] as const).map((band) => (
        <span key={band} className="inline-flex items-center gap-1.5">
          <span className={cn('h-2 w-2', BAND_META[band].dot)} /> {BAND_META[band].label}
        </span>
      ))}
    </div>
  );
}
