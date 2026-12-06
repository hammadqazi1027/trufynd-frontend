import { useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { cn } from '../lib/format';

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
  const [checked, setChecked] = useState(false);
  const widgetId = useRef<number | null>(null);

  useEffect(() => {
    if (!SITE_KEY) return;
    const existing = document.querySelector<HTMLScriptElement>('script[data-tf-recaptcha]');
    const render = () => {
      if (!container.current || !window.grecaptcha || widgetId.current !== null) return;
      widgetId.current = window.grecaptcha.render(container.current, {
        sitekey: SITE_KEY,
        theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
        callback: (token) => onChange(token),
      });
      setReady(true);
    };
    if (existing && window.grecaptcha) {
      render();
    } else {
      const script = document.createElement('script');
      script.src = 'https://www.google.com/recaptcha/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.dataset.tfRecaptcha = 'true';
      script.onload = render;
      document.head.appendChild(script);
    }
  }, [onChange]);

  if (SITE_KEY) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-3">
        <div ref={container} />
        {!ready && <p className="text-[10px] font-semibold text-muted">Loading human verification…</p>}
      </div>
    );
  }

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
        <span className="block text-[9px] font-semibold text-muted">Demo verification — configure reCAPTCHA keys for production.</span>
      </span>
      <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-muted/50">Human</span>
    </button>
  );
}
