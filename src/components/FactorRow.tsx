/**
 * FILE: web/src/components/FactorRow.tsx
 * WHAT: Detailed trust report row: reason, score bar, stat chips, evidence and flagged phrases.
 */
import { Banknote, Camera, Flag, MessageSquareText, ShieldCheck, UserRoundCheck } from 'lucide-react';
import type { Factor } from '../lib/types';
import { BAND_META, cn, formatPKR } from '../lib/format';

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

const STATUS_LABEL: Record<Factor['status'], string> = {
  good: 'Healthy',
  warn: 'Check this',
  bad: 'Weak signal',
};

export function FactorRow({ factor }: { factor: Factor }) {
  const Icon = ICONS[factor.key] || ShieldCheck;
  const evidence = Array.isArray(factor.evidence) ? factor.evidence.filter(Boolean) : [];
  const matches = Array.isArray(factor.matches) ? factor.matches.filter(Boolean) : [];
  const roman = Array.isArray(factor.romanUrdu) ? factor.romanUrdu.filter(Boolean) : [];
  const statusColor = POINT_COLOR[factor.status] || 'text-muted';
  const percent = factor.max > 0 ? Math.max(0, Math.min(100, Math.round((factor.points / factor.max) * 100))) : 0;

  return (
    <div className="grid grid-cols-[34px_minmax(0,1fr)_auto] gap-3 border-t border-line/70 py-5 first:border-t-0 first:pt-0">
      <span className="grid h-9 w-9 place-items-center border border-line bg-paper text-forest">
        <Icon size={16} strokeWidth={1.9} />
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[14px] font-semibold leading-5 text-ink">{factor.label}</p>
          <span className={cn('border border-current/20 px-1.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.08em]', statusColor)}>
            {STATUS_LABEL[factor.status] || factor.status}
          </span>
        </div>
        <p className="mt-1 text-[12px] leading-5 text-ink/70">{factor.reason}</p>

        <div className="mt-2 h-1.5 overflow-hidden bg-line/60" aria-hidden="true">
          <div
            className={cn('h-full', factor.status === 'good' ? 'bg-safe' : factor.status === 'warn' ? 'bg-caution' : 'bg-risk')}
            style={{ width: `${percent}%` }}
          />
        </div>

        {(factor.median != null || factor.sampleSize != null || factor.imageCount != null || factor.trustScore != null || factor.openReports != null || factor.verifiedAdvertiser) && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {factor.median != null && factor.median > 0 && (
              <span className="border border-line bg-paper px-2 py-1 text-[10.5px] font-bold text-ink/70">
                Median {formatPKR(factor.median, { compact: true })}
              </span>
            )}
            {factor.sampleSize != null && (
              <span className="border border-line bg-paper px-2 py-1 text-[10.5px] font-bold text-ink/70">
                {factor.sampleSize.toLocaleString('en-PK')} comparable{factor.sampleSize === 1 ? '' : 's'}
              </span>
            )}
            {factor.imageCount != null && (
              <span className="border border-line bg-paper px-2 py-1 text-[10.5px] font-bold text-ink/70">
                {factor.imageCount} photo{factor.imageCount === 1 ? '' : 's'}
              </span>
            )}
            {factor.trustScore != null && (
              <span className="border border-line bg-paper px-2 py-1 text-[10.5px] font-bold text-ink/70">
                Seller trust {factor.trustScore}/100
              </span>
            )}
            {factor.verifiedAdvertiser && (
              <span className="border border-safe/25 bg-safe-soft px-2 py-1 text-[10.5px] font-bold text-safe-deep">
                Verified advertiser · mobile + CNIC
              </span>
            )}
            {factor.openReports != null && factor.openReports > 0 && (
              <span className="border border-risk/20 bg-risk-soft px-2 py-1 text-[10.5px] font-bold text-risk-deep">
                {factor.openReports} open report{factor.openReports === 1 ? '' : 's'}
              </span>
            )}
          </div>
        )}

        {evidence.length > 0 && (
          <ul className="mt-2 space-y-1">
            {evidence.map((item, index) => (
              <li key={`${item}-${index}`} className="flex items-start gap-2 text-[11px] leading-4 text-muted">
                <span className="mt-1.5 h-1 w-1 shrink-0 bg-forest/50" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}

        {(matches.length > 0 || roman.length > 0) && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {matches.map((match) => (
              <span key={`m-${match}`} className="border border-caution/25 bg-caution-soft px-2 py-1 text-[10.5px] font-bold text-caution-deep">
                “{match}”
              </span>
            ))}
            {roman.map((word) => (
              <span key={`r-${word}`} className="border border-line bg-paper px-2 py-1 text-[10.5px] font-semibold text-muted">
                Roman Urdu: {word}
              </span>
            ))}
          </div>
        )}
      </div>
      <span className={cn('pt-0.5 text-right text-[14px] font-bold tabular-nums', statusColor)}>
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
