/**
 * FILE: web/src/components/Layout.tsx
 * WHAT: Shared page shell with navbar/footer/chat/cookie banner; hides extras on auth pages.
 */
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { ScrollToTop } from './ScrollToTop';
import { ChatBox } from './ChatBox';
import { ScrollProgress, BackToTop } from './ScrollProgress';
import { CommandPalette } from './CommandPalette';
import { CookieBanner } from './CookieBanner';
import { FloatingContact } from './FloatingContact';
import { UtmTracker } from './UtmTracker';
import { ErrorBoundary } from './ErrorBoundary';

export function Layout() {
  const { pathname } = useLocation();
  const authPage = ['/login', '/register', '/verify', '/welcome'].includes(pathname);

  return (
    <div
      className={`flex min-h-screen flex-col${
        pathname === '/' ||
        pathname === '/search' ||
        pathname === '/trust' ||
        pathname === '/watchlist' ||
        pathname.startsWith('/listing/')
          ? ' flat-page'
          : ''
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
      >
        Skip to content
      </a>
      <ScrollToTop />
      <UtmTracker />
      <ScrollProgress />
      <CommandPalette />
      <Navbar />
      <main id="main" className="flex-1">
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
      {!authPage && <Footer />}
      {!authPage && <ChatBox />}
      {!authPage && <FloatingContact />}
      {!authPage && <BackToTop />}
      <CookieBanner />
    </div>
  );
}
