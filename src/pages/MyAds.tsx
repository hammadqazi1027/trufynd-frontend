/**
 * FILE: web/src/pages/MyAds.tsx
 * WHAT: Seller dashboard listing the user’s own ads with status and activate/pause/sold/delete actions.
 */
import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BadgeCheck,
  CirclePause,
  CirclePlay,
  Clock,
  Eye,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import type { Listing, VerificationStatus } from '../lib/types';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EmptyState } from '../components/EmptyState';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { BandBadge } from '../components/BandBadge';
import { cn, formatPKR, timeAgo } from '../lib/format';
import { safeImageUrl } from '../lib/url';
import { fallbackPhoto } from '../lib/images';

const STATUS_META: Record<string, { label: string; cls: string }> = {
  draft: { label: 'Draft', cls: 'border-line bg-paper text-muted' },
  active: { label: 'Live', cls: 'border-safe/25 bg-safe-soft text-safe-deep' },
  paused: { label: 'Paused', cls: 'border-caution/25 bg-caution-soft text-caution-deep' },
  sold: { label: 'Sold', cls: 'border-line bg-paper text-muted' },
};

export function MyAdsPage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const [items, setItems] = useState<Listing[]>([]);
  const [verification, setVerification] = useState<VerificationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyUid, setBusyUid] = useState('');
  const [deleteUid, setDeleteUid] = useState('');

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [adsRes, statusRes] = await Promise.all([
        api.get<{ items: Listing[] }>('/user-ads/mine'),
        api.get<VerificationStatus>('/verify/status'),
      ]);
      setItems(adsRes.items);
      setVerification(statusRes);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not load your ads.', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (uid: string, action: 'activate' | 'pause' | 'sold') => {
    setBusyUid(uid);
    try {
      await api.post(`/user-ads/${uid}/${action}`);
      const messages = {
        activate: 'Ad is now live.',
        pause: 'Ad paused and hidden from search.',
        sold: 'Ad marked as sold.',
      };
      toast(messages[action], 'success');
      await load();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Could not update this ad.';
      toast(message, 'error');
      if (err instanceof ApiError && err.status === 403) {
        // If verification blocked activation, take the user straight to the verification page.
        window.setTimeout(() => {
          window.location.assign('/verification');
        }, 900);
      }
    } finally {
      setBusyUid('');
    }
  };

  const remove = async (uid: string) => {
    setBusyUid(uid);
    try {
      await api.del(`/user-ads/${uid}`);
      toast('Ad deleted.', 'success');
      setDeleteUid('');
      await load();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not delete this ad.', 'error');
    } finally {
      setBusyUid('');
    }
  };

  if (authLoading || (user && loading)) {
    return (
      <div className="container-x py-10">
        <div className="skeleton h-10 w-56" />
        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((i) => <div key={i} className="skeleton h-40" />)}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container-x py-16">
        <EmptyState
          icon="saved"
          title="Sign in to manage your ads"
          description="Post your own property or car ads on Trufynd after verifying your mobile number and CNIC."
          action={<Link to={`/login?next=${encodeURIComponent(location.pathname)}`} className="btn-primary">Sign in</Link>}
        />
      </div>
    );
  }

  const canPost = Boolean(verification?.canPostAd);
  const phoneVerified = Boolean(verification?.phone.verified);
  const cnicStatus = verification?.cnic.status || 'none';

  return (
    <div className="mx-auto w-full max-w-[1180px] px-5 py-8 sm:px-8 sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow"><Upload size={12} /> My ads</span>
          <h1 className="display mt-2 text-[34px] font-semibold leading-none sm:text-[44px]">Your Trufynd ads</h1>
          <p className="mt-3 max-w-xl text-[13px] leading-6 text-muted">
            Create a draft, complete your mobile + CNIC verification once, then activate your ad. Live ads appear in
            search with a Trufynd badge and a full trust report.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/verification" className="btn-outline btn-sm"><ShieldCheck size={14} /> Verification</Link>
          <Link to="/post-ad" className="btn-primary btn-sm"><Plus size={14} /> Post an ad</Link>
        </div>
      </div>

      <div className={cn(
        'mt-6 flex flex-col gap-3 border p-4 sm:flex-row sm:items-center sm:justify-between',
        canPost ? 'border-safe/25 bg-safe-soft' : 'border-caution/25 bg-caution-soft',
      )}>
        <div className="flex items-start gap-3">
          {canPost ? <BadgeCheck size={18} className="mt-0.5 shrink-0 text-safe-deep" /> : <Clock size={18} className="mt-0.5 shrink-0 text-caution-deep" />}
          <div>
            <p className={cn('text-[13px] font-bold', canPost ? 'text-safe-deep' : 'text-caution-deep')}>
              {canPost ? 'Verified advertiser — activation unlocked' : 'Verification required before activation'}
            </p>
            <p className={cn('mt-1 text-[11.5px] leading-5', canPost ? 'text-safe-deep/80' : 'text-caution-deep/85')}>
              {canPost
                ? 'Your mobile number and CNIC are approved.'
                : `Mobile: ${phoneVerified ? 'verified' : 'not verified'} · CNIC: ${cnicStatus === 'none' ? 'not submitted' : cnicStatus}`}
            </p>
          </div>
        </div>
        {!canPost && <Link to="/verification" className="btn-primary btn-sm w-fit">Complete verification</Link>}
      </div>

      {items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon="saved"
            title="You have not posted an ad yet"
            description="Post your own property or car ad on Trufynd. You can save it as a draft first and activate it after verification."
            action={<Link to="/post-ad" className="btn-primary"><Plus size={15} /> Post your first ad</Link>}
          />
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {items.map((ad) => {
            const status = STATUS_META[ad.adStatus || 'draft'] || STATUS_META.draft;
            const busy = busyUid === ad.uid;
            return (
              <article key={ad.uid} className="border border-line bg-cream p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <Link to={`/listing/${ad.uid}`} className="block h-36 w-full shrink-0 overflow-hidden border border-line bg-paper sm:h-28 sm:w-44">
                    {ad.imageCount > 0 ? (
                      <img src={safeImageUrl(ad.cover) || fallbackPhoto(ad.group)} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="grid h-full place-items-center text-[11px] font-semibold text-muted">No photos yet</div>
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={cn('border px-2 py-1 text-[11px] font-bold uppercase tracking-[0.08em]', status.cls)}>{status.label}</span>
                      {ad.score !== null && ad.score !== undefined ? <BandBadge band={ad.band} score={ad.score} size="xs" /> : null}
                      <span className="text-[11px] font-semibold text-muted">Updated {timeAgo(ad.lastSeen)}</span>
                    </div>
                    <h2 className="display mt-2 text-[20px] font-semibold leading-tight">{ad.title}</h2>
                    <p className="mt-1 text-[13px] font-semibold text-forest">{formatPKR(ad.price, { purpose: ad.purpose })}</p>
                    <p className="mt-1 text-[11.5px] text-muted">{[ad.location, ad.city].filter(Boolean).join(', ')} · {ad.imageCount} photo{ad.imageCount === 1 ? '' : 's'}</p>
                    {ad.topReason && <p className="mt-2 line-clamp-2 text-[11.5px] leading-5 text-muted">{ad.topReason}</p>}
                  </div>

                  <div className="flex shrink-0 flex-wrap content-start gap-2 sm:max-w-[250px] sm:justify-end">
                    <Link to={`/listing/${ad.uid}`} className="btn-outline btn-sm"><Eye size={13} /> View</Link>
                    {ad.adStatus !== 'sold' && (
                      <Link to={`/my-ads/${ad.uid}/edit`} className="btn-outline btn-sm"><Pencil size={13} /> Edit</Link>
                    )}
                    {ad.adStatus === 'draft' || ad.adStatus === 'paused' ? (
                      <button type="button" onClick={() => act(ad.uid, 'activate')} disabled={busy} className="btn-primary btn-sm">
                        <CirclePlay size={13} /> Activate
                      </button>
                    ) : null}
                    {ad.adStatus === 'active' ? (
                      <button type="button" onClick={() => act(ad.uid, 'pause')} disabled={busy} className="btn-outline btn-sm">
                        <CirclePause size={13} /> Pause
                      </button>
                    ) : null}
                    {ad.adStatus === 'active' || ad.adStatus === 'paused' ? (
                      <button type="button" onClick={() => act(ad.uid, 'sold')} disabled={busy} className="btn-outline btn-sm">
                        Mark sold
                      </button>
                    ) : null}
                    <button type="button" onClick={() => setDeleteUid(ad.uid)} disabled={busy} className="btn-ghost btn-sm text-risk-deep">
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteUid)}
        title="Delete this ad?"
        description="This permanently removes the ad and its trust score. Uploaded photos stay in private storage only for audit."
        confirmLabel="Delete ad"
        busy={busyUid === deleteUid}
        onCancel={() => setDeleteUid('')}
        onConfirm={() => remove(deleteUid)}
      />
    </div>
  );
}
