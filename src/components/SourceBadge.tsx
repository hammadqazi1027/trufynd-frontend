import { SOURCE_META, cn } from '../lib/format';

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
  const meta = SOURCE_META[source] || { label: label || source, short: source.slice(0, 2).toUpperCase(), color: '#1D4ED8', mark: '?' };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-cream/95 font-extrabold text-ink backdrop-blur',
        size === 'xs' ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1.5 text-[11px]',
        className,
      )}
    >
      <span
        className="grid h-4 w-4 place-items-center rounded-full text-[8px] font-black text-white"
        style={{ background: meta.color }}
        aria-hidden="true"
      >
        {meta.mark}
      </span>
      {label || meta.label}
    </span>
  );
}
