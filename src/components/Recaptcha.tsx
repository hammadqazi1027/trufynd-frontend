/**
 * FILE: web/src/components/Recaptcha.tsx
 * WHAT: Google reCAPTCHA widget with a local demo checkbox fallback.
 */
import { useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { cn } from '../lib/format';
import { DEMO_ENABLED } from '../lib/env';

declare global {
  interface Window {
    grecaptcha?: {
      render: (element: HTMLElement, options: { sitekey: string; callback: (token: string) => void; theme?: string }) => number;
      reset: (id?: number) => void;
    };
  }
}

const SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined;

export function Recaptcha({ onChange }: { onChange: (token: string) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [checked, setChecked] = useState(false);
  const widgetId = useRef<number | null>(null);

  useEffect(() => {
    if (!SITE_KEY) return;
    const existing = document.querySelector<HTMLScriptElement>('script[data-tf-recaptcha]');
    const render = () => {
      if (!container.current || !window.grecaptcha || widgetId.current !== null) return;
      try {
        widgetId.current = window.grecaptcha.render(container.current, {
          sitekey: SITE_KEY,
          theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
          callback: (token) => onChange(token),
        });
        setReady(true);
        setFailed(false);
      } catch {
        setFailed(true);
      }
    };
    if (existing) {
      if (window.grecaptcha) render();
      else if (existing.dataset.tfFailed === 'true') setFailed(true);
      else existing.addEventListener('load', render, { once: true });
    } else {
      const script = document.createElement('script');
      script.src = 'https://www.google.com/recaptcha/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.dataset.tfRecaptcha = 'true';
      script.onload = render;
      script.onerror = () => {
        script.dataset.tfFailed = 'true';
        setFailed(true);
      };
      document.head.appendChild(script);
    }
  }, [onChange]);

  if (SITE_KEY) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-3">
        <div ref={container} />
        {!ready && !failed && <p className="text-[11px] font-semibold text-muted">Loading human verification…</p>}
        {failed && (
          <p className="text-[11px] font-semibold text-risk-deep" role="alert">
            Could not load human verification. Check your connection or ad blocker and reload the page.
          </p>
        )}
      </div>
    );
  }

  if (DEMO_ENABLED) {
    return (
      <button
        type="button"
        onClick={() => {
          const next = !checked;
          setChecked(next);
          onChange(next ? 'dev-checkbox' : '');
        }}
        className={cn(
          'flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition',
          checked ? 'border-safe/30 bg-safe-soft' : 'border-line bg-surface hover:border-forest/25',
        )}
        aria-pressed={checked}
      >
        <span className={cn('grid h-6 w-6 place-items-center rounded-md border-2', checked ? 'border-safe bg-safe text-white' : 'border-line bg-cream')}>
          {checked && <ShieldCheck size={14} />}
        </span>
        <span className="flex-1">
          <span className="block text-[11px] font-extrabold">I&apos;m not a robot</span>
          <span className="block text-[11px] font-semibold text-muted">Demo verification only — never trusted in production.</span>
        </span>
        <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">Demo</span>
      </button>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-3" role="note">
      <p className="text-[11px] font-extrabold text-caution-deep">Human verification is not configured.</p>
      <p className="mt-1 text-[11px] leading-4 text-muted">
        Set <span className="font-bold">VITE_RECAPTCHA_SITE_KEY</span> and the matching server secret before accepting
        real sign-ins. Until then only the demo workspace is available.
      </p>
    </div>
  );
}

