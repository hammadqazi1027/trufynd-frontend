/**
 * FILE: web/src/App.tsx
 * WHAT: Root React app: sets up router, auth/toast providers and all page routes.
 */
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/Home';
import { SearchPage } from './pages/Search';
import { ListingPage } from './pages/Listing';
import { WatchlistPage } from './pages/Watchlist';
import { AlertsPage } from './pages/Alerts';
import { VerifyPage } from './pages/VerifySeller';
import { LoginPage, RegisterPage } from './pages/Auth';
import { TrustGuidePage } from './pages/TrustGuide';
import { AssistantPage } from './pages/Assistant';
import { ReferralPage } from './pages/Referral';
import { AffiliatePage } from './pages/Affiliate';
import { WelcomePage } from './pages/Welcome';
import { ReportsPage } from './pages/Reports';
import { VerificationPage } from './pages/Verification';
import { MyAdsPage } from './pages/MyAds';
import { AdFormPage } from './pages/AdForm';
import { AdminPage } from './pages/Admin';
import { NotFoundPage } from './pages/NotFound';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route
              path="/assistant"
              element={
                <ErrorBoundary>
                  <AssistantPage />
                </ErrorBoundary>
              }
            />
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/listing/:uid" element={<ListingPage />} />
              <Route path="/watchlist" element={<WatchlistPage />} />
              <Route path="/alerts" element={<AlertsPage />} />
              <Route path="/verify" element={<VerifyPage />} />
              <Route path="/verification" element={<VerificationPage />} />
              <Route path="/post-ad" element={<AdFormPage />} />
              <Route path="/my-ads" element={<MyAdsPage />} />
              <Route path="/my-ads/:uid/edit" element={<AdFormPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/trust" element={<TrustGuidePage />} />
              <Route path="/referral" element={<ReferralPage />} />
              <Route path="/affiliate" element={<AffiliatePage />} />
              <Route path="/welcome" element={<WelcomePage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
