/**
 * FILE: web/src/pages/Watchlist.tsx
 * WHAT: Saved listings page with price-change banners and bulk removal.
 */
import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Bell, Check, Flag, Trash2, TrendingDown, TrendingUp } from 'lucide-react';
import type { Listing } from '../lib/types';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { ListingCard } from '../components/ListingCard';
import { EmptyState } from '../components/EmptyState';
import { ListingGridSkeleton } from '../components/Skeletons';
import { cn, formatPKR } from '../lib/format';
import { useToast } from '../context/ToastContext';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function WatchlistPage() {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [removing, setRemoving] = useState(false);
  const { toast } = useToast();
  const location = useLocation();

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await api.get<{ items: Listing[]; unreadAlerts: number }>('/watchlist');
      setItems(res.items);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const handler = () => load();
    window.addEventListener('tf:watchlist-changed', handler);
    return () => window.removeEventListener('tf:watchlist-changed', handler);
  }, [load]);

  if (authLoading || (user && loading)) {
    return (
      <div className="mx-auto w-full max-w-[1320px] px-5 py-6 sm:px-8 sm:py-8">
        <div className="skeleton h-4 w-32" />
        <div className="skeleton mt-3 h-10 w-64" />
        <div className="skeleton mt-6 h-24 w-full sm:max-w-xl" />
        <div className="mt-7">
          <ListingGridSkeleton count={3} />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-[1320px] px-5 py-12 sm:px-8 sm:py-16">
        <EmptyState
          icon="saved"
          title="Sign in to build your watchlist"
          description="Save a listing and Trufynd will watch its price, seller and reports for you. Alerts appear here and on the alerts page."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to={`/login?next=${encodeURIComponent(location.pathname)}`} className="btn-primary">Sign in</Link>
              <Link to="/register" className="btn-outline">Create account</Link>
            </div>
          }
        />
      </div>
    );
  }

  const changed = items.filter((item) => item.priceChange);
  const drops = items.filter((item) => (item.priceChange?.amount || 0) < 0);

  return (
    <div className="mx-auto w-full max-w-[1320px] px-5 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Saved by you</p>
          <h1 className="display mt-2 text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[42px]">
            Your watchlist
          </h1>
          <p className="mt-2 max-w-lg text-[13px] leading-6 text-muted">
            We check these listings whenever the source updates. Price changes, new reports and band changes show up
            in your alerts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/reports" className="btn-outline"><Flag size={15} /> My reports</Link>
          <Link to="/alerts" className="btn-outline"><Bell size={15} /> View alerts</Link>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-px border border-line bg-line sm:max-w-xl">
        <div className="bg-cream p-3 sm:p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Saved</p>
          <p className="display mt-1.5 text-[26px] font-semibold leading-none sm:text-[30px]">{items.length}</p>
        </div>
        <div className="bg-cream p-3 sm:p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Changed</p>
          <p className="display mt-1.5 text-[26px] font-semibold leading-none sm:text-[30px]">{changed.length}</p>
        </div>
        <div className="bg-cream p-3 sm:p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Price drops</p>
          <p className="display mt-1.5 text-[26px] font-semibold leading-none text-safe-deep sm:text-[30px]">{drops.length}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon="saved"
            title="Nothing saved yet"
            description="Tap the bookmark on any listing to start tracking it. We will tell you when the price moves or a new report lands."
            action={<Link to="/search" className="btn-primary">Explore listings <ArrowRight size={15} /></Link>}
          />
        </div>
      ) : (
        <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((listing) => (
            <div key={listing.uid} className="relative">
              <button
                type="button"
                onClick={() =>
                  setSelected((prev) => {
                    const next = new Set(prev);
                    if (next.has(listing.uid)) next.delete(listing.uid);
                    else next.add(listing.uid);
                    return next;
                  })
                }
                className={cn(
                  'absolute right-14 top-3 z-20 grid h-8 w-8 place-items-center border shadow-soft transition',
                  selected.has(listing.uid)
                    ? 'border-forest bg-forest text-white'
                    : 'border-line bg-cream/95 text-transparent hover:text-ink/50',
                )}
                aria-label={selected.has(listing.uid) ? 'Deselect listing' : 'Select listing'}
                aria-pressed={selected.has(listing.uid)}
              >
                <Check size={14} strokeWidth={3} />
              </button>

              {listing.priceChange && (
                <div
                  className={cn(
                    'mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border px-3 py-2 text-[11px] font-semibold',
                    listing.priceChange.amount < 0
                      ? 'border-safe/20 bg-safe-soft text-safe-deep'
                      : 'border-caution/20 bg-caution-soft text-caution-deep',
                  )}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {listing.priceChange.amount < 0 ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
                    {listing.priceChange.amount < 0 ? 'Price dropped' : 'Price increased'}{' '}
                    {Math.abs(listing.priceChange.percent)}%
                  </span>
                  <span className="tabular-nums">
                    {formatPKR(listing.priceChange.from, { compact: true })} →{' '}
                    {formatPKR(listing.priceChange.to, { compact: true })}
                  </span>
                </div>
              )}

              <ListingCard listing={{ ...listing, saved: true }} />
            </div>
          ))}
        </div>
      )}

      {selected.size > 0 && (
        <div className="fixed inset-x-3 bottom-3 z-[70] mx-auto flex max-w-md items-center gap-3 border border-line bg-cream px-3 py-2.5 shadow-lift sm:bottom-6">
          <span className="grid h-7 w-7 place-items-center bg-forest text-[11px] font-bold text-white">
            {selected.size}
          </span>
          <p className="flex-1 text-[11px] font-semibold">selected</p>
          <button
            type="button"
            onClick={() => setSelected(new Set())}
            className="text-[11px] font-semibold text-muted hover:text-ink"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="btn bg-risk px-3 py-2 text-[11px] text-white hover:bg-risk-deep"
          >
            <Trash2 size={12} /> Remove
          </button>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title={`Remove ${selected.size} listing${selected.size === 1 ? '' : 's'}?`}
        description="This removes the selected listings from your watchlist. You can always save them again from search."
        confirmLabel="Remove selected"
        busy={removing}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={async () => {
          setRemoving(true);
          try {
            await Promise.all([...selected].map((uid) => api.del(`/watchlist/${uid}`)));
            setItems((prev) => prev.filter((item) => !selected.has(item.uid)));
            setSelected(new Set());
            setConfirmOpen(false);
            toast('Selected listings removed from your watchlist.', 'success');
          } catch {
            toast('Some listings could not be removed. Please retry.', 'error');
          } finally {
            setRemoving(false);
          }
        }}
      />
    </div>
  );
}
