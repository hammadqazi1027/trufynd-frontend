import { Banknote, Camera, Check, Flag, MessageSquareText, ShieldCheck, UserRoundCheck, X } from 'lucide-react';
import type { Factor } from '../lib/types';
import { BAND_META, cn } from '../lib/format';

const ICONS: Record<string, typeof Camera> = {
  photos: Camera,
  price: Banknote,
  text: MessageSquareText,
  seller: UserRoundCheck,
  reports: Flag,
};

const STATUS = {
  good: { icon: Check, label: 'Looks healthy', text: 'text-safe-deep', bg: 'bg-safe-soft', dot: 'bg-safe' },
  warn: { icon: X, label: 'Needs a look', text: 'text-caution-deep', bg: 'bg-caution-soft', dot: 'bg-caution' },
  bad: { icon: X, label: 'Fraud signal', text: 'text-risk-deep', bg: 'bg-risk-soft', dot: 'bg-risk' },
};

export function FactorRow({
  factor,
  dark = false,
  defaultOpen = false,
}: {
  factor: Factor;
  dark?: boolean;
  defaultOpen?: boolean;
}) {
  const Icon = ICONS[factor.key] || ShieldCheck;
  const status = STATUS[factor.status] || STATUS.warn;
  const pct = Math.round((factor.points / factor.max) * 100);

  return (
    <div className={cn('rounded-2xl border p-4', dark ? 'border-cream/10 bg-cream/[0.04]' : 'border-line bg-surface')}>
      <div className="flex items-start gap-3">
        <span
          className={cn(
            'grid h-9 w-9 shrink-0 place-items-center rounded-xl',
            dark ? 'bg-cream/10 text-cream/80' : 'bg-paper text-forest',
          )}
        >
          <Icon size={16} strokeWidth={1.9} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <p className={cn('text-[13px] font-extrabold', dark ? 'text-cream' : 'text-ink')}>{factor.label}</p>
            <p className={cn('shrink-0 text-[11px] font-black tabular-nums', dark ? 'text-cream/70' : 'text-muted')}>
              {factor.points}
              <span className="opacity-50">/{factor.max}</span>
            </p>
          </div>
          <div className={cn('mt-2 h-1.5 overflow-hidden rounded-full', dark ? 'bg-cream/10' : 'bg-line/60')}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${pct}%`,
                background:
                  factor.status === 'good'
                    ? '#16A34A'
                    : factor.status === 'warn'
                      ? '#D97706'
                      : '#DC2626',
              }}
            />
          </div>
          <p className={cn('mt-2.5 text-[11.5px] leading-5', dark ? 'text-cream/60' : 'text-muted')}>{factor.reason}</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {factor.evidence?.slice(0, 4).map((item, index) => (
              <span
                key={index}
                className={cn(
                  'rounded-full px-2 py-1 text-[9.5px] font-bold',
                  dark ? 'bg-cream/[0.07] text-cream/60' : 'bg-paper text-ink/55',
                )}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function FactorLegend() {
  return (
    <div className="flex flex-wrap gap-3 text-[10px] font-bold text-muted">
      {(['safe', 'caution', 'high'] as const).map((band) => (
        <span key={band} className="inline-flex items-center gap-1.5">
          <span className={cn('h-2 w-2 rounded-full', BAND_META[band].dot)} /> {BAND_META[band].label}
        </span>
      ))}
    </div>
  );
}
