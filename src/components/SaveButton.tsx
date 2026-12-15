/**
 * FILE: web/src/components/SaveButton.tsx
 * WHAT: Bookmark button that saves/removes a listing and starts price alerts.
 */
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bookmark, BookmarkCheck, Loader2 } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { cn } from '../lib/format';

export function SaveButton({
  uid,
  saved: initialSaved,
  alertEnabled,
  variant = 'icon',
  onChange,
  className,
}: {
  uid: string;
  saved?: boolean;
  alertEnabled?: boolean;
  variant?: 'icon' | 'button';
  onChange?: (saved: boolean) => void;
  className?: string;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [saved, setSaved] = useState(Boolean(initialSaved));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSaved(Boolean(initialSaved));
  }, [initialSaved]);

  const toggle = async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (!user) {
      toast('Sign in to save listings and get price alerts.', 'info');
      navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }
    if (loading) return;
    setLoading(true);
    const next = !saved;
    setSaved(next);
    onChange?.(next);
    try {
      if (next) await api.post(`/watchlist/${uid}`, { alert: true });
      else await api.del(`/watchlist/${uid}`);
      toast(
        next
          ? alertEnabled === false
            ? 'Saved with price alerts turned off. You can enable them on the listing page.'
            : 'Saved. We will watch this listing and alert you to price changes and new reports.'
          : 'Removed from your watchlist.',
        'success',
      );
      window.dispatchEvent(new Event('tf:watchlist-changed'));
    } catch (err) {
      setSaved(!next);
      onChange?.(!next);
      toast(err instanceof ApiError ? err.message : 'Could not update your watchlist.', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={toggle}
        className={cn(saved ? 'btn-gold' : 'btn-outline', className)}
        aria-pressed={saved}
      >
        {loading ? <Loader2 size={16} className="animate-spin" /> : saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
        {saved ? 'Saved' : 'Save listing'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={cn(
        'grid h-10 w-10 place-items-center rounded-[7px] border backdrop-blur transition',
        saved
          ? 'border-gold-deep/40 bg-gold-deep text-white shadow-soft'
          : 'border-white/40 bg-cream/90 text-ink/70 hover:bg-surface hover:text-forest',
        className,
      )}
      aria-label={saved ? 'Remove from watchlist' : 'Save listing and set alert'}
      title={saved ? 'Saved — remove from watchlist' : 'Save & set alert'}
      aria-pressed={saved}
    >
      {loading ? <Loader2 size={15} className="animate-spin" /> : saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
    </button>
  );
}
