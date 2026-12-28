/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy } from 'react';
import { RefreshCw } from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext';
import { AppShell } from './components/layout/AppShell';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { ToastContainer } from './components/ui/Primitives';
import { HomePage } from './pages/HomePage';

const ExplorePage = lazy(() =>
  import('./pages/ExplorePage').then((m) => ({ default: m.ExplorePage }))
);
const CategoriesPage = lazy(() =>
  import('./pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage }))
);
const DevelopersPage = lazy(() =>
  import('./pages/DevelopersPage').then((m) => ({ default: m.DevelopersPage }))
);
const AppDetailPage = lazy(() =>
  import('./pages/AppDetailPage').then((m) => ({ default: m.AppDetailPage }))
);
const AuthPage = lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.AuthPage }))
);
const DeveloperDashboard = lazy(() =>
  import('./pages/DeveloperDashboard').then((m) => ({ default: m.DeveloperDashboard }))
);
const AdminDashboard = lazy(() =>
  import('./pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const InfoPage = lazy(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.InfoPage }))
);
const HowToInstallPage = lazy(() =>
  import('./pages/HowToInstallPage').then((m) => ({ default: m.HowToInstallPage }))
);

function RouteFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center p-8">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#3949AB] dark:border-[#6C7CFF] border-t-transparent" />
    </div>
  );
}

function AppRouter() {
  const {
    route,
    toasts,
    dismissToast,
    bootLoading,
    authReady,
    loadError,
    catalogLoading,
    retryInitialLoad,
  } = useStore();

  const isStandalone =
    route.page === 'auth' || route.page === 'dashboard' || route.page === 'admin';
  const showBootSplash = isStandalone ? !authReady : bootLoading;

  let content: React.ReactNode;
  switch (route.page) {
    case 'home':
      content = <HomePage />;
      break;
    case 'explore':
      content = (
        <ExplorePage
          initialCategory={route.category}
          initialQuery={route.query}
          initialSort={route.sort}
        />
      );
      break;
    case 'categories':
      content = <CategoriesPage />;
      break;
    case 'developers':
      content = <DevelopersPage />;
      break;
    case 'app':
      content = <AppDetailPage appId={route.appId} />;
      break;
    case 'auth':
      content = <AuthPage mode={route.mode} />;
      break;
    case 'dashboard':
      content = <DeveloperDashboard tab={route.tab} />;
      break;
    case 'admin':
      content = <AdminDashboard tab={route.tab} />;
      break;
    case 'info':
      content = <InfoPage section={route.section} />;
      break;
    case 'how-to-install':
      content = <HowToInstallPage />;
      break;
  }

  const retryBanner =
    loadError && !showBootSplash ? (
      <div className="mx-auto max-w-6xl px-3.5 sm:px-6 pt-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#FDE68A]/90 bg-[#FFFBEB] px-3.5 py-2.5 text-xs text-[#92400E] dark:border-[#854D0E]/60 dark:bg-[#422006]/40 dark:text-[#FDE68A]">
          <span className="min-w-0 flex-1 leading-snug">{loadError}</span>
          <button
            type="button"
            onClick={() => void retryInitialLoad()}
            disabled={catalogLoading}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#171B3B] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#3949AB] dark:bg-[#FDE68A] dark:text-[#171B3B] dark:hover:bg-[#FEF08A] disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`h-3 w-3 ${catalogLoading ? 'animate-spin' : ''}`} />
            {catalogLoading ? 'Retrying...' : 'Retry'}
          </button>
        </div>
      </div>
    ) : null;

  return (
    <div className="min-h-screen bg-[#F5F6FC] text-[#171B3B] dark:bg-[#0D1022] dark:text-[#EEF0FA]">
      <LoadingScreen visible={showBootSplash} />
      {isStandalone ? (
        !showBootSplash && <Suspense fallback={<RouteFallback />}>{content}</Suspense>
      ) : (
        <AppShell>
          {retryBanner}
          <Suspense fallback={<RouteFallback />}>{content}</Suspense>
        </AppShell>
      )}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppRouter />
    </StoreProvider>
  );
}
