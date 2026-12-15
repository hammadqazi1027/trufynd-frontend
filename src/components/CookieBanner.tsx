/**
 * FILE: web/src/components/CookieBanner.tsx
 * WHAT: Cookie consent banner remembered in localStorage.
 */
import { useEffect, useState } from 'react';
import { Cookie, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { readString, writeString } from '../lib/storage';

const KEY = 'tf_cookie_consent_v1';

export function CookieBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!readString(KEY)) setShow(true);
  }, []);

  const save = (value: 'all' | 'essential') => {
    writeString(KEY, value);
    setShow(false);
  };

  if (!show) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed inset-x-3 bottom-3 z-[88] rounded-2xl border border-line bg-cream p-4 shadow-lift sm:left-5 sm:right-auto sm:max-w-md"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold-deep">
          <Cookie size={17} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-extrabold">Cookies keep your session alive.</p>
          <p className="mt-1 text-[11px] leading-4 text-muted">
            We use essential cookies for login, saved listings and preferences. No advertising cookies are used.
            Read the <Link to="/trust" className="font-extrabold text-forest underline underline-offset-2">trust &amp; privacy guide</Link>.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => save('all')} className="btn-primary btn-sm">Accept</button>
            <button type="button" onClick={() => save('essential')} className="btn-outline btn-sm">Essential only</button>
          </div>
        </div>
        <button type="button" onClick={() => save('essential')} className="rounded-full p-1 text-muted hover:bg-paper" aria-label="Dismiss cookie banner">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
