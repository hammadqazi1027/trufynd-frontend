/**
 * FILE: web/src/components/Navbar.tsx
 * WHAT: Top navigation, account dropdown, unread alert badge and mobile menu.
 */
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  BadgeCheck,
  Bookmark,
  ChevronDown,
  LogOut,
  Menu,
  Plus,
  Search,
  ShieldCheck,
  Upload,
  UserRound,
  X,
} from 'lucide-react';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { cn, initials } from '../lib/format';

const LINKS = [
  { to: '/search', label: 'Explore listings' },
  { to: '/post-ad', label: 'Post an ad' },
  { to: '/assistant', label: 'Assistant' },
  { to: '/trust', label: 'How trust works' },
  { to: '/watchlist', label: 'Watchlist' },
];

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!user) {
      setUnread(0);
      return;
    }
    let alive = true;
    const load = () => {
      api
        .get<{ unread: number }>('/alerts')
        .then((res) => {
          if (alive) setUnread(res.unread);
        })
        .catch(() => {});
    };
    load();
    const timer = window.setInterval(load, 60_000);
    const onChange = () => load();
    window.addEventListener('tf:alerts-changed', onChange);
    return () => {
      alive = false;
      window.clearInterval(timer);
      window.removeEventListener('tf:alerts-changed', onChange);
    };
  }, [user]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const signOut = async () => {
    await logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-paper/85 backdrop-blur-xl">
      <div className="container-x flex h-[68px] items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    'rounded-full px-3.5 py-2 text-[13px] font-bold transition',
                    isActive ? 'bg-mint-soft text-forest' : 'text-ink/65 hover:bg-surface/70 hover:text-ink',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => navigate('/search')}
            className="grid h-9 w-9 place-items-center rounded-full text-ink/60 transition hover:bg-surface hover:text-ink"
            aria-label="Search listings"
          >
            <Search size={18} />
          </button>

          {!loading && user ? (
            <>
              <Link
                to="/alerts"
                className="relative grid h-9 w-9 place-items-center rounded-full text-ink/60 transition hover:bg-surface hover:text-ink"
                aria-label={`Alerts${unread ? `, ${unread} unread` : ''}`}
              >
                <Bell size={18} />
                {unread > 0 && (
                  <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-risk px-1 text-[11px] font-semibold leading-none text-white ring-2 ring-paper">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </Link>
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  className={cn(
                    'flex items-center gap-2 rounded-[7px] border bg-cream py-1 pl-1 pr-2.5 transition',
                    menuOpen ? 'border-ink/25 shadow-soft' : 'border-line hover:border-ink/25 hover:shadow-soft',
                  )}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-[7px] bg-forest text-[11px] font-semibold text-white">
                    {initials(user.name)}
                  </span>
                  <span className="max-w-[92px] truncate text-xs font-semibold">{user.name.split(' ')[0]}</span>
                  <ChevronDown size={13} className={cn('text-muted transition-transform duration-150', menuOpen && 'rotate-180')} />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-[7px] border border-line bg-cream p-1.5 shadow-lift animate-fade-up"
                  >
                    <div className="px-2.5 pb-2.5 pt-2">
                      <p className="truncate text-[13px] font-semibold">{user.name}</p>
                      <p className="mt-0.5 truncate text-[11.5px] text-muted">{user.email}</p>
                      {(user.emailVerified || user.phoneVerified) && (
                        <span className="mt-2 inline-flex items-center gap-1 border border-safe/25 bg-safe-soft px-2 py-1 text-[11px] font-semibold text-safe-deep">
                          <ShieldCheck size={11} /> Verified account
                        </span>
                      )}
                    </div>
                    <div className="my-1 h-px bg-line/70" />
                    <Link
                      to="/my-ads"
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-[7px] px-2.5 py-2 text-[13px] font-medium text-ink/80 transition-colors hover:bg-paper hover:text-ink"
                    >
                      <BadgeCheck size={15} className="text-muted" /> My ads
                    </Link>
                    <Link
                      to="/post-ad"
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-[7px] px-2.5 py-2 text-[13px] font-medium text-ink/80 transition-colors hover:bg-paper hover:text-ink"
                    >
                      <Plus size={15} className="text-muted" /> Post an ad
                    </Link>
                    <Link
                      to="/watchlist"
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-[7px] px-2.5 py-2 text-[13px] font-medium text-ink/80 transition-colors hover:bg-paper hover:text-ink"
                    >
                      <Bookmark size={15} className="text-muted" /> Watchlist
                    </Link>
                    <Link
                      to="/alerts"
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-[7px] px-2.5 py-2 text-[13px] font-medium text-ink/80 transition-colors hover:bg-paper hover:text-ink"
                    >
                      <Bell size={15} className="text-muted" /> Alerts
                      {unread > 0 && (
                        <span className="ml-auto bg-risk-soft px-1.5 py-0.5 text-[11px] font-semibold leading-none text-risk-deep">{unread}</span>
                      )}
                    </Link>
                    <Link
                      to="/verification"
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-[7px] px-2.5 py-2 text-[13px] font-medium text-ink/80 transition-colors hover:bg-paper hover:text-ink"
                    >
                      <Upload size={15} className="text-muted" /> Advertiser verification
                    </Link>
                    <Link
                      to="/verify"
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-[7px] px-2.5 py-2 text-[13px] font-medium text-ink/80 transition-colors hover:bg-paper hover:text-ink"
                    >
                      <ShieldCheck size={15} className="text-muted" /> Verify email
                    </Link>
                    <div className="my-1 h-px bg-line/70" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={signOut}
                      className="flex w-full items-center gap-2.5 rounded-[7px] px-2.5 py-2 text-left text-[13px] font-medium text-risk-deep transition-colors hover:bg-risk-soft"
                    >
                      <LogOut size={15} /> Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            !loading && (
              <>
                <Link to="/login" className="btn-ghost btn-sm">
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary btn-sm">
                  Get started
                </Link>
              </>
            )
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="grid h-10 w-10 place-items-center rounded-full border border-line bg-cream md:hidden"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-line bg-cream px-5 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    'rounded-2xl px-4 py-3 text-sm font-extrabold',
                    isActive ? 'bg-mint-soft text-forest' : 'text-ink/75 hover:bg-paper',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
            <Link to="/my-ads" className="rounded-2xl px-4 py-3 text-sm font-extrabold text-ink/75 hover:bg-paper">My ads</Link>
            <Link to="/verification" className="rounded-2xl px-4 py-3 text-sm font-extrabold text-ink/75 hover:bg-paper">Advertiser verification</Link>
            <Link to="/alerts" className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-extrabold text-ink/75 hover:bg-paper">
              Alerts {unread > 0 && <span className="rounded-full bg-risk-soft px-2 py-0.5 text-[11px] font-semibold text-risk-deep">{unread}</span>}
            </Link>
          </nav>
          <div className="mt-3 flex gap-2 border-t border-line pt-4">
            <ThemeToggle className="shrink-0" />
            {user ? (
              <>
                <Link to="/watchlist" className="btn-outline btn-sm flex-1">
                  <UserRound size={15} /> {user.name.split(' ')[0]}
                </Link>
                <button type="button" onClick={signOut} className="btn-ghost btn-sm text-risk-deep">
                  <LogOut size={15} /> Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-outline btn-sm flex-1">
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary btn-sm flex-1">
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
