/**
 * FILE: web/src/components/AlertButton.tsx
 * WHAT: Set-alert / alerts-on toggle button used on the listing page.
 */
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, BellRing, Loader2 } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { cn } from '../lib/format';

export function AlertButton({
  uid,
  saved: initialSaved,
  alertEnabled: initialAlert,
  onChange,
  className,
}: {
  uid: string;
  saved?: boolean;
  alertEnabled?: boolean;
  onChange?: (state: { saved: boolean; alertEnabled: boolean }) => void;
  className?: string;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [saved, setSaved] = useState(Boolean(initialSaved));
  const [alert, setAlert] = useState(Boolean(initialAlert) || !initialSaved);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSaved(Boolean(initialSaved));
    setAlert(Boolean(initialAlert));
  }, [initialSaved, initialAlert]);

  const toggle = async () => {
    if (!user) {
      toast('Sign in to set price alerts on a listing.', 'info');
      navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }
    if (loading) return;
    setLoading(true);
    const wasSaved = saved;
    const wasAlert = alert;
    try {
      if (!wasSaved) {
        const res = await api.post<{ saved: boolean; alertEnabled: boolean }>(`/watchlist/${uid}`, { alert: true });
        setSaved(true);
        setAlert(Boolean(res.alertEnabled));
        onChange?.({ saved: true, alertEnabled: Boolean(res.alertEnabled) });
        toast('Saved and price alert set. We will notify you about price changes and new reports.', 'success');
      } else {
        const next = !wasAlert;
        const res = await api.patch<{ saved: boolean; alertEnabled: boolean }>(`/watchlist/${uid}/alert`, { enabled: next });
        setAlert(Boolean(res.alertEnabled));
        onChange?.({ saved: true, alertEnabled: Boolean(res.alertEnabled) });
        toast(next ? 'Price alerts turned on for this listing.' : 'Price alerts turned off. The listing stays in your watchlist.', 'success');
      }
      window.dispatchEvent(new Event('tf:watchlist-changed'));
    } catch (err) {
      setSaved(wasSaved);
      setAlert(wasAlert);
      toast(err instanceof ApiError ? err.message : 'Could not update alert settings.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      aria-pressed={saved && alert}
      className={cn(saved && alert ? 'btn-gold' : 'btn-outline', className)}
    >
      {loading ? <Loader2 size={15} className="animate-spin" /> : saved && alert ? <BellRing size={15} /> : <Bell size={15} />}
      {saved && alert ? 'Alerts on' : 'Set alert'}
    </button>
  );
}
