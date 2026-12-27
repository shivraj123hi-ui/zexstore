import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Compass,
  Gamepad2,
  Grid3X3,
  HelpCircle,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Search,
  Shield,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AppIcon, Button, ZexLogo } from '../ui/Primitives';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { route, navigate, apps, currentUser, isAdmin, logout, loginWithGoogle } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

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

  const canGoBack = route.page === 'app' || route.page === 'info';
  const screenTitle =
    route.page === 'home'
      ? 'Discover'
      : route.page === 'explore'
      ? route.category === 'Games'
        ? 'Games'
        : 'Explore Apps'
      : route.page === 'categories'
      ? 'Categories'
      : route.page === 'developers'
      ? 'Developer Hub'
      : route.page === 'app'
      ? apps.find((a) => a.id === route.appId)?.name || 'App Details'
      : route.page === 'info'
      ? route.section === 'help'
        ? 'Help Center'
        : route.section === 'about'
        ? 'About Zex Store'
        : route.section === 'contact'
        ? 'Contact'
        : route.section === 'terms'
        ? 'Terms'
        : 'Privacy'
      : 'Zex Store';

  const isGamesActive = route.page === 'explore' && route.category === 'Games';

  const primaryNav = [
    { id: 'home', label: 'Home', Icon: Home, active: route.page === 'home', onClick: () => navigate({ page: 'home' }) },
    { id: 'explore', label: 'Apps', Icon: Compass, active: (route.page === 'explore' && !isGamesActive) || route.page === 'app', onClick: () => navigate({ page: 'explore' }) },
    { id: 'games', label: 'Games', Icon: Gamepad2, active: isGamesActive, onClick: () => navigate({ page: 'explore', category: 'Games' }) },
    { id: 'categories', label: 'Categories', Icon: Grid3X3, active: route.page === 'categories', onClick: () => navigate({ page: 'categories' }) },
  ];

  return (
    <div className="flex min-h-screen bg-[#F5F6FC] text-[#171B3B]">
      {/* Desktop Left App Rail */}
      <aside className="hidden lg:flex w-[240px] shrink-0 flex-col justify-between border-r border-[#E5E8F2] bg-white sticky top-0 h-screen">
        <div>
          <div className="flex h-16 items-center px-5 border-b border-[#E5E8F2]">
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="cursor-pointer focus-visible:outline-none"
              aria-label="Zex Store Home"
            >
              <ZexLogo />
            </button>
          </div>

          <nav className="p-3 space-y-1" aria-label="App navigation">
            {primaryNav.map(({ id, label, Icon, active, onClick }) => (
              <button
                key={id}
                type="button"
                onClick={onClick}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                  active
                    ? 'bg-[#EEF0FF] text-[#3949AB] font-semibold'
                    : 'text-[#747B96] hover:bg-[#F5F6FC] hover:text-[#171B3B]'
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span>{label}</span>
              </button>
            ))}

            <div className="my-3 border-t border-[#E5E8F2]" />
            <p className="px-3.5 pb-1 text-[11px] font-semibold text-[#747B96]">Workspace</p>

            <button
              type="button"
              onClick={() => navigate({ page: 'dashboard', tab: 'overview' })}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#747B96] hover:bg-[#F5F6FC] hover:text-[#171B3B] transition-colors cursor-pointer"
            >
              <LayoutDashboard className="h-[18px] w-[18px] shrink-0" />
              <span>Developer Studio</span>
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'dashboard', tab: 'upload' })}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#747B96] hover:bg-[#F5F6FC] hover:text-[#171B3B] transition-colors cursor-pointer"
            >
              <Upload className="h-[18px] w-[18px] shrink-0" />
              <span>Upload APK</span>
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate({ page: 'admin', tab: 'overview' })}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#747B96] hover:bg-[#F5F6FC] hover:text-[#171B3B] transition-colors cursor-pointer"
              >
                <Shield className="h-[18px] w-[18px] shrink-0" />
                <span>Admin Console</span>
              </button>
            )}
          </nav>
        </div>

        {/* Bottom Account & Help */}
        <div className="border-t border-[#E5E8F2] p-3 space-y-2">
          <button
            type="button"
            onClick={() => navigate({ page: 'info', section: 'help' })}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-[#747B96] hover:bg-[#F5F6FC] hover:text-[#171B3B] transition-colors cursor-pointer"
          >
            <HelpCircle className="h-4 w-4 shrink-0" />
            <span>Help & Legal</span>
          </button>

          {currentUser ? (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E5E8F2] bg-[#F5F6FC] p-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                  style={{ backgroundColor: currentUser.avatarTone }}
                >
                  {currentUser.avatarInitials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#171B3B]">{currentUser.fullName}</p>
                  <p className="truncate text-[10px] text-[#747B96] capitalize">{currentUser.role}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                title="Logout"
                className="rounded-lg p-1.5 text-[#747B96] hover:bg-white hover:text-[#DC2626] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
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

      {/* Main App Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Sticky Top App Bar */}
        <header className="sticky top-0 z-30 flex h-14 sm:h-16 items-center gap-3 border-b border-[#E5E8F2] bg-white/92 backdrop-blur-md px-3 sm:px-6">
          {/* Mobile left: Back or Logo mark */}
          <div className="flex items-center gap-2 lg:hidden shrink-0">
            {canGoBack ? (
              <button
                type="button"
                onClick={() => navigate({ page: 'home' })}
                aria-label="Go back"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#171B3B] active:bg-[#F5F6FC] cursor-pointer"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate({ page: 'home' })}
                aria-label="Zex Store"
                className="cursor-pointer"
              >
                <ZexLogo compact size="sm" />
              </button>
            )}
          </div>

          {/* Desktop left title/back */}
          <div className="hidden lg:flex items-center gap-2 shrink-0 min-w-[140px]">
            {canGoBack && (
              <button
                type="button"
                onClick={() => navigate({ page: 'explore' })}
                aria-label="Back"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#747B96] hover:bg-[#F5F6FC] hover:text-[#171B3B] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <span className="truncate font-[var(--font-display)] text-base font-bold text-[#171B3B]">
              {screenTitle}
            </span>
          </div>

          {/* Native Omni Search Bar */}
          <div ref={searchRef} className="relative flex-1 max-w-xl mx-auto">
            <form onSubmit={handleSearchSubmit}>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#747B96]" />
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
                className="w-full rounded-full border border-[#E5E8F2] bg-[#F5F6FC] py-2 pl-10 pr-4 text-sm text-[#171B3B] placeholder:text-[#747B96] transition-all focus:border-[#6C7CFF] focus:bg-white focus:outline-none"
              />
            </form>
            {searchOpen && searchTerm.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-2 rounded-2xl border border-[#E5E8F2] bg-white p-1.5 shadow-xl animate-rise">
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
                        className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-[#F5F6FC] cursor-pointer"
                      >
                        <AppIcon app={app} size="xs" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#171B3B]">{app.name}</p>
                          <p className="truncate text-xs text-[#747B96]">
                            {app.category} · v{app.versionName}
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-[#B7BBD8]" />
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="mt-1 w-full rounded-xl border-t border-[#E5E8F2] py-2 text-xs font-semibold text-[#3949AB] hover:bg-[#F5F6FC] cursor-pointer"
                    >
                      See all results for “{searchTerm}”
                    </button>
                  </>
                ) : (
                  <p className="px-3 py-4 text-center text-xs text-[#747B96]">
                    No apps match “{searchTerm}”.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Right compact action */}
          <div className="flex items-center gap-2 shrink-0">
            <Button
              size="sm"
              className="hidden sm:inline-flex"
              onClick={() => navigate({ page: 'dashboard', tab: 'upload' })}
            >
              <Upload className="h-3.5 w-3.5" />
              Publish
            </Button>
            <button
              type="button"
              onClick={() => {
                if (!currentUser) {
                  navigate({ page: 'auth', mode: 'signup' });
                } else {
                  setAccountSheetOpen(true);
                }
              }}
              aria-label="Account menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E8F2] bg-[#F5F6FC] text-[#171B3B] lg:hidden cursor-pointer"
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

        {/* Scrollable App Content Canvas */}
        <main className="flex-1 pb-24 lg:pb-10">{children}</main>
      </div>

      {/* Fixed Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-4 items-center border-t border-[#E5E8F2] bg-white/95 backdrop-blur-md pt-1.5 pb-safe lg:hidden"
      >
        {primaryNav
          .filter((item) => item.id !== 'categories')
          .map(({ id, label, Icon, active, onClick }) => (
          <button
            key={id}
            type="button"
            onClick={onClick}
            className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 cursor-pointer active:scale-95 transition-transform"
          >
            <span
              className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                active ? 'bg-[#EEF0FF] text-[#3949AB]' : 'text-[#747B96]'
              }`}
            >
              <Icon className="h-[19px] w-[19px]" />
            </span>
            <span
              className={`text-[10px] font-medium tracking-tight ${
                active ? 'text-[#3949AB] font-semibold' : 'text-[#747B96]'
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
              accountSheetOpen ? 'bg-[#EEF0FF] text-[#3949AB]' : 'text-[#747B96]'
            }`}
          >
            <User className="h-[19px] w-[19px]" />
          </span>
          <span className="text-[10px] font-medium tracking-tight text-[#747B96]">Account</span>
        </button>
      </nav>

      {/* Mobile Account / Workspace Bottom Sheet */}
      {accountSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#171B3B]/45 backdrop-blur-[2px] lg:hidden"
          onClick={() => setAccountSheetOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-t-3xl bg-white px-5 pb-8 pt-3 shadow-2xl animate-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#E5E8F2]" />
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-[var(--font-display)] text-base font-bold text-[#171B3B]">
                {currentUser ? currentUser.fullName : 'Zex Store Account'}
              </h2>
              <button
                type="button"
                onClick={() => setAccountSheetOpen(false)}
                className="rounded-full p-1.5 text-[#747B96] hover:bg-[#F5F6FC]"
                aria-label="Close sheet"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              {[
                { label: 'Developer Studio', Icon: LayoutDashboard, action: () => navigate({ page: 'dashboard', tab: 'overview' }) },
                { label: 'Upload APK', Icon: Upload, action: () => navigate({ page: 'dashboard', tab: 'upload' }) },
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
                  className="flex w-full items-center justify-between rounded-2xl border border-[#E5E8F2] px-4 py-3 text-sm font-medium text-[#171B3B] active:bg-[#F5F6FC]"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-[#3949AB]" />
                    {label}
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#B7BBD8]" />
                </button>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-[#E5E8F2]">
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
