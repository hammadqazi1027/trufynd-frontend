/**
 * FILE: web/src/components/CommandPalette.tsx
 * WHAT: Ctrl/Cmd+K quick navigation and action palette.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Bookmark,
  Compass,
  Gift,
  Handshake,
  Home,
  Keyboard,
  LayoutDashboard,
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  UserRoundCheck,
} from 'lucide-react';
import { cn } from '../lib/format';
import { writeString } from '../lib/storage';

interface Action {
  id: string;
  label: string;
  hint?: string;
  icon: typeof Search;
  keywords: string;
  run: () => void;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const actions = useMemo<Action[]>(() => {
    const go = (path: string) => () => {
      setOpen(false);
      navigate(path);
    };
    return [
      { id: 'search', label: 'Explore listings', hint: 'Search all three marketplaces', icon: Compass, keywords: 'search explore listings', run: go('/search') },
      { id: 'assistant', label: 'Open Agent Trufynd', hint: 'Full-page conversational search', icon: Sparkles, keywords: 'assistant chat ask ai', run: go('/assistant') },
      { id: 'trust', label: 'How trust works', hint: 'The five checks and bands', icon: ShieldCheck, keywords: 'trust score report guide', run: go('/trust') },
      { id: 'watchlist', label: 'Watchlist', hint: 'Saved listings and alerts', icon: Bookmark, keywords: 'saved watchlist', run: go('/watchlist') },
      { id: 'alerts', label: 'Alerts', hint: 'Price and report updates', icon: Bell, keywords: 'alerts notifications', run: go('/alerts') },
      { id: 'verify', label: 'Verify Gmail', hint: 'Account email verification', icon: UserRoundCheck, keywords: 'verify email gmail account', run: go('/verify') },
      { id: 'referral', label: 'Referral program', hint: 'Invite a friend', icon: Gift, keywords: 'referral invite friend', run: go('/referral') },
      { id: 'affiliate', label: 'Affiliate program', hint: 'Earn for qualified traffic', icon: Handshake, keywords: 'affiliate partner earn', run: go('/affiliate') },
      { id: 'welcome', label: 'Update my preferences', hint: 'City, budget and categories', icon: LayoutDashboard, keywords: 'onboarding preferences', run: go('/welcome') },
      { id: 'home', label: 'Home', hint: 'Trufynd home', icon: Home, keywords: 'home landing', run: go('/') },
      {
        id: 'theme',
        label: 'Toggle dark mode',
        hint: 'Switch the theme',
        icon: document.documentElement.classList.contains('dark') ? Sun : Moon,
        keywords: 'dark light theme',
        run: () => {
          const dark = !document.documentElement.classList.contains('dark');
          document.documentElement.classList.toggle('dark', dark);
          writeString('tf_theme', dark ? 'dark' : 'light');
          setOpen(false);
        },
      },
      {
        id: 'copy',
        label: 'Copy current link',
        hint: 'Copy this page URL',
        icon: ArrowRight,
        keywords: 'copy link url share',
        run: () => {
          navigator.clipboard?.writeText(window.location.href);
          setOpen(false);
        },
      },
    ];
  }, [navigate]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((action) => `${action.label} ${action.hint || ''} ${action.keywords}`.toLowerCase().includes(q));
  }, [actions, query]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((value) => !value);
        return;
      }
      if (event.key === '/' && !typing && !open) {
        event.preventDefault();
        setOpen(true);
        return;
      }
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setIndex(0);
      return;
    }
    window.setTimeout(() => inputRef.current?.focus(), 30);
  }, [open]);

  useEffect(() => {
    setIndex(0);
  }, [query]);

  const run = (action?: Action) => {
    if (!action) return;
    action.run();
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[95] flex items-start justify-center bg-forest-deep/50 px-4 pt-[10vh] backdrop-blur-sm">
      <button type="button" className="absolute inset-0" aria-label="Close command palette" onClick={() => setOpen(false)} />
      <div role="dialog" aria-modal="true" aria-label="Command palette" className="relative w-full max-w-xl overflow-hidden rounded-[1.5rem] border border-line bg-cream shadow-lift animate-fade-up">
        <div className="flex items-center gap-2 border-b border-line px-4">
          <Search size={17} className="text-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') { event.preventDefault(); setIndex((i) => Math.min(filtered.length - 1, i + 1)); }
              if (event.key === 'ArrowUp') { event.preventDefault(); setIndex((i) => Math.max(0, i - 1)); }
              if (event.key === 'Enter') {
                event.preventDefault();
                if (filtered.length) run(filtered[index]);
                else if (query.trim()) { setOpen(false); navigate(`/search?q=${encodeURIComponent(query.trim())}`); }
              }
            }}
            placeholder="Search pages, listings or actions…"
            className="w-full bg-transparent py-4 text-[13px] font-semibold outline-none placeholder:font-medium placeholder:text-muted/60"
            aria-label="Command palette search"
          />
          <span className="hidden rounded border border-line px-1.5 py-0.5 text-[11px] font-bold text-muted sm:block">ESC</span>
        </div>

        <div className="max-h-[52vh] overflow-y-auto p-2">
          {filtered.map((action, i) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                onMouseEnter={() => setIndex(i)}
                onClick={() => run(action)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition',
                  i === index ? 'bg-mint-soft text-forest' : 'text-ink/75 hover:bg-paper',
                )}
              >
                <span className={cn('grid h-8 w-8 place-items-center rounded-lg', i === index ? 'bg-cream text-forest' : 'bg-paper text-muted')}>
                  <Icon size={15} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11.5px] font-extrabold">{action.label}</span>
                  {action.hint && <span className="block text-[11px] text-muted">{action.hint}</span>}
                </span>
                {i === index && <span className="text-[11px] font-bold text-muted">↵</span>}
              </button>
            );
          })}
          {filtered.length === 0 && (
            <button
              type="button"
              onClick={() => { setOpen(false); navigate(`/search?q=${encodeURIComponent(query.trim())}`); }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-paper"
            >
              <Search size={15} className="text-forest" />
              <span className="text-[11.5px] font-extrabold">Search all listings for “{query}”</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 border-t border-line px-4 py-2.5 text-[11px] font-bold text-muted">
          <span className="inline-flex items-center gap-1"><Keyboard size={11} /> ↑↓ navigate</span>
          <span>↵ open</span>
          <span className="ml-auto inline-flex items-center gap-1"><span className="rounded border border-line px-1">⌘</span><span className="rounded border border-line px-1">K</span></span>
        </div>
      </div>
    </div>
  );
}
