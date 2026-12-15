/**
 * FILE: web/src/pages/Alerts.tsx
 * WHAT: Notifications page listing alerts with read states.
 */
import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BadgeCheck,
  Bell,
  BellRing,
  Check,
  CheckCheck,
  ChevronRight,
  Flag,
  ShieldCheck,
  TrendingDown,
  Bookmark,
} from 'lucide-react';
import type { Alert } from '../lib/types';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EmptyState } from '../components/EmptyState';
import { cn, timeAgo } from '../lib/format';
import { safeImageUrl } from '../lib/url';
import { fallbackPhoto } from '../lib/images';

const KIND_META: Record<string, { icon: typeof Bell; bg: string; text: string; label: string }> = {
  price: { icon: TrendingDown, bg: 'bg-safe-soft', text: 'text-safe-deep', label: 'Price change' },
  report: { icon: Flag, bg: 'bg-risk-soft', text: 'text-risk-deep', label: 'Buyer report' },
  watch: { icon: Bookmark, bg: 'bg-mint-soft', text: 'text-forest', label: 'Watchlist' },
  verify: { icon: ShieldCheck, bg: 'bg-gold-soft', text: 'text-gold-deep', label: 'Verification' },
  ad: { icon: BadgeCheck, bg: 'bg-mint-soft', text: 'text-forest', label: 'Your ad' },
  system: { icon: BellRing, bg: 'bg-paper', text: 'text-forest', label: 'Trufynd' },
};

export function AlertsPage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await api.get<{ items: Alert[]; unread: number }>('/alerts');
      setAlerts(res.items);
    } catch {
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const markRead = async (alert: Alert) => {
    if (alert.is_read) return;
    setAlerts((prev) => prev.map((item) => (item.id === alert.id ? { ...item, is_read: true } : item)));
    try {
      await api.patch(`/alerts/${alert.id}/read`);
      window.dispatchEvent(new Event('tf:alerts-changed'));
    } catch {
      // keep the optimistic state; it will refresh next time
    }
  };

  const markAll = async () => {
    setAlerts((prev) => prev.map((item) => ({ ...item, is_read: true })));
    try {
      await api.post('/alerts/read-all');
      window.dispatchEvent(new Event('tf:alerts-changed'));
      toast('All alerts marked as read.', 'success');
    } catch {
      toast('Could not update alerts right now.', 'error');
    }
  };

  if (authLoading || (user && loading)) {
    return (
      <div className="container-x py-12">
        <div className="skeleton h-10 w-56" />
        <div className="mt-6 space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="skeleton h-24 rounded-3xl" />)}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container-x py-16">
        <EmptyState
          icon="alerts"
          title="Sign in to see your alerts"
          description="Alerts tell you when a saved listing changes price, receives a report or moves trust band."
          action={
            <Link to={`/login?next=${encodeURIComponent(location.pathname)}`} className="btn-primary">
              Sign in
            </Link>
          }
        />
      </div>
    );
  }

  const unread = alerts.filter((a) => !a.is_read).length;

  return (
    <div className="container-x py-8 sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">
            <Bell size={12} /> Notifications
          </span>
          <h1 className="display mt-2 text-4xl font-semibold leading-none sm:text-[46px]">Your alerts</h1>
          <p className="mt-2 text-sm font-semibold text-muted">
            {unread > 0 ? `${unread} unread update${unread === 1 ? '' : 's'} on the listings you care about.` : 'You are all caught up.'}
          </p>
        </div>
        {unread > 0 && (
          <button type="button" onClick={markAll} className="btn-outline w-fit">
            <CheckCheck size={15} /> Mark all read
          </button>
        )}
      </div>

      {alerts.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon="alerts"
            title="No alerts yet"
            description="Save a listing from search and we will start watching it. This page fills up only when something actually changes."
            action={<Link to="/search" className="btn-primary">Find a listing</Link>}
          />
        </div>
      ) : (
        <div className="mt-7 space-y-2.5">
          {alerts.map((alert) => {
            const meta = Object.prototype.hasOwnProperty.call(KIND_META, alert.kind)
              ? KIND_META[alert.kind]
              : KIND_META.system;
            const Icon = meta.icon;
            return (
              <div
                key={alert.id}
                className={cn(
                  'relative flex gap-3 rounded-[1.4rem] border p-4 transition sm:gap-4 sm:p-5',
                  alert.is_read ? 'border-line bg-cream' : 'border-forest/15 bg-mint-soft/60 shadow-soft',
                )}
              >
                <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-2xl', meta.bg, meta.text)}>
                  <Icon size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[13px] font-extrabold">{alert.title}</p>
                    <span className="rounded-full bg-surface/70 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-muted">{meta.label}</span>
                    {!alert.is_read && <span className="h-1.5 w-1.5 rounded-full bg-gold" />}
                  </div>
                  <p className="mt-1 text-[11.5px] leading-5 text-muted">{alert.message}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] font-bold text-muted">
                    <span>{timeAgo(alert.created_at)}</span>
                    {alert.listing && (
                      <Link to={`/listing/${alert.listing.uid}`} className="inline-flex items-center gap-1 font-extrabold text-forest hover:underline">
                        Open listing <ChevronRight size={11} />
                      </Link>
                    )}
                  </div>
                </div>
                {alert.listing && (
                  <Link to={`/listing/${alert.listing.uid}`} className="hidden shrink-0 sm:block">
                    <img src={safeImageUrl(alert.listing.cover) || fallbackPhoto()} alt="" className="h-16 w-24 rounded-xl object-cover" />
                  </Link>
                )}
                {!alert.is_read && (
                  <button
                    type="button"
                    onClick={() => markRead(alert)}
                    className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-surface/80 text-muted transition hover:bg-surface hover:text-forest"
                    aria-label="Mark as read"
                  >
                    <Check size={12} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
