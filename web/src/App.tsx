import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect, type ReactNode } from 'react';
import { trackPageView } from './lib/ga';
import { useAuth } from './context/AuthProvider';
import { AppShell } from './components/AppShell';
import { BrandLogo } from './components/Brand';
import { Spinner } from './components/ui';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import VerifyEmail from './pages/auth/VerifyEmail';
import VerifyPending from './pages/auth/VerifyPending';
import Overview from './pages/dashboard/Overview';
import Onboarding from './pages/dashboard/Onboarding';
import MyPage from './pages/dashboard/MyPage';
import PageEditor from './pages/dashboard/PageEditor';
import ProfileEditor from './pages/dashboard/ProfileEditor';
import LinksManager from './pages/dashboard/LinksManager';
import ContentManager from './pages/dashboard/ContentManager';
import ProductsManager from './pages/dashboard/ProductsManager';
import Audience from './pages/dashboard/Audience';
import MediaKit from './pages/dashboard/MediaKit';
import Analytics from './pages/dashboard/Analytics';
import QRCodePage from './pages/dashboard/QRCode';
import Subscription from './pages/dashboard/Subscription';
import Appearance from './pages/dashboard/Appearance';
import PreviewPublish from './pages/dashboard/PreviewPublish';
import Account from './pages/dashboard/Account';
import AdminOverview from './pages/admin/AdminOverview';
import AdminUsers from './pages/admin/AdminUsers';
import AdminStorefronts from './pages/admin/AdminStorefronts';
import AdminModeration from './pages/admin/AdminModeration';
import AdminBilling from './pages/admin/AdminBilling';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminAudit from './pages/admin/AdminAudit';
import AdminPlanned from './pages/admin/AdminPlanned';
import PublicPage from './pages/PublicPage';
import PublicMediaKit from './pages/PublicMediaKit';
import SamplePage from './pages/SamplePage';
import NotFound from './pages/NotFound';

function FullScreenLoader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-text-muted">
      <BrandLogo variant="mark" heightClass="h-9" />
      <Spinner className="h-6 w-6" />
      <span className="sr-only">Loading</span>
    </div>
  );
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function RequireOnboarding({ children }: { children: ReactNode }) {
  const { user, profile, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (user && user.role !== 'admin' && profile && !profile.onboardingCompletedAt) {
    return <Navigate to="/dashboard/onboarding" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    trackPageView(`${pathname}${search}`);
  }, [pathname, search]);

  return (
    <Routes>
      {/* Root redirects into the app (auth-gated). */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/verify-pending" element={<VerifyPending />} />

      {/* Onboarding (full-screen Stitch flow) */}
      <Route
        path="/dashboard/onboarding"
        element={
          <RequireAuth>
            <Onboarding />
          </RequireAuth>
        }
      />

      {/* Creator dashboard */}
      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <RequireOnboarding>
              <AppShell variant="creator" />
            </RequireOnboarding>
          </RequireAuth>
        }
      >
        <Route index element={<Overview />} />
        <Route path="my-page" element={<MyPage />} />
        <Route path="editor" element={<PageEditor />} />
        <Route path="profile" element={<ProfileEditor />} />
        <Route path="links" element={<LinksManager />} />
        <Route path="content" element={<ContentManager />} />
        <Route path="products" element={<ProductsManager />} />
        <Route path="audience" element={<Audience />} />
        <Route path="media-kit" element={<MediaKit />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="qr" element={<QRCodePage />} />
        <Route path="subscription" element={<Subscription />} />
        <Route path="appearance" element={<Appearance />} />
        <Route path="preview" element={<PreviewPublish />} />
        <Route path="account" element={<Account />} />
      </Route>

      {/* Admin */}
      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AppShell variant="admin" />
          </RequireAdmin>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="creators" element={<AdminUsers />} />
        <Route path="storefronts" element={<AdminStorefronts />} />
        <Route
          path="themes"
          element={
            <AdminPlanned
              title="Templates & Themes"
              description="Browse every storefront template and theme, see adoption across the platform, and curate which designs creators can pick."
              bullets={[
                'Template and theme adoption counts across all storefronts',
                'Preview each design with a sample creator',
                'Curate the catalogue and retire outdated templates',
              ]}
            />
          }
        />
        <Route
          path="content"
          element={
            <AdminPlanned
              title="Products & Content"
              description="Review the products and links creators publish across the platform, and act on anything that breaks the rules."
              bullets={[
                'Search every published product and link across tenants',
                'Filter by price, active state and destination host',
                'Hide a product or link that breaks the content policy',
              ]}
            />
          }
        />
        <Route path="moderation" element={<AdminModeration />} />
        <Route path="billing" element={<AdminBilling />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route
          path="announcements"
          element={
            <AdminPlanned
              title="Announcements"
              description="Broadcast in-product announcements to creators from a single place."
              bullets={[
                'Draft announcements with a title, body and severity',
                'Schedule and publish to all creators or a segment',
                'Archive past announcements',
              ]}
            />
          }
        />
        <Route path="roles" element={<AdminAudit />} />
        <Route
          path="settings"
          element={
            <AdminPlanned
              title="Settings"
              description="Platform-wide configuration, applied and enforced by the backend."
              bullets={[
                'Toggle new creator sign-ups',
                'Set platform name, support email and public base URL',
                'Configure session and data-retention policies',
              ]}
            />
          }
        />
      </Route>

      {/* Sample creator pages (static fixtures, noindex, no API/analytics) */}
      <Route path="/samples/:skin" element={<SamplePage />} />

      {/* Public creator page */}
      <Route path="/u/:username" element={<PublicPage />} />
      <Route path="/u/:username/media-kit" element={<PublicMediaKit />} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
