/**
 * FILE: web/src/components/SourceBadge.tsx
 * WHAT: Marketplace/source badge with logo or colored mark.
 */
import { sourceMeta, cn } from '../lib/format';

export function SourceBadge({
  source,
  label,
  size = 'sm',
  className,
}: {
  source: string;
  label?: string;
  size?: 'xs' | 'sm';
  className?: string;
}) {
  const meta = sourceMeta(source);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[7px] border border-line/80 bg-cream/95 font-semibold text-ink backdrop-blur',
        size === 'xs' ? 'px-2 py-1' : 'px-2.5 py-1.5',
        className,
      )}
    >
      {meta.markLogo ? (
        <>
          <img
            src={meta.markLogo}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className={size === 'xs' ? 'h-4 w-4 object-contain' : 'h-5 w-5 object-contain'}
          />
          <span className="text-[11px]">{label || meta.label}</span>
        </>
      ) : meta.logo ? (
        <img
          src={meta.logo}
          alt={label || meta.label}
          loading="lazy"
          className={size === 'xs' ? 'h-4 w-auto' : 'h-5 w-auto'}
        />
      ) : (
        <>
          <span
            className="grid h-4 w-4 place-items-center rounded-[7px] text-[8px] font-semibold text-white"
            style={{ background: meta.color }}
            aria-hidden="true"
          >
            {meta.mark}
          </span>
          <span className="text-[11px]">{label || meta.label}</span>
        </>
      )}
    </span>
  );
}
