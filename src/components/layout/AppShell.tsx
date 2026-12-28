import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Compass,
  Download,
  Flame,
  Gamepad2,
  Grid3X3,
  HelpCircle,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Shield,
  Star,
  Sun,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useTheme } from '../../lib/theme';
import { AppIcon, Button, ZexLogo } from '../ui/Primitives';

const SIDEBAR_KEY = 'zex-sidebar-collapsed';

function readInitialCollapsed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SIDEBAR_KEY) === 'true';
  } catch {
    return false;
  }
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { route, navigate, apps, currentUser, isAdmin, logout, loginWithGoogle } = useStore();
  const { theme, toggleTheme } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => readInitialCollapsed());
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_KEY, String(sidebarCollapsed));
    } catch {
      // Ignore storage access errors
    }
  }, [sidebarCollapsed]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const publishedApps = apps.filter((a) => a.status === 'published');
  const results = searchTerm.trim()
    ? publishedApps
        .filter(
          (a) =>
            a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.developerName.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .slice(0, 5)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate({ page: 'explore', query: searchTerm.trim() || undefined });
  };

  const canGoBack = route.page === 'app' || route.page === 'info' || route.page === 'how-to-install';
  const isGamesActive = route.page === 'explore' && route.category === 'Games';
  const isTrendingActive = route.page === 'explore' && !route.category && route.sort === 'popular';
  const isTopRatedActive = route.page === 'explore' && !route.category && route.sort === 'rated';
  const isAllAppsActive =
    (route.page === 'explore' && !isGamesActive && !isTrendingActive && !isTopRatedActive) ||
    route.page === 'app';

  const discoverNav = [
    {
      id: 'home',
      label: 'Home',
      Icon: Home,
      active: route.page === 'home',
      onClick: () => navigate({ page: 'home' }),
    },
    {
      id: 'all-apps',
      label: 'All Apps',
      Icon: Compass,
      active: isAllAppsActive,
      onClick: () => navigate({ page: 'explore' }),
    },
    {
      id: 'categories',
      label: 'Categories',
      Icon: Grid3X3,
      active: route.page === 'categories',
      onClick: () => navigate({ page: 'categories' }),
    },
    {
      id: 'trending',
      label: 'Trending',
      Icon: Flame,
      active: isTrendingActive,
      onClick: () => navigate({ page: 'explore', sort: 'popular' }),
    },
    {
      id: 'top-rated',
      label: 'Top Rated',
      Icon: Star,
      active: isTopRatedActive,
      onClick: () => navigate({ page: 'explore', sort: 'rated' }),
    },
  ];

  const youNav = [
    {
      id: 'account',
      label: currentUser ? 'Account' : 'Sign In',
      Icon: User,
      active: false,
      onClick: () =>
        currentUser
          ? navigate({ page: 'dashboard', tab: 'overview' })
          : navigate({ page: 'auth', mode: 'signup' }),
    },
    {
      id: 'publish',
      label: 'Publish App',
      Icon: Upload,
      active: false,
      onClick: () => navigate({ page: 'dashboard', tab: 'upload' }),
    },
    {
      id: 'how-to-install',
      label: 'How to Install',
      Icon: Download,
      active: route.page === 'how-to-install',
      onClick: () => navigate({ page: 'how-to-install' }),
    },
    {
      id: 'settings',
      label: 'Settings',
      Icon: Settings,
      active: false,
      onClick: () =>
        currentUser
          ? navigate({ page: 'dashboard', tab: 'settings' })
          : navigate({ page: 'auth', mode: 'login' }),
    },
    ...(isAdmin
      ? [
          {
            id: 'admin',
            label: 'Admin Console',
            Icon: Shield,
            active: false,
            onClick: () => navigate({ page: 'admin', tab: 'overview' }),
          },
        ]
      : []),
  ];

  const mobileNav = [
    {
      id: 'home',
      label: 'Home',
      Icon: Home,
      active: route.page === 'home',
      onClick: () => navigate({ page: 'home' }),
    },
    {
      id: 'apps',
      label: 'Apps',
      Icon: Compass,
      active: (route.page === 'explore' && !isGamesActive) || route.page === 'app',
      onClick: () => navigate({ page: 'explore' }),
    },
    {
      id: 'games',
      label: 'Games',
      Icon: Gamepad2,
      active: isGamesActive,
      onClick: () => navigate({ page: 'explore', category: 'Games' }),
    },
  ];

  const handleAccountAction = () => {
    if (!currentUser) {
      navigate({ page: 'auth', mode: 'signup' });
    } else if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      navigate({ page: 'dashboard', tab: 'overview' });
    } else {
      setAccountSheetOpen(true);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F6FC] text-[#171B3B] dark:bg-[#0D1022] dark:text-[#EEF0FA] transition-colors duration-150">
      {/* Clean Sticky Top Bar */}
      <header className="sticky top-0 z-30 flex h-14 sm:h-16 items-center gap-3 border-b border-[#E5E8F2] bg-white/95 backdrop-blur-md px-3 sm:px-5 dark:border-[#24294A] dark:bg-[#12162B]/95">
        {/* Left: Back (mobile detail/info) or Collapse + Zex Store Logo */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex h-9 w-9 items-center justify-center rounded-xl text-[#747B96] hover:bg-[#F5F6FC] hover:text-[#171B3B] dark:text-[#9CA3C4] dark:hover:bg-white/10 dark:hover:text-white transition-colors cursor-pointer"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-[18px] w-[18px]" />
            ) : (
              <PanelLeftClose className="h-[18px] w-[18px]" />
            )}
          </button>

          {canGoBack && (
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              aria-label="Go back"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-[#171B3B] hover:bg-[#F5F6FC] dark:text-[#EEF0FA] dark:hover:bg-white/10 lg:hidden cursor-pointer"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className={`${canGoBack ? 'hidden lg:inline-flex' : 'inline-flex'} cursor-pointer items-center focus-visible:outline-none`}
            aria-label="Zex Store Home"
          >
            <span className="sm:hidden">
              <ZexLogo compact size="sm" />
            </span>
            <span className="hidden sm:inline-flex">
              <ZexLogo />
            </span>
          </button>
        </div>

        {/* Center: Sleek Omni Search Bar */}
        <div ref={searchRef} className="relative flex-1 max-w-xl mx-auto">
          <form onSubmit={handleSearchSubmit}>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#747B96] dark:text-[#9CA3C4]" />
            <input
              type="search"
              value={searchTerm}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setSearchOpen(false);
                  (e.currentTarget as HTMLInputElement).blur();
                }
              }}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Search apps, games & devs"
              aria-label="Search Android apps"
              className="w-full rounded-full border border-[#E5E8F2] bg-[#F5F6FC] py-2 pl-10 pr-4 text-sm text-[#171B3B] placeholder:text-[#747B96] transition-all focus:border-[#6C7CFF] focus:bg-white focus:outline-none dark:border-[#2A3058] dark:bg-[#191E3A] dark:text-[#EEF0FA] dark:placeholder:text-[#8E96B8] dark:focus:bg-[#1E2446]"
            />
          </form>
          {searchOpen && searchTerm.trim().length > 0 && (
            <div className="absolute left-0 right-0 mt-2 rounded-2xl border border-[#E5E8F2] bg-white p-1.5 shadow-xl animate-rise dark:border-[#2A3058] dark:bg-[#151A33]">
              {results.length > 0 ? (
                <>
                  {results.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchTerm('');
                        navigate({ page: 'app', appId: app.id });
                      }}
                      className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-[#F5F6FC] dark:hover:bg-white/8 cursor-pointer"
                    >
                      <AppIcon app={app} size="xs" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#171B3B] dark:text-[#EEF0FA]">
                          {app.name}
                        </p>
                        <p className="truncate text-xs text-[#747B96] dark:text-[#9CA3C4]">
                          {app.category} · v{app.versionName}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-[#B7BBD8] dark:text-[#5B638A]" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleSearchSubmit}
                    className="mt-1 w-full rounded-xl border-t border-[#E5E8F2] py-2 text-xs font-semibold text-[#3949AB] hover:bg-[#F5F6FC] dark:border-[#2A3058] dark:text-[#8A97FF] dark:hover:bg-white/8 cursor-pointer"
                  >
                    See all results for “{searchTerm}”
                  </button>
                </>
              ) : (
                <p className="px-3 py-4 text-center text-xs text-[#747B96] dark:text-[#9CA3C4]">
                  No apps match “{searchTerm}”.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right: Theme Toggle, Publish CTA & Account Avatar */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E8F2] bg-[#F5F6FC] text-[#171B3B] hover:border-[#B7BBD8] hover:bg-white dark:border-[#2A3058] dark:bg-[#191E3A] dark:text-[#EEF0FA] dark:hover:bg-[#23294D] transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Button
            size="sm"
            className="hidden sm:inline-flex rounded-full"
            onClick={() => navigate({ page: 'dashboard', tab: 'upload' })}
          >
            <Upload className="h-3.5 w-3.5" />
            Publish
          </Button>

          <button
            type="button"
            onClick={handleAccountAction}
            aria-label={currentUser ? `Account: ${currentUser.fullName}` : 'Sign in or create account'}
            title={currentUser ? currentUser.fullName : 'Account / Sign In'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E8F2] bg-[#F5F6FC] text-[#171B3B] hover:border-[#6C7CFF] dark:border-[#2A3058] dark:bg-[#191E3A] dark:text-[#EEF0FA] transition-colors cursor-pointer"
          >
            {currentUser ? (
              <span
                className="flex h-full w-full items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: currentUser.avatarTone }}
              >
                {currentUser.avatarInitials}
              </span>
            ) : (
              <User className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {/* Body Grid: Collapsible Desktop Left Sidebar + Content Viewport */}
      <div className="flex flex-1 min-w-0">
        <aside
          aria-label="Sidebar navigation"
          className={`hidden lg:flex shrink-0 flex-col justify-between border-r border-[#E5E8F2] bg-white sticky top-16 h-[calc(100vh-4rem)] transition-[width] duration-200 dark:border-[#24294A] dark:bg-[#12162B] ${
            sidebarCollapsed ? 'w-[72px]' : 'w-[232px]'
          }`}
        >
          <nav className="flex-1 overflow-y-auto no-scrollbar p-2.5 space-y-1">
            {discoverNav.map(({ id, label, Icon, active, onClick }) => (
              <button
                key={id}
                type="button"
                onClick={onClick}
                title={sidebarCollapsed ? label : undefined}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center rounded-xl py-2.5 text-sm font-medium transition-colors active:scale-[0.98] cursor-pointer whitespace-nowrap ${
                  sidebarCollapsed ? 'justify-center px-0' : 'gap-3 px-3.5'
                } ${
                  active
                    ? 'bg-[#EEF0FF] text-[#3949AB] font-semibold dark:bg-[#6C7CFF]/18 dark:text-[#98A4FF]'
                    : 'text-[#747B96] hover:bg-[#F5F6FC] hover:text-[#171B3B] dark:text-[#9CA3C4] dark:hover:bg-white/8 dark:hover:text-[#EEF0FA]'
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {!sidebarCollapsed && <span>{label}</span>}
              </button>
            ))}

            <div className="my-3 border-t border-[#E5E8F2] dark:border-[#24294A]" />

            {!sidebarCollapsed && (
              <p className="px-3.5 pb-1 text-[11px] font-semibold tracking-wide text-[#747B96] dark:text-[#8E96B8]">
                You
              </p>
            )}

            {youNav.map(({ id, label, Icon, active, onClick }) => (
              <button
                key={id}
                type="button"
                onClick={onClick}
                title={sidebarCollapsed ? label : undefined}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center rounded-xl py-2.5 text-sm font-medium transition-colors active:scale-[0.98] cursor-pointer whitespace-nowrap ${
                  sidebarCollapsed ? 'justify-center px-0' : 'gap-3 px-3.5'
                } ${
                  active
                    ? 'bg-[#EEF0FF] text-[#3949AB] font-semibold dark:bg-[#6C7CFF]/18 dark:text-[#98A4FF]'
                    : 'text-[#747B96] hover:bg-[#F5F6FC] hover:text-[#171B3B] dark:text-[#9CA3C4] dark:hover:bg-white/8 dark:hover:text-[#EEF0FA]'
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {!sidebarCollapsed && <span>{label}</span>}
              </button>
            ))}
          </nav>

          {/* Bottom Help & User Footer */}
          <div className="border-t border-[#E5E8F2] p-2.5 space-y-2 dark:border-[#24294A]">
            <button
              type="button"
              onClick={() => navigate({ page: 'info', section: 'help' })}
              title={sidebarCollapsed ? 'Help & Legal' : undefined}
              className={`flex w-full items-center rounded-xl py-2 text-xs font-medium text-[#747B96] hover:bg-[#F5F6FC] hover:text-[#171B3B] dark:text-[#9CA3C4] dark:hover:bg-white/8 dark:hover:text-[#EEF0FA] transition-colors cursor-pointer whitespace-nowrap ${
                sidebarCollapsed ? 'justify-center px-0' : 'gap-2.5 px-3.5'
              }`}
            >
              <HelpCircle className="h-4 w-4 shrink-0" />
              {!sidebarCollapsed && <span>Help & Legal</span>}
            </button>

            {currentUser ? (
              sidebarCollapsed ? (
                <button
                  type="button"
                  onClick={logout}
                  title={`Logout (${currentUser.fullName})`}
                  aria-label="Logout"
                  className="flex w-full items-center justify-center rounded-xl bg-[#F5F6FC] py-2 text-[#747B96] hover:text-[#DC2626] dark:bg-[#191E3A] dark:text-[#9CA3C4] dark:hover:text-[#F87171] cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              ) : (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E5E8F2] bg-[#F5F6FC] p-2 dark:border-[#2A3058] dark:bg-[#191E3A]">
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'dashboard', tab: 'overview' })}
                    className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                      style={{ backgroundColor: currentUser.avatarTone }}
                    >
                      {currentUser.avatarInitials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#171B3B] dark:text-[#EEF0FA]">
                        {currentUser.fullName}
                      </p>
                      <p className="truncate text-[10px] text-[#747B96] dark:text-[#9CA3C4] capitalize">
                        {currentUser.role}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    title="Logout"
                    aria-label="Logout"
                    className="rounded-lg p-1.5 text-[#747B96] hover:bg-white hover:text-[#DC2626] dark:text-[#9CA3C4] dark:hover:bg-white/10 dark:hover:text-[#F87171] cursor-pointer shrink-0"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              )
            ) : sidebarCollapsed ? (
              <button
                type="button"
                onClick={() => navigate({ page: 'auth', mode: 'login' })}
                title="Login"
                aria-label="Login"
                className="flex w-full items-center justify-center rounded-xl bg-[#171B3B] py-2 text-white hover:bg-[#3949AB] dark:bg-[#6C7CFF] dark:text-[#0D1022] cursor-pointer"
              >
                <LogIn className="h-4 w-4" />
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-1.5">
                <Button size="sm" variant="outline" onClick={() => navigate({ page: 'auth', mode: 'login' })}>
                  Login
                </Button>
                <Button size="sm" onClick={() => navigate({ page: 'auth', mode: 'signup' })}>
                  Join
                </Button>
              </div>
            )}
          </div>
        </aside>

        {/* Scrollable App Content Canvas */}
        <main className="flex-1 min-w-0 pb-24 lg:pb-12">{children}</main>
      </div>

      {/* Fixed Mobile Bottom Tab Bar (Home · Apps · Games · Account) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-4 items-center border-t border-[#E5E8F2] bg-white/95 backdrop-blur-md pt-1.5 pb-safe dark:border-[#24294A] dark:bg-[#12162B]/95 lg:hidden"
      >
        {mobileNav.map(({ id, label, Icon, active, onClick }) => (
          <button
            key={id}
            type="button"
            onClick={onClick}
            className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 cursor-pointer active:scale-95 transition-transform"
          >
            <span
              className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                active
                  ? 'bg-[#EEF0FF] text-[#3949AB] dark:bg-[#6C7CFF]/20 dark:text-[#98A4FF]'
                  : 'text-[#747B96] dark:text-[#9CA3C4]'
              }`}
            >
              <Icon className="h-[19px] w-[19px]" />
            </span>
            <span
              className={`text-[10px] font-medium tracking-tight ${
                active
                  ? 'text-[#3949AB] font-semibold dark:text-[#98A4FF]'
                  : 'text-[#747B96] dark:text-[#9CA3C4]'
              }`}
            >
              {label}
            </span>
          </button>
        ))}

        <button
          type="button"
          onClick={() => {
            if (!currentUser) {
              navigate({ page: 'auth', mode: 'signup' });
            } else {
              setAccountSheetOpen(true);
            }
          }}
          className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 cursor-pointer active:scale-95 transition-transform"
        >
          <span
            className={`flex h-7 w-12 items-center justify-center rounded-full ${
              accountSheetOpen
                ? 'bg-[#EEF0FF] text-[#3949AB] dark:bg-[#6C7CFF]/20 dark:text-[#98A4FF]'
                : 'text-[#747B96] dark:text-[#9CA3C4]'
            }`}
          >
            <User className="h-[19px] w-[19px]" />
          </span>
          <span className="text-[10px] font-medium tracking-tight text-[#747B96] dark:text-[#9CA3C4]">
            Account
          </span>
        </button>
      </nav>

      {/* Mobile Account / Workspace Bottom Sheet */}
      {accountSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#171B3B]/50 backdrop-blur-[2px] lg:hidden"
          onClick={() => setAccountSheetOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-t-3xl bg-white px-5 pb-8 pt-3 shadow-2xl animate-sheet dark:bg-[#151A33]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#E5E8F2] dark:bg-[#2A3058]" />
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-[var(--font-display)] text-base font-bold text-[#171B3B] dark:text-[#EEF0FA]">
                {currentUser ? currentUser.fullName : 'Zex Store Account'}
              </h2>
              <button
                type="button"
                onClick={() => setAccountSheetOpen(false)}
                className="rounded-full p-1.5 text-[#747B96] hover:bg-[#F5F6FC] dark:text-[#9CA3C4] dark:hover:bg-white/10"
                aria-label="Close sheet"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              {[
                { label: 'Developer Studio', Icon: LayoutDashboard, action: () => navigate({ page: 'dashboard', tab: 'overview' }) },
                { label: 'Publish App', Icon: Upload, action: () => navigate({ page: 'dashboard', tab: 'upload' }) },
                { label: 'How to Install', Icon: Download, action: () => navigate({ page: 'how-to-install' }) },
                { label: 'Settings', Icon: Settings, action: () => navigate({ page: 'dashboard', tab: 'settings' }) },
                ...(isAdmin
                  ? [{ label: 'Admin Console', Icon: Shield, action: () => navigate({ page: 'admin', tab: 'overview' }) }]
                  : []),
                { label: 'Help & Legal', Icon: HelpCircle, action: () => navigate({ page: 'info', section: 'help' }) },
              ].map(({ label, Icon, action }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setAccountSheetOpen(false);
                    action();
                  }}
                  className="flex w-full items-center justify-between rounded-2xl border border-[#E5E8F2] px-4 py-3 text-sm font-medium text-[#171B3B] active:bg-[#F5F6FC] dark:border-[#2A3058] dark:text-[#EEF0FA] dark:active:bg-white/8"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-[#3949AB] dark:text-[#8A97FF]" />
                    {label}
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#B7BBD8] dark:text-[#5B638A]" />
                </button>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-[#E5E8F2] dark:border-[#24294A]">
              {currentUser ? (
                <Button
                  variant="danger"
                  className="w-full"
                  onClick={() => {
                    setAccountSheetOpen(false);
                    logout();
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              ) : (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setAccountSheetOpen(false);
                        navigate({ page: 'auth', mode: 'login' });
                      }}
                    >
                      <LogIn className="h-4 w-4" />
                      Login
                    </Button>
                    <Button
                      onClick={() => {
                        setAccountSheetOpen(false);
                        navigate({ page: 'auth', mode: 'signup' });
                      }}
                    >
                      Get Started
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      setAccountSheetOpen(false);
                      loginWithGoogle();
                    }}
                  >
                    Continue with Google
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
