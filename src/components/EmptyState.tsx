/**
 * FILE: web/src/components/EmptyState.tsx
 * WHAT: Reusable empty / error / sign-in required panel.
 */
import type { ReactNode } from 'react';
import { SearchX, BookmarkX, BellOff, ShieldQuestion } from 'lucide-react';
import { cn } from '../lib/format';

const ICONS = {
  search: SearchX,
  saved: BookmarkX,
  alerts: BellOff,
  trust: ShieldQuestion,
};

export function EmptyState({
  icon = 'search',
  title,
  description,
  action,
  className,
}: {
  icon?: keyof typeof ICONS;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  const Icon = ICONS[icon];
  return (
    <div className={cn('card flex flex-col items-center px-6 py-14 text-center', className)}>
      <span className="mb-5 grid h-16 w-16 place-items-center rounded-3xl bg-mint-soft text-forest">
        <Icon size={28} strokeWidth={1.7} aria-hidden="true" />
      </span>
      <h3 className="display text-2xl font-semibold">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
