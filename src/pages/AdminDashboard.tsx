import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Ban,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Eye,
  Flag,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  RotateCcw,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { formatDownloads } from '../data/seedData';
import { useStore } from '../context/StoreContext';
import { AdminTab, AppItem, MonetizationFlags, SecurityStatus, UserRole } from '../types/store';
import {
  AppIcon,
  Button,
  EmptyState,
  Input,
  Modal,
  StatusBadge,
  Textarea,
  ZexLogo,
} from '../components/ui/Primitives';

export function AdminDashboard({ tab }: { tab: AdminTab }) {
  const {
    apps,
    users,
    categories,
    reports,
    monetization,
    currentUser,
    isAdmin,
    navigate,
    logout,
    loginWithGoogle,
    approveApp,
    rejectApp,
    suspendApp,
    updateSecurityStatus,
    deleteApp,
    toggleFeaturedApp,
    toggleUserSuspend,
    changeUserRole,
    addCategory,
    toggleCategoryVisibility,
    updateReportStatus,
    toggleMonetizationFlag,
    seedInitialCategoriesAndSettings,
    resetDemoData,
  } = useStore();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [inspectApp, setInspectApp] = useState<AppItem | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AppItem | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<AppItem | null>(null);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [catError, setCatError] = useState('');
  const [busyAction, setBusyAction] = useState(false);

  const pendingApps = apps.filter((a) => a.status === 'pending');
  const openReports = reports.filter((r) => r.status === 'open');
  const totalDownloads = apps.reduce((s, a) => s + a.downloads, 0);
  const developerUsers = users.filter((u) => u.role === 'developer');

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apps.filter(
      (a) =>
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.packageName.toLowerCase().includes(q) ||
        a.developerName.toLowerCase().includes(q)
    );
  }, [apps, search]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const base = tab === 'developers' ? developerUsers : users;
    return base.filter(
      (u) =>
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q)
    );
  }, [users, developerUsers, tab, search]);

  const navItems: {
    id: AdminTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
    { id: 'applications', label: 'Applications', Icon: Package },
    { id: 'pending', label: 'Pending Reviews', Icon: ClipboardCheck, badge: pendingApps.length || undefined },
    { id: 'developers', label: 'Developers', Icon: Code2 },
    { id: 'users', label: 'Users', Icon: Users },
    { id: 'categories', label: 'Categories', Icon: FolderTree },
    { id: 'reports', label: 'Reports', Icon: Flag, badge: openReports.length || undefined },
    { id: 'analytics', label: 'Analytics', Icon: BarChart3 },
    { id: 'settings', label: 'Settings', Icon: Settings },
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#171B3B] text-white">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <button type="button" onClick={() => navigate({ page: 'home' })} className="cursor-pointer">
            <ZexLogo dark size="sm" />
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded p-1 text-[#B7BBD8]"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="p-3 space-y-0.5" aria-label="Admin navigation">
          <p className="px-3 pb-1.5 pt-2 text-[11px] font-semibold text-[#B7BBD8]/80">
            Administration
          </p>
          {navItems.map(({ id, label, Icon, badge }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  setSearch('');
                  navigate({ page: 'admin', tab: id });
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#6C7CFF] text-white'
                    : 'text-[#B7BBD8] hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </span>
                {badge !== undefined && (
                  <span className="rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 p-3 space-y-1">
        <button
          type="button"
          onClick={() => navigate({ page: 'dashboard', tab: 'overview' })}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#B7BBD8] hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <Code2 className="h-4 w-4 shrink-0" />
          Developer View
        </button>
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#B7BBD8] hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          Public Storefront
        </button>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#FCA5A5] hover:bg-white/10 cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Logout
        </button>
      </div>
    </div>
  );

  const renderSecurityBadge = (status?: SecurityStatus) => {
    const val = status || 'pending_scan';
    if (val === 'verified') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-[#ECFDF5] border border-[#BBF7D0] px-2 py-0.5 text-[11px] font-medium text-[#15803D]">
          <ShieldCheck className="h-3 w-3" /> Verified
        </span>
      );
    }
    if (val === 'flagged') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-[#FEF2F2] border border-[#FECACA] px-2 py-0.5 text-[11px] font-medium text-[#B91C1C]">
          <ShieldAlert className="h-3 w-3" /> Flagged
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-[#FFFBEB] border border-[#FDE68A] px-2 py-0.5 text-[11px] font-medium text-[#B45309]">
        <Shield className="h-3 w-3" /> Pending scan
      </span>
    );
  };

  if (!currentUser || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#F5F6FC] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-[#E5E8F2] bg-white p-7 text-center shadow-sm">
          <div className="mx-auto flex justify-center mb-5">
            <ZexLogo />
          </div>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEF2F2] text-[#DC2626]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <h1 className="mt-4 font-[var(--font-display)] text-xl font-bold text-[#171B3B]">
            {currentUser ? 'Admin Access Restricted' : 'Admin Sign In Required'}
          </h1>
          <p className="mt-2 text-sm text-[#747B96]">
            {currentUser
              ? 'This account does not have administrator privileges. Moderation tools are separated from developer accounts.'
              : 'Sign in with a verified administrator account to access Zex Store moderation and platform controls.'}
          </p>
          <div className="mt-6 space-y-2.5">
            {!currentUser && (
              <>
                <Button className="w-full" onClick={() => navigate({ page: 'auth', mode: 'login' })}>
                  Sign In
                </Button>
                <Button variant="outline" className="w-full" onClick={() => loginWithGoogle()}>
                  Continue with Google
                </Button>
              </>
            )}
            <Button variant="ghost" className="w-full" onClick={() => navigate({ page: 'home' })}>
              <ArrowLeft className="h-4 w-4" />
              Return to Zex Store
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F5F6FC]">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 max-w-[80vw] h-full shadow-xl">{SidebarContent}</div>
          <button
            type="button"
            className="flex-1 bg-[#171B3B]/45"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E5E8F2] bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg border border-[#E5E8F2] p-2 text-[#171B3B]"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#3949AB]" />
              <h1 className="font-[var(--font-display)] text-lg font-bold text-[#171B3B]">
                Zex Store Admin Console
              </h1>
            </div>
          </div>
          <span className="text-xs font-medium text-[#747B96] hidden sm:inline">
            Trust & Safety Moderation
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
                {[
                  { label: 'Total Users', value: users.length },
                  { label: 'Total Developers', value: developerUsers.length },
                  { label: 'Total Applications', value: apps.length },
                  { label: 'Pending Approvals', value: pendingApps.length },
                  { label: 'Total Downloads', value: formatDownloads(totalDownloads) },
                  { label: 'Reported Applications', value: openReports.length },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-xl border border-[#E5E8F2] bg-white p-5">
                    <p className="text-xs font-medium text-[#747B96]">{kpi.label}</p>
                    <p className="mt-2 font-[var(--font-display)] text-3xl font-bold text-[#171B3B] tabular-nums">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="rounded-xl border border-[#E5E8F2] bg-white p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-[var(--font-display)] text-base font-bold text-[#171B3B]">
                      Pending Approvals
                    </h2>
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'admin', tab: 'pending' })}
                      className="text-xs font-semibold text-[#3949AB] hover:underline cursor-pointer"
                    >
                      Open Queue
                    </button>
                  </div>
                  <div className="mt-4 space-y-3">
                    {pendingApps.length > 0 ? (
                      pendingApps.map((app) => (
                        <div key={app.id} className="flex items-center justify-between gap-3 rounded-lg border border-[#E5E8F2] p-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <AppIcon app={app} size="sm" />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[#171B3B]">{app.name}</p>
                              <p className="truncate text-xs text-[#747B96]">
                                {app.developerName} · v{app.versionName}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <Button size="sm" onClick={() => approveApp(app.id)}>Approve</Button>
                            <Button size="sm" variant="outline" onClick={() => setInspectApp(app)}>Inspect</Button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="py-6 text-center text-sm text-[#747B96]">
                        All submissions have been reviewed.
                      </p>
                    )}
                  </div>
                </section>

                <section className="rounded-xl border border-[#E5E8F2] bg-white p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-[var(--font-display)] text-base font-bold text-[#171B3B]">
                      Open Reports
                    </h2>
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'admin', tab: 'reports' })}
                      className="text-xs font-semibold text-[#3949AB] hover:underline cursor-pointer"
                    >
                      Manage Reports
                    </button>
                  </div>
                  <div className="mt-4 space-y-3">
                    {openReports.length > 0 ? (
                      openReports.map((rep) => (
                        <div key={rep.id} className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB]/60 p-3">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-[#171B3B]">{rep.appName}</p>
                            <span className="text-[11px] font-medium text-[#B45309]">{rep.reason}</span>
                          </div>
                          <p className="mt-1 text-xs text-[#747B96] line-clamp-2">{rep.details}</p>
                        </div>
                      ))
                    ) : (
                      <p className="py-6 text-center text-sm text-[#747B96]">No open reports.</p>
                    )}
                  </div>
                </section>
              </div>
            </>
          )}

          {/* PENDING REVIEWS */}
          {tab === 'pending' && (
            <div className="space-y-4">
              <div>
                <h2 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B]">
                  Pending Application Reviews ({pendingApps.length})
                </h2>
                <p className="text-xs text-[#747B96]">
                  Inspect uploaded APK metadata, permissions, and developer declarations before publishing live.
                </p>
              </div>

              {pendingApps.length === 0 ? (
                <EmptyState
                  icon={<ClipboardCheck className="h-6 w-6" />}
                  title="Review queue is clear"
                  description="Newly submitted applications from developers will appear here for moderation."
                />
              ) : (
                <div className="space-y-4">
                  {pendingApps.map((app) => (
                    <div key={app.id} className="rounded-xl border border-[#E5E8F2] bg-white p-5">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="flex items-start gap-4">
                          <AppIcon app={app} size="lg" />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-[var(--font-display)] text-lg font-bold text-[#171B3B]">
                                {app.name}
                              </h3>
                              <StatusBadge status={app.status} />
                              {renderSecurityBadge(app.securityStatus)}
                            </div>
                            <p className="text-xs text-[#3949AB] font-medium">{app.developerName} · {app.developerEmail}</p>
                            <p className="mt-1.5 text-sm text-[#747B96] max-w-2xl">{app.shortDescription}</p>
                            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-[var(--font-mono)] text-xs text-[#747B96]">
                              <span>{app.packageName}</span>
                              <span>v{app.versionName} (code {app.versionCode})</span>
                              <span>{app.apkSizeMB} MB</span>
                              <span>{app.minAndroid}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 shrink-0">
                          <Button variant="outline" size="sm" onClick={() => setInspectApp(app)}>
                            <Eye className="h-3.5 w-3.5" />
                            Inspect APK
                          </Button>
                          <Button size="sm" onClick={() => approveApp(app.id)}>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approve
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => {
                              setRejectTarget(app);
                              setRejectReason('');
                            }}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ALL APPLICATIONS */}
          {tab === 'applications' && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B]">
                  All Applications ({apps.length})
                </h2>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search apps, packages, developers..."
                  className="w-full sm:w-72 rounded-lg border border-[#E5E8F2] bg-white px-3 py-2 text-sm focus:border-[#3949AB] focus:outline-none"
                />
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#E5E8F2] bg-white">
                <table className="w-full min-w-[820px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E5E8F2] bg-[#F5F6FC]/70 text-xs font-semibold text-[#747B96]">
                      <th className="px-4 py-3">Application</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Downloads</th>
                      <th className="px-4 py-3">Featured</th>
                      <th className="px-4 py-3 text-right">Moderation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E8F2]">
                    {filteredApps.map((app) => (
                      <tr key={app.id} className="hover:bg-[#F5F6FC]/50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <AppIcon app={app} size="sm" />
                            <div>
                              <p className="font-semibold text-[#171B3B]">{app.name}</p>
                              <p className="text-xs text-[#747B96]">{app.developerName}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#747B96]">{app.category}</td>
                        <td className="px-4 py-3"><StatusBadge status={app.status} /></td>
                        <td className="px-4 py-3 text-right font-[var(--font-mono)] text-xs tabular-nums text-[#171B3B]">
                          {formatDownloads(app.downloads)}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => toggleFeaturedApp(app.id)}
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-medium cursor-pointer ${
                              app.featured
                                ? 'border-[#6C7CFF] bg-[#EEF0FF] text-[#3949AB]'
                                : 'border-[#E5E8F2] text-[#747B96]'
                            }`}
                          >
                            {app.featured ? 'Featured' : 'Standard'}
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setInspectApp(app)}
                              title="Preview APK metadata"
                              className="rounded-lg p-1.5 text-[#747B96] hover:bg-[#F5F6FC] hover:text-[#171B3B] cursor-pointer"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            {app.status !== 'published' && (
                              <button
                                type="button"
                                onClick={() => approveApp(app.id)}
                                title="Approve"
                                className="rounded-lg p-1.5 text-[#16A34A] hover:bg-[#ECFDF5] cursor-pointer"
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </button>
                            )}
                            {app.status === 'published' && (
                              <button
                                type="button"
                                onClick={() => suspendApp(app.id, 'Flagged for moderation review')}
                                title="Suspend"
                                className="rounded-lg p-1.5 text-[#D97706] hover:bg-[#FFFBEB] cursor-pointer"
                              >
                                <Ban className="h-4 w-4" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(app)}
                              title="Remove application"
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
            </div>
          )}

          {/* USERS & DEVELOPERS */}
          {(tab === 'users' || tab === 'developers') && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B]">
                  {tab === 'developers' ? `Developers (${developerUsers.length})` : `All Users (${users.length})`}
                </h2>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, username, or email..."
                  className="w-full sm:w-72 rounded-lg border border-[#E5E8F2] bg-white px-3 py-2 text-sm focus:border-[#3949AB] focus:outline-none"
                />
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#E5E8F2] bg-white">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E5E8F2] bg-[#F5F6FC]/70 text-xs font-semibold text-[#747B96]">
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Account Status</th>
                      <th className="px-4 py-3">Joined</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E8F2]">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-[#F5F6FC]/50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <span
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold text-white"
                              style={{ backgroundColor: u.avatarTone }}
                            >
                              {u.avatarInitials}
                            </span>
                            <div>
                              <p className="font-semibold text-[#171B3B]">{u.fullName}</p>
                              <p className="text-xs text-[#747B96]">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={u.role}
                            onChange={(e) => changeUserRole(u.id, e.target.value as UserRole)}
                            aria-label={`Change role for ${u.fullName}`}
                            className="rounded-md border border-[#E5E8F2] bg-white px-2 py-1 text-xs font-medium text-[#171B3B]"
                          >
                            <option value="user">User</option>
                            <option value="developer">Developer</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={u.suspended ? 'suspended' : u.verified ? 'verified' : 'active'} />
                        </td>
                        <td className="px-4 py-3 font-[var(--font-mono)] text-xs text-[#747B96] tabular-nums">
                          {u.joinedAt}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            size="sm"
                            variant={u.suspended ? 'outline' : 'danger'}
                            onClick={() => toggleUserSuspend(u.id)}
                          >
                            {u.suspended ? 'Reinstate' : 'Suspend'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CATEGORIES */}
          {tab === 'categories' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (busyAction) return;
                  setBusyAction(true);
                  try {
                    const res = await addCategory(newCatName, newCatDesc);
                    if (!res.ok) {
                      setCatError(res.error || 'Could not create category');
                      return;
                    }
                    setCatError('');
                    setNewCatName('');
                    setNewCatDesc('');
                  } finally {
                    setBusyAction(false);
                  }
                }}
                className="rounded-xl border border-[#E5E8F2] bg-white p-5 grid grid-cols-1 gap-3 md:grid-cols-12 items-end"
              >
                <div className="md:col-span-4">
                  <Input
                    label="New category name"
                    maxLength={60}
                    placeholder="e.g. Health & Fitness"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    error={catError}
                  />
                </div>
                <div className="md:col-span-6">
                  <Input
                    label="Description"
                    maxLength={240}
                    placeholder="Short category summary"
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                  />
                </div>
                <div className="md:col-span-2">
                  <Button type="submit" className="w-full" disabled={busyAction}>
                    <Plus className="h-4 w-4" />
                    {busyAction ? 'Adding...' : 'Add'}
                  </Button>
                </div>
              </form>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {categories.map((cat) => {
                  const count = apps.filter((a) => a.category === cat.name).length;
                  return (
                    <div key={cat.id} className="flex items-start justify-between gap-3 rounded-xl border border-[#E5E8F2] bg-white p-4">
                      <div>
                        <p className="font-semibold text-[#171B3B]">{cat.name}</p>
                        <p className="mt-0.5 text-xs text-[#747B96]">{cat.description}</p>
                        <p className="mt-1.5 font-[var(--font-mono)] text-[11px] text-[#747B96] tabular-nums">
                          {count} app(s)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleCategoryVisibility(cat.id)}
                        className={`rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer shrink-0 ${
                          cat.visible
                            ? 'border-[#BBF7D0] bg-[#ECFDF5] text-[#15803D]'
                            : 'border-[#E5E8F2] bg-[#F5F6FC] text-[#747B96]'
                        }`}
                      >
                        {cat.visible ? 'Visible' : 'Hidden'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* REPORTS */}
          {tab === 'reports' && (
            <div className="space-y-4">
              <h2 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B]">
                Reported Applications ({reports.length})
              </h2>
              {reports.length === 0 ? (
                <EmptyState
                  icon={<Flag className="h-6 w-6" />}
                  title="No reports filed"
                  description="Reports submitted from public app detail pages appear here for triage."
                />
              ) : (
                <div className="space-y-3">
                  {reports.map((rep) => (
                    <div key={rep.id} className="rounded-xl border border-[#E5E8F2] bg-white p-5 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-[#171B3B]">{rep.appName}</h3>
                            <StatusBadge status={rep.status} />
                          </div>
                          <p className="mt-0.5 text-xs text-[#747B96]">
                            {rep.reason} · Reported by {rep.reporterEmail} on {rep.createdAt}
                          </p>
                        </div>
                        {rep.status === 'open' && (
                          <div className="flex flex-wrap gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateReportStatus(rep.id, 'dismissed', 'Reviewed with no violation.')}
                            >
                              Dismiss
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => updateReportStatus(rep.id, 'resolved', 'Addressed with developer.')}
                            >
                              Mark Resolved
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              disabled={busyAction}
                              onClick={async () => {
                                if (busyAction) return;
                                setBusyAction(true);
                                try {
                                  await suspendApp(rep.appId, `Suspended following report: ${rep.reason}`);
                                  await updateReportStatus(rep.id, 'resolved', 'Application suspended.');
                                } finally {
                                  setBusyAction(false);
                                }
                              }}
                            >
                              Suspend App
                            </Button>
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-[#747B96]">{rep.details}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ANALYTICS */}
          {tab === 'analytics' && (
            <div className="rounded-xl border border-[#E5E8F2] bg-white p-6 space-y-5">
              <div>
                <h2 className="font-[var(--font-display)] text-lg font-bold text-[#171B3B]">
                  Downloads by Category
                </h2>
                <p className="text-xs text-[#747B96]">Live breakdown computed from catalog records.</p>
              </div>
              <div className="space-y-3.5">
                {categories
                  .map((c) => ({
                    name: c.name,
                    downloads: apps
                      .filter((a) => a.category === c.name)
                      .reduce((sum, a) => sum + a.downloads, 0),
                  }))
                  .sort((a, b) => b.downloads - a.downloads)
                  .slice(0, 7)
                  .map((row) => {
                    const pct = totalDownloads > 0 ? Math.round((row.downloads / totalDownloads) * 100) : 0;
                    return (
                      <div key={row.name} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-[#171B3B]">{row.name}</span>
                          <span className="font-[var(--font-mono)] text-[#747B96] tabular-nums">
                            {row.downloads.toLocaleString()} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#F5F6FC] overflow-hidden">
                          <div className="h-full rounded-full bg-[#3949AB]" style={{ width: `${Math.max(row.downloads > 0 ? 3 : 0, pct)}%` }} />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* SETTINGS & FUTURE MONETIZATION */}
          {tab === 'settings' && (
            <div className="space-y-6 max-w-3xl">
              <div className="rounded-xl border border-[#E5E8F2] bg-white p-6 space-y-4">
                <div>
                  <h2 className="font-[var(--font-display)] text-lg font-bold text-[#171B3B]">
                    Future Monetization Architecture Flags
                  </h2>
                  <p className="mt-1 text-xs text-[#747B96]">
                    Zex Store launches completely free. All optional future revenue capabilities remain disabled by default and hidden from the public marketplace.
                  </p>
                </div>

                <div className="divide-y divide-[#E5E8F2]">
                  {(
                    [
                      { key: 'sponsoredApps', label: 'Sponsored applications', desc: 'Optional labeled placements in discovery feeds.' },
                      { key: 'featuredListings', label: 'Featured listings', desc: 'Self-serve homepage spotlight slots.' },
                      { key: 'developerPro', label: 'Developer Pro tier', desc: 'Optional expanded release tooling.' },
                      { key: 'advancedAnalytics', label: 'Advanced analytics', desc: 'Cohort retention & regional download funnels.' },
                      { key: 'optionalAdvertising', label: 'Optional advertising', desc: 'Non-intrusive opt-in ad units.' },
                    ] as { key: keyof MonetizationFlags; label: string; desc: string }[]
                  ).map((item) => (
                    <div key={item.key} className="flex items-center justify-between gap-4 py-3.5">
                      <div>
                        <p className="text-sm font-semibold text-[#171B3B]">{item.label}</p>
                        <p className="text-xs text-[#747B96]">{item.desc}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleMonetizationFlag(item.key)}
                        className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer shrink-0 ${
                          monetization[item.key] ? 'bg-[#3949AB]' : 'bg-[#B7BBD8]'
                        }`}
                        role="switch"
                        aria-checked={monetization[item.key]}
                        aria-label={`Toggle ${item.label}`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                            monetization[item.key] ? 'left-[22px]' : 'left-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E8F2] bg-white p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-[#171B3B]">Initialize Firestore defaults</h3>
                  <p className="text-xs text-[#747B96]">
                    Saves the default category list and disabled monetization settings to Cloud Firestore.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => void seedInitialCategoriesAndSettings()}>
                    Initialize Categories & Settings
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => void resetDemoData()}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    Refresh Data
                  </Button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Inspect APK Metadata Modal */}
      <Modal
        open={!!inspectApp}
        onClose={() => setInspectApp(null)}
        title={inspectApp ? `APK Metadata — ${inspectApp.name}` : ''}
        subtitle={inspectApp?.packageName}
      >
        {inspectApp && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3.5 rounded-xl border border-[#E5E8F2] bg-[#F5F6FC] p-3.5">
              <AppIcon app={inspectApp} size="md" />
              <div>
                <p className="font-semibold text-[#171B3B]">{inspectApp.apkFileName}</p>
                <p className="text-xs text-[#747B96] tabular-nums">
                  v{inspectApp.versionName} (code {inspectApp.versionCode}) · {inspectApp.apkSizeMB} MB · {inspectApp.minAndroid}
                </p>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-[#747B96] mb-1">SHA-256 Digest</p>
              <p className="rounded-lg bg-[#F5F6FC] p-2.5 font-[var(--font-mono)] text-[10px] break-all text-[#171B3B]">
                {inspectApp.sha256}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#747B96] mb-1.5">Declared Permissions</p>
              <ul className="space-y-1 text-xs">
                {inspectApp.permissions.map((p) => (
                  <li key={p.name} className="flex justify-between rounded border border-[#E5E8F2] px-3 py-1.5">
                    <span className="font-medium text-[#171B3B]">{p.name}</span>
                    <span className={p.level === 'sensitive' ? 'text-[#B45309]' : 'text-[#747B96]'}>{p.level}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-medium text-[#747B96] mb-1.5">Security Verification Status</p>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5E8F2] p-3">
                {renderSecurityBadge(inspectApp.securityStatus)}
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await updateSecurityStatus(inspectApp.id, 'verified');
                      setInspectApp({ ...inspectApp, securityStatus: 'verified' });
                    }}
                  >
                    Mark Verified
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={async () => {
                      await updateSecurityStatus(inspectApp.id, 'flagged');
                      setInspectApp({ ...inspectApp, securityStatus: 'flagged' });
                    }}
                  >
                    Flag Build
                  </Button>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setInspectApp(null)}>Close</Button>
              {inspectApp.status !== 'published' && (
                <Button
                  onClick={async () => {
                    await approveApp(inspectApp.id);
                    setInspectApp(null);
                  }}
                >
                  Approve Release
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Reject Reason Modal */}
      <Modal
        open={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        title={`Reject ${rejectTarget?.name}`}
        subtitle="Explain clearly why this submission requires updates before approval."
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!rejectTarget || !rejectReason.trim() || busyAction) return;
            setBusyAction(true);
            try {
              await rejectApp(rejectTarget.id, rejectReason.trim());
              setRejectTarget(null);
              setRejectReason('');
            } finally {
              setBusyAction(false);
            }
          }}
          className="space-y-4"
        >
          <Textarea
            label="Rejection reason"
            rows={4}
            maxLength={500}
            placeholder="e.g. Declared camera permission does not match listing description..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setRejectTarget(null)} disabled={busyAction}>Cancel</Button>
            <Button type="submit" variant="danger" disabled={busyAction}>
              {busyAction ? 'Rejecting...' : 'Confirm Rejection'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete App Confirmation Modal */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete application"
        subtitle="This removes the application and its reviews from Zex Store."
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
