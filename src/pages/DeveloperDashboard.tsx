import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Clock,
  Download,
  ExternalLink,
  EyeOff,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Package,
  Pencil,
  RotateCcw,
  Settings,
  Shield,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { formatDownloads } from '../data/seedData';
import { useStore } from '../context/StoreContext';
import { AppItem, DashboardTab } from '../types/store';
const UploadAppWizard = lazy(() =>
  import('../components/dashboard/UploadAppWizard').then((m) => ({ default: m.UploadAppWizard }))
);
import {
  AppIcon,
  Button,
  EmptyState,
  Input,
  Modal,
  Select,
  StatusBadge,
  Textarea,
  ZexLogo,
} from '../components/ui/Primitives';

export function DeveloperDashboard({ tab }: { tab: DashboardTab }) {
  const {
    apps,
    activities,
    categories,
    currentUser,
    isAdmin,
    navigate,
    logout,
    loginWithGoogle,
    updateCurrentProfile,
    uploadAppVersion,
    updateAppDetails,
    unpublishApp,
    resubmitApp,
    deleteApp,
    notify,
  } = useStore();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [appSearch, setAppSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AppItem['status']>('all');

  // Modals
  const [versionApp, setVersionApp] = useState<AppItem | null>(null);
  const [newVerName, setNewVerName] = useState('');
  const [newVerCode, setNewVerCode] = useState('');
  const [newVerSize, setNewVerSize] = useState('15.2');
  const [newVerNotes, setNewVerNotes] = useState('');

  const [editApp, setEditApp] = useState<AppItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editShort, setEditShort] = useState('');
  const [editFull, setEditFull] = useState('');
  const [editCategory, setEditCategory] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<AppItem | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  // Profile form synced to current Firebase user
  const [profName, setProfName] = useState(currentUser?.fullName || '');
  const [profStudio, setProfStudio] = useState(currentUser?.studioName || '');
  const [profBio, setProfBio] = useState(currentUser?.bio || '');
  const [profWebsite, setProfWebsite] = useState(currentUser?.website || '');

  useEffect(() => {
    if (currentUser) {
      setProfName(currentUser.fullName || '');
      setProfStudio(currentUser.studioName || '');
      setProfBio(currentUser.bio || '');
      setProfWebsite(currentUser.website || '');
    }
  }, [currentUser]);

  const devId = currentUser?.id || '';
  const myApps = useMemo(
    () => (devId ? apps.filter((a) => a.developerId === devId) : []),
    [apps, devId]
  );

  const myActivities = useMemo(
    () => (devId ? activities.filter((ev) => ev.developerId === devId).slice(0, 8) : []),
    [activities, devId]
  );

  const filteredApps = useMemo(() => {
    const q = appSearch.trim().toLowerCase();
    return myApps
      .filter((a) => statusFilter === 'all' || a.status === statusFilter)
      .filter((a) => !q || a.name.toLowerCase().includes(q) || a.packageName.toLowerCase().includes(q));
  }, [myApps, appSearch, statusFilter]);

  const totalDownloads = myApps.reduce((sum, a) => sum + a.downloads, 0);
  const publishedCount = myApps.filter((a) => a.status === 'published').length;
  const pendingCount = myApps.filter((a) => a.status === 'pending').length;

  const weeklyTotals = useMemo(() => {
    const totals = [0, 0, 0, 0, 0, 0, 0];
    myApps.forEach((a) => {
      a.weeklyDownloads.forEach((v, idx) => {
        totals[idx] = (totals[idx] || 0) + v;
      });
    });
    return totals;
  }, [myApps]);
  const maxWeekly = Math.max(10, ...weeklyTotals);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const navItems: { id: DashboardTab; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
    { id: 'apps', label: 'My Applications', Icon: Package },
    { id: 'upload', label: 'Upload New App', Icon: Upload },
    { id: 'downloads', label: 'Downloads', Icon: Download },
    { id: 'analytics', label: 'Analytics', Icon: BarChart3 },
    { id: 'profile', label: 'Developer Profile', Icon: User },
    { id: 'settings', label: 'Settings', Icon: Settings },
  ];

  const openVersionModal = (app: AppItem) => {
    setVersionApp(app);
    const parts = app.versionName.split('.').map(Number);
    if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
      setNewVerName(`${parts[0]}.${parts[1]}.${parts[2] + 1}`);
    } else {
      setNewVerName(`${app.versionName}.1`);
    }
    setNewVerCode(String(app.versionCode + 1));
    setNewVerSize(String(app.apkSizeMB));
    setNewVerNotes('');
  };

  const openEditModal = (app: AppItem) => {
    setEditApp(app);
    setEditName(app.name);
    setEditShort(app.shortDescription);
    setEditFull(app.fullDescription);
    setEditCategory(app.category);
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-[#E5E8F2]">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-[#E5E8F2] px-5">
          <button type="button" onClick={() => navigate({ page: 'home' })} className="cursor-pointer">
            <ZexLogo size="sm" />
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded p-1 text-[#747B96]"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="p-3 space-y-0.5" aria-label="Developer dashboard navigation">
          <p className="px-3 pb-1.5 pt-2 text-[11px] font-semibold text-[#747B96]">
            Developer Console
          </p>
          {navItems.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  navigate({ page: 'dashboard', tab: id });
                }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#171B3B] text-white'
                    : 'text-[#747B96] hover:bg-[#F5F6FC] hover:text-[#171B3B]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#E5E8F2] p-3 space-y-1">
        {isAdmin && (
          <button
            type="button"
            onClick={() => navigate({ page: 'admin', tab: 'overview' })}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#3949AB] hover:bg-[#F5F6FC] cursor-pointer"
          >
            <Shield className="h-4 w-4 shrink-0" />
            Switch to Admin View
          </button>
        )}
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#747B96] hover:bg-[#F5F6FC] hover:text-[#171B3B] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          Back to Marketplace
        </button>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Logout
        </button>
      </div>
    </div>
  );

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#F5F6FC] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-[#E5E8F2] bg-white p-7 text-center shadow-sm">
          <div className="mx-auto flex justify-center mb-5">
            <ZexLogo />
          </div>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF0FF] text-[#3949AB]">
            <LogIn className="h-5 w-5" />
          </div>
          <h1 className="mt-4 font-[var(--font-display)] text-xl font-bold text-[#171B3B]">
            Developer Sign In Required
          </h1>
          <p className="mt-2 text-sm text-[#747B96]">
            Sign in with your Zex Store account to upload APKs, manage your releases, and track downloads. Browsing and downloading apps never requires an account.
          </p>
          <div className="mt-6 space-y-2.5">
            <Button className="w-full" onClick={() => navigate({ page: 'auth', mode: 'login' })}>
              Sign In with Email
            </Button>
            <Button variant="outline" className="w-full" onClick={() => loginWithGoogle()}>
              Continue with Google
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={() => navigate({ page: 'auth', mode: 'signup' })}
            >
              Create Developer Account (Free)
            </Button>
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#747B96] hover:text-[#171B3B] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Marketplace
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F5F6FC]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 max-w-[80vw] h-full shadow-xl">{SidebarContent}</div>
          <button
            type="button"
            className="flex-1 bg-[#171B3B]/40"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E5E8F2] bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg border border-[#E5E8F2] p-2 text-[#171B3B]"
              aria-label="Open sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-[var(--font-display)] text-lg font-bold text-[#171B3B]">
                Welcome back, {currentUser.fullName.split(' ')[0] || 'Developer'}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <Button size="sm" onClick={() => navigate({ page: 'dashboard', tab: 'upload' })}>
              <Upload className="h-3.5 w-3.5" />
              Upload New App
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Total Apps', value: myApps.length, sub: 'Managed packages' },
                  { label: 'Published Apps', value: publishedCount, sub: 'Live on storefront' },
                  { label: 'Total Downloads', value: formatDownloads(totalDownloads), sub: 'All releases combined' },
                  { label: 'Pending Reviews', value: pendingCount, sub: 'In moderation queue' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-[#E5E8F2] bg-white p-5">
                    <p className="text-xs font-medium text-[#747B96]">{stat.label}</p>
                    <p className="mt-2 font-[var(--font-display)] text-3xl font-bold text-[#171B3B] tabular-nums">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs text-[#747B96]">{stat.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Downloads Trend Chart */}
                <section className="rounded-xl border border-[#E5E8F2] bg-white p-6 lg:col-span-7">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="font-[var(--font-display)] text-base font-bold text-[#171B3B]">
                        Downloads (Last 7 Days)
                      </h2>
                      <p className="text-xs text-[#747B96]">Combined across your published applications</p>
                    </div>
                    <span className="font-[var(--font-mono)] text-xs font-medium text-[#3949AB] tabular-nums">
                      {formatDownloads(weeklyTotals.reduce((a, b) => a + b, 0))} total
                    </span>
                  </div>

                  <div className="mt-8 flex h-48 items-end justify-between gap-3 px-1">
                    {weeklyTotals.map((val, i) => (
                      <div key={days[i]} className="flex flex-1 flex-col items-center gap-2 h-full justify-end">
                        <span className="font-[var(--font-mono)] text-[10px] text-[#747B96] tabular-nums">
                          {formatDownloads(val)}
                        </span>
                        <div className="w-full max-w-[44px] flex-1 flex items-end">
                          <div
                            className={`w-full rounded-t-md transition-all duration-300 ${
                              i === weeklyTotals.length - 1 ? 'bg-[#3949AB]' : 'bg-[#6C7CFF]/75'
                            }`}
                            style={{ height: `${Math.max(4, (val / maxWeekly) * 100)}%` }}
                          />
                        </div>
                        <span className="text-xs text-[#747B96]">{days[i]}</span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Recent Activity */}
                <section className="rounded-xl border border-[#E5E8F2] bg-white p-6 lg:col-span-5">
                  <h2 className="font-[var(--font-display)] text-base font-bold text-[#171B3B]">
                    Recent Activity
                  </h2>
                  <div className="mt-4 space-y-3.5">
                    {myActivities.length > 0 ? (
                      myActivities.map((act) => (
                        <div key={act.id} className="flex items-start gap-3 border-t border-[#E5E8F2] pt-3 first:border-t-0 first:pt-0">
                          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3949AB]" />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-[#171B3B]">{act.message}</p>
                            <p className="mt-0.5 font-[var(--font-mono)] text-[10px] text-[#747B96] tabular-nums">
                              {act.timestamp}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="py-8 text-center text-xs text-[#747B96]">No recent events yet.</p>
                    )}
                  </div>
                </section>
              </div>
            </>
          )}

          {/* MY APPLICATIONS */}
          {tab === 'apps' && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B]">
                    My Applications
                  </h2>
                  <p className="text-xs text-[#747B96]">
                    Manage releases, inspect review status, unpublish listings, and ship APK updates.
                  </p>
                </div>
              </div>

              {myApps.length > 0 && (
                <div className="flex flex-col gap-3 rounded-xl border border-[#E5E8F2] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <input
                    type="search"
                    value={appSearch}
                    onChange={(e) => setAppSearch(e.target.value)}
                    placeholder="Filter by app name or package ID..."
                    className="w-full sm:max-w-xs rounded-lg border border-[#E5E8F2] bg-[#F5F6FC] px-3 py-1.5 text-sm focus:border-[#3949AB] focus:bg-white focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-1">
                    {(['all', 'published', 'pending', 'unpublished', 'rejected', 'suspended'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setStatusFilter(s)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize cursor-pointer ${
                          statusFilter === s
                            ? 'bg-[#171B3B] text-white'
                            : 'text-[#747B96] hover:bg-[#F5F6FC]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {myApps.length === 0 ? (
                <EmptyState
                  icon={<Package className="h-6 w-6" />}
                  title="No applications published yet"
                  description="Upload your first signed Android APK to share it on Zex Store and start tracking downloads—completely free."
                  action={
                    <Button onClick={() => navigate({ page: 'dashboard', tab: 'upload' })}>
                      <Upload className="h-4 w-4" />
                      Upload New App
                    </Button>
                  }
                />
              ) : filteredApps.length === 0 ? (
                <EmptyState
                  icon={<Package className="h-6 w-6" />}
                  title="No matching apps"
                  description="No apps match your current search or status filter."
                />
              ) : (
                <div className="overflow-x-auto rounded-xl border border-[#E5E8F2] bg-white">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E5E8F2] bg-[#F5F6FC]/70 text-xs font-semibold text-[#747B96]">
                        <th className="px-4 py-3">Application</th>
                        <th className="px-4 py-3">Version</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Downloads</th>
                        <th className="px-4 py-3">Last Updated</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E8F2]">
                      {filteredApps.map((app) => (
                        <tr key={app.id} className="hover:bg-[#F5F6FC]/50 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <AppIcon app={app} size="sm" />
                              <div className="min-w-0">
                                <p className="font-semibold text-[#171B3B] truncate">{app.name}</p>
                                <p className="font-[var(--font-mono)] text-[11px] text-[#747B96] truncate">
                                  {app.packageName}
                                </p>
                                {app.status === 'rejected' && app.rejectionReason && (
                                  <p className="mt-1 text-xs text-[#B91C1C]">
                                    Reason: {app.rejectionReason}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-[var(--font-mono)] text-xs text-[#171B3B] tabular-nums">
                            v{app.versionName}
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={app.status} />
                          </td>
                          <td className="px-4 py-3 text-right font-[var(--font-mono)] text-xs font-medium text-[#171B3B] tabular-nums">
                            {formatDownloads(app.downloads)}
                          </td>
                          <td className="px-4 py-3 font-[var(--font-mono)] text-xs text-[#747B96] tabular-nums">
                            {app.lastUpdated}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => navigate({ page: 'app', appId: app.id })}
                                title="View public page"
                                className="rounded-lg p-1.5 text-[#747B96] hover:bg-[#F5F6FC] hover:text-[#171B3B] cursor-pointer"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openVersionModal(app)}
                                title="Upload new version"
                                className="rounded-lg p-1.5 text-[#3949AB] hover:bg-[#F5F6FC] cursor-pointer"
                              >
                                <Upload className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditModal(app)}
                                title="Edit metadata"
                                className="rounded-lg p-1.5 text-[#747B96] hover:bg-[#F5F6FC] hover:text-[#171B3B] cursor-pointer"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              {app.status === 'published' && (
                                <button
                                  type="button"
                                  onClick={() => void unpublishApp(app.id)}
                                  title="Unpublish application"
                                  className="rounded-lg p-1.5 text-[#D97706] hover:bg-[#FFFBEB] cursor-pointer"
                                >
                                  <EyeOff className="h-4 w-4" />
                                </button>
                              )}
                              {(app.status === 'unpublished' || app.status === 'rejected') && (
                                <button
                                  type="button"
                                  onClick={() => void resubmitApp(app.id)}
                                  title="Resubmit for review"
                                  className="rounded-lg p-1.5 text-[#16A34A] hover:bg-[#ECFDF5] cursor-pointer"
                                >
                                  <RotateCcw className="h-4 w-4" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(app)}
                                title="Delete application"
                                className="rounded-lg p-1.5 text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* UPLOAD NEW APP */}
          {tab === 'upload' && (
            <Suspense
              fallback={
                <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-[#E5E8F2] bg-white">
                  <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#3949AB] border-t-transparent" />
                </div>
              }
            >
              <UploadAppWizard onFinish={() => navigate({ page: 'dashboard', tab: 'apps' })} />
            </Suspense>
          )}

          {/* DOWNLOADS */}
          {tab === 'downloads' && (
            <div className="rounded-xl border border-[#E5E8F2] bg-white p-6 space-y-5">
              <div>
                <h2 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B]">
                  Download Breakdown
                </h2>
                <p className="text-xs text-[#747B96]">Release-by-release APK distribution totals.</p>
              </div>
              {myApps.length === 0 ? (
                <EmptyState
                  icon={<Download className="h-6 w-6" />}
                  title="No download activity yet"
                  description="Upload and publish an app to start seeing release-by-release APK download totals here."
                  action={
                    <Button onClick={() => navigate({ page: 'dashboard', tab: 'upload' })}>
                      <Upload className="h-4 w-4" />
                      Upload New App
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-4">
                  {myApps.map((app) => {
                    const pct = totalDownloads > 0 ? Math.round((app.downloads / totalDownloads) * 100) : 0;
                    return (
                      <div key={app.id} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <AppIcon app={app} size="xs" />
                            <span className="font-semibold text-[#171B3B] truncate">{app.name}</span>
                            <span className="font-[var(--font-mono)] text-xs text-[#747B96]">v{app.versionName}</span>
                          </div>
                          <span className="font-[var(--font-mono)] text-xs font-semibold text-[#171B3B] tabular-nums">
                            {app.downloads.toLocaleString()} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#F5F6FC]">
                          <div className="h-full rounded-full bg-[#3949AB]" style={{ width: `${Math.max(app.downloads > 0 ? 3 : 0, pct)}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ANALYTICS */}
          {tab === 'analytics' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="rounded-xl border border-[#E5E8F2] bg-white p-6">
                <h2 className="font-[var(--font-display)] text-base font-bold text-[#171B3B]">
                  Target Android Compatibility
                </h2>
                <div className="mt-5 space-y-3">
                  {[
                    { label: 'Android 14 / 15', pct: 46 },
                    { label: 'Android 13', pct: 28 },
                    { label: 'Android 12', pct: 16 },
                    { label: 'Android 10 / 11', pct: 10 },
                  ].map((item) => (
                    <div key={item.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-[#171B3B]">{item.label}</span>
                        <span className="font-[var(--font-mono)] text-[#747B96] tabular-nums">{item.pct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F5F6FC] overflow-hidden">
                        <div className="h-full rounded-full bg-[#6C7CFF]" style={{ width: `${item.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-xs text-[#747B96]">
                  Illustrative distribution split for preview purposes.
                </p>
              </section>

              <section className="rounded-xl border border-[#E5E8F2] bg-white p-6">
                <h2 className="font-[var(--font-display)] text-base font-bold text-[#171B3B]">
                  Future Pro Analytics Readiness
                </h2>
                <p className="mt-2 text-sm text-[#747B96]">
                  Zex Store launches completely free. Core download counts and version insights are always included. Optional advanced cohort analytics remain disabled in this launch phase.
                </p>
                <div className="mt-5 rounded-lg border border-dashed border-[#B7BBD8] bg-[#F5F6FC] p-4 text-xs text-[#747B96]">
                  Status: Disabled for Free First launch — no subscriptions or paywalls active.
                </div>
              </section>
            </div>
          )}

          {/* PROFILE */}
          {tab === 'profile' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (busyAction) return;
                setBusyAction(true);
                try {
                  await updateCurrentProfile({
                    fullName: profName,
                    studioName: profStudio,
                    bio: profBio,
                    website: profWebsite,
                  });
                } finally {
                  setBusyAction(false);
                }
              }}
              className="rounded-xl border border-[#E5E8F2] bg-white p-6 max-w-2xl space-y-4"
            >
              <div>
                <h2 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B]">
                  Developer Profile
                </h2>
                <p className="text-xs text-[#747B96]">Public creator details shown on every app listing.</p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input label="Full name" maxLength={100} value={profName} onChange={(e) => setProfName(e.target.value)} required />
                <Input label="Studio / Publisher name" maxLength={100} value={profStudio} onChange={(e) => setProfStudio(e.target.value)} />
              </div>
              <Input label="Website" placeholder="https://" value={profWebsite} onChange={(e) => setProfWebsite(e.target.value)} />
              <Textarea label="Developer bio" maxLength={600} rows={3} value={profBio} onChange={(e) => setProfBio(e.target.value)} />
              <div className="pt-2">
                <Button type="submit" disabled={busyAction}>
                  {busyAction ? 'Saving...' : 'Save Profile'}
                </Button>
              </div>
            </form>
          )}

          {/* SETTINGS */}
          {tab === 'settings' && (
            <div className="rounded-xl border border-[#E5E8F2] bg-white p-6 max-w-2xl space-y-5">
              <div>
                <h2 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B]">
                  Account Settings
                </h2>
                <p className="text-xs text-[#747B96]">Manage notification preferences and publishing defaults.</p>
              </div>
              <div className="space-y-3 border-t border-[#E5E8F2] pt-4">
                {[
                  { label: 'Email when an app is approved or rejected', defaultChecked: true },
                  { label: 'Weekly download digest summary', defaultChecked: true },
                  { label: 'Alert when a user reports an issue on my app', defaultChecked: true },
                ].map((opt) => (
                  <label key={opt.label} className="flex items-center justify-between gap-4 rounded-lg border border-[#E5E8F2] p-3.5 text-sm cursor-pointer">
                    <span className="text-[#171B3B]">{opt.label}</span>
                    <input type="checkbox" defaultChecked={opt.defaultChecked} className="h-4 w-4 accent-[#3949AB]" />
                  </label>
                ))}
              </div>
              <div className="flex justify-end">
                <Button size="sm" onClick={() => notify('success', 'Settings saved')}>
                  Save Preferences
                </Button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Upload New Version Modal */}
      <Modal
        open={!!versionApp}
        onClose={() => setVersionApp(null)}
        title={versionApp ? `Upload new version — ${versionApp.name}` : ''}
        subtitle="Release notes and version code will update immediately."
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!versionApp || busyAction) return;
            setBusyAction(true);
            try {
              const safeCode = Math.max(1, Math.floor(Number(newVerCode) || 1));
              const safeSize = Math.max(0.1, Number(newVerSize) || versionApp.apkSizeMB || 1);
              await uploadAppVersion(versionApp.id, newVerName.trim(), safeCode, safeSize, newVerNotes.trim());
              setVersionApp(null);
            } finally {
              setBusyAction(false);
            }
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-3 gap-3">
            <Input label="Version name" maxLength={32} value={newVerName} onChange={(e) => setNewVerName(e.target.value)} required />
            <Input label="Version code" type="number" min={1} step={1} value={newVerCode} onChange={(e) => setNewVerCode(e.target.value)} required />
            <Input label="Size (MB)" type="number" min={0.1} step="0.1" value={newVerSize} onChange={(e) => setNewVerSize(e.target.value)} required />
          </div>
          <Textarea
            label="What’s New changelog"
            maxLength={1000}
            rows={3}
            placeholder="Summarize bug fixes, performance improvements, or new features..."
            value={newVerNotes}
            onChange={(e) => setNewVerNotes(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setVersionApp(null)} disabled={busyAction}>
              Cancel
            </Button>
            <Button type="submit" disabled={busyAction}>
              {busyAction ? 'Publishing...' : 'Publish Version'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Metadata Modal */}
      <Modal
        open={!!editApp}
        onClose={() => setEditApp(null)}
        title={editApp ? `Edit ${editApp.name}` : ''}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!editApp || busyAction) return;
            setBusyAction(true);
            try {
              await updateAppDetails(editApp.id, {
                name: editName.trim(),
                shortDescription: editShort.trim(),
                fullDescription: editFull.trim(),
                category: editCategory,
              });
              setEditApp(null);
            } finally {
              setBusyAction(false);
            }
          }}
          className="space-y-4"
        >
          <Input label="Application name" maxLength={80} value={editName} onChange={(e) => setEditName(e.target.value)} required />
          <Select label="Category" value={editCategory} onChange={(e) => setEditCategory(e.target.value)}>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </Select>
          <Input label="Short description" maxLength={180} value={editShort} onChange={(e) => setEditShort(e.target.value)} required />
          <Textarea label="Full description" maxLength={4000} rows={4} value={editFull} onChange={(e) => setEditFull(e.target.value)} required />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditApp(null)} disabled={busyAction}>Cancel</Button>
            <Button type="submit" disabled={busyAction}>
              {busyAction ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete application"
        subtitle="This action removes the app and its associated reviews from the catalog."
      >
        <div className="space-y-4">
          <p className="text-sm text-[#747B96]">
            Are you sure you want to permanently remove <strong className="text-[#171B3B]">{deleteTarget?.name}</strong>?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={busyAction}>Cancel</Button>
            <Button
              variant="danger"
              disabled={busyAction}
              onClick={async () => {
                if (!deleteTarget || busyAction) return;
                setBusyAction(true);
                try {
                  await deleteApp(deleteTarget.id);
                  setDeleteTarget(null);
                } finally {
                  setBusyAction(false);
                }
              }}
            >
              {busyAction ? 'Deleting...' : 'Delete Permanently'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
