/**
 * FILE: web/src/components/ScoreRing.tsx
 * WHAT: Animated circular trust score indicator.
 */
import { useEffect, useState } from 'react';
import type { Band } from '../lib/types';
import { bandMeta, cn } from '../lib/format';

export function ScoreRing({
  score,
  band,
  size = 76,
  stroke = 6,
  showMax = true,
  dark = false,
}: {
  score: number;
  band: Band;
  size?: number;
  stroke?: number;
  showMax?: boolean;
  dark?: boolean;
}) {
  const [animated, setAnimated] = useState(0);
  const meta = bandMeta(band);
  const color = dark ? '#FFFFFF' : meta.hex;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, animated)) / 100) * circumference;

  useEffect(() => {
    const frame = requestAnimationFrame(() => setAnimated(score));
    return () => cancelAnimationFrame(frame);
  }, [score]);

  return (
    <div
      className="relative inline-grid place-items-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Trust score ${score} out of 100, ${meta.label}`}
    >
      <svg width={size} height={size} className="-rotate-90 score-ring" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={dark ? 'rgba(255,255,255,.18)' : '#E3E7EE'}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={cn(
            'font-display font-semibold leading-none tracking-[-0.04em]',
            dark ? 'text-white' : 'text-ink',
          )}
          style={{ fontSize: size * 0.34 }}
        >
          {score}
        </span>
        {showMax && (
          <span
            className={cn('mt-0.5 text-[11px] font-bold uppercase tracking-[0.16em]', dark ? 'text-white/70' : 'text-muted')}
          >
            / 100
          </span>
        )}
      </div>
    </div>
  );
}
