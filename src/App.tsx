/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { AppShell } from './components/layout/AppShell';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { ToastContainer } from './components/ui/Primitives';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { CategoriesPage } from './pages/CategoriesPage';
import { DevelopersPage } from './pages/DevelopersPage';
import { AppDetailPage } from './pages/AppDetailPage';
import { AuthPage } from './pages/AuthPages';
import { DeveloperDashboard } from './pages/DeveloperDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { InfoPage } from './pages/InfoPages';

function AppRouter() {
  const { route, toasts, dismissToast, bootLoading } = useStore();

  let content: React.ReactNode;
  const isStandalone =
    route.page === 'auth' || route.page === 'dashboard' || route.page === 'admin';

  switch (route.page) {
    case 'home':
      content = <HomePage />;
      break;
    case 'explore':
      content = <ExplorePage initialCategory={route.category} initialQuery={route.query} />;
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
  }

  return (
    <div className="min-h-screen bg-[#F5F6FC] text-[#171B3B]">
      <LoadingScreen visible={bootLoading} />
      {isStandalone ? content : <AppShell>{content}</AppShell>}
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
