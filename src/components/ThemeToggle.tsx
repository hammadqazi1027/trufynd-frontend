/**
 * FILE: web/src/components/ThemeToggle.tsx
 * WHAT: Light/dark theme switch persisted in localStorage.
 */
import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { cn } from '../lib/format';
import { writeString } from '../lib/storage';

export function ThemeToggle({ className }: { className?: string }) {
  const [dark, setDark] = useState(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    writeString('tf_theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <button
      type="button"
      onClick={() => setDark((value) => !value)}
      className={cn(
        'grid h-9 w-9 place-items-center rounded-full border border-line bg-cream text-ink/60 transition hover:border-forest/25 hover:text-forest',
        className,
      )}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={dark}
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
