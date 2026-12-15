/**
 * FILE: web/src/components/Logo.tsx
 * WHAT: Trufynd brand logo link.
 */
import { Link } from 'react-router-dom';
import { cn } from '../lib/format';

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5" aria-label="Trufynd home">
      <span
        className={cn(
          'relative grid h-9 w-9 place-items-center rounded-[13px] transition group-hover:-rotate-3',
          light ? 'bg-white/10 ring-1 ring-white/25' : 'bg-forest shadow-soft',
        )}
      >
        <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" aria-hidden="true">
          <path
            d="M12 2.8 20 6v6.1c0 4.6-3.2 8.1-8 10.1-4.8-2-8-5.5-8-10.1V6l8-3.2Z"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            fill={light ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.08)'}
          />
          <path
            d="m8.4 12 2.5 2.5 4.9-5"
            stroke="#F3EEE3"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {!compact && (
        <span
          className={cn(
            'text-[21px] font-display font-bold tracking-[-0.045em]',
            light ? 'text-white' : 'text-ink',
          )}
        >
          trufynd<span className="text-gold">.</span>
        </span>
      )}
    </Link>
  );
}
