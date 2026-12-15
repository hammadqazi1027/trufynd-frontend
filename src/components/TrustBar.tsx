/**
 * FILE: web/src/components/TrustBar.tsx
 * WHAT: Compact five-factor trust bar and weakest-factor summary helpers.
 */
import type { Factor } from '../lib/types';
import { cn } from '../lib/format';

const TRUST_ORDER = ['photos', 'price', 'text', 'seller', 'reports'] as const;

export function orderedFactors(factors: Factor[]) {
  return TRUST_ORDER
    .map((key) => factors.find((factor) => factor.key === key))
    .filter((factor): factor is Factor => Boolean(factor));
}

export function weakestFactor(factors: Factor[]) {
  if (!factors.length) return null;
  return factors.reduce((lowest, factor) =>
    factor.points / factor.max < lowest.points / lowest.max ? factor : lowest,
  );
}

export function getTrustLine(factors: Factor[], fallback: string) {
  const weakest = weakestFactor(factors);
  return weakest ? `${weakest.label} ${weakest.points}/${weakest.max} — ${weakest.reason}` : fallback;
}

export function TrustBar({ factors }: { factors: Factor[] }) {
  const ordered = orderedFactors(factors);
  if (!ordered.length) return null;

  const summary = ordered.map((factor) => `${factor.label} ${factor.points}/${factor.max}`).join(', ');
  return (
    <div className="tf-square flex items-center gap-1" role="img" aria-label={`Trust checks: ${summary}`}>
      {ordered.map((factor) => {
        const percent = Math.max(4, Math.min(100, Math.round((factor.points / factor.max) * 100)));
        const color = factor.status === 'good' ? 'bg-safe' : factor.status === 'warn' ? 'bg-caution' : 'bg-risk';
        return (
          <span
            key={factor.key}
            className="h-1.5 flex-1 overflow-hidden bg-line/70"
            title={`${factor.label} ${factor.points}/${factor.max}`}
          >
            <span className={cn('block h-full', color)} style={{ width: `${percent}%` }} />
          </span>
        );
      })}
    </div>
  );
}
