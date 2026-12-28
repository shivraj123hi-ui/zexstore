import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  authPersistenceReady,
  db,
  getStorageClient,
  googleProvider,
  logFirestoreError,
  safeExternalUrl,
  withTimeout,
} from '../lib/firebase';
import { DEFAULT_MONETIZATION, SEED_CATEGORIES, generateSha256Sample } from '../data/seedData';
import {
  ActivityEvent,
  AppItem,
  AppPermission,
  AppReport,
  AppReview,
  AppScreenshotSpec,
  CategoryItem,
  MonetizationFlags,
  RouteView,
  SecurityStatus,
  ToastItem,
  UserAccount,
  UserRole,
} from '../types/store';

function routeToHash(route: RouteView): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'explore': {
      const params = new URLSearchParams();
      if (route.category) params.set('cat', route.category);
      if (route.query) params.set('q', route.query);
      if (route.sort) params.set('sort', route.sort);
      const qs = params.toString();
      return qs ? `#/explore?${qs}` : '#/explore';
    }
    case 'categories':
      return '#/categories';
    case 'developers':
      return '#/developers';
    case 'app':
      return `#/app/${route.appId}`;
    case 'auth':
      return `#/auth/${route.mode}`;
    case 'dashboard':
      return route.editAppId
        ? `#/dashboard/${route.tab}?app=${route.editAppId}`
        : `#/dashboard/${route.tab}`;
    case 'admin':
      return `#/admin/${route.tab}`;
    case 'info':
      return `#/info/${route.section}`;
    case 'how-to-install':
      return '#/how-to-install';
  }
}

function hashToRoute(hash: string): RouteView {
  const clean = hash.replace(/^#/, '') || '/';
  const [path, qs] = clean.split('?');
  const parts = path.split('/').filter(Boolean);
  const params = new URLSearchParams(qs || '');

  if (parts.length === 0) return { page: 'home' };
  if (parts[0] === 'explore') {
    const rawSort = params.get('sort');
    const sort =
      rawSort === 'popular' || rawSort === 'latest' || rawSort === 'rated' || rawSort === 'name'
        ? rawSort
        : undefined;
    return {
      page: 'explore',
      category: params.get('cat') || undefined,
      query: params.get('q') || undefined,
      sort,
    };
  }
  if (parts[0] === 'categories') return { page: 'categories' };
  if (parts[0] === 'developers') return { page: 'developers' };
  if (parts[0] === 'app' && parts[1]) return { page: 'app', appId: parts[1] };
  if (parts[0] === 'auth') {
    const mode = parts[1] as string;
    const valid = ['login', 'signup', 'verify-email', 'forgot-password', 'reset-password', 'verify-success'];
    return { page: 'auth', mode: (valid.includes(mode) ? mode : 'login') as any };
  }
  if (parts[0] === 'dashboard') {
    const valid = ['overview', 'apps', 'upload', 'downloads', 'analytics', 'profile', 'settings'];
    const tab = (valid.includes(parts[1]) ? parts[1] : 'overview') as any;
    return { page: 'dashboard', tab, editAppId: params.get('app') || undefined };
  }
  if (parts[0] === 'admin') {
    const valid = ['overview', 'applications', 'pending', 'developers', 'users', 'categories', 'reports', 'analytics', 'settings'];
    const tab = (valid.includes(parts[1]) ? parts[1] : 'overview') as any;
    return { page: 'admin', tab };
  }
  if (parts[0] === 'info') {
    const valid = ['about', 'help', 'contact', 'terms', 'privacy'];
    const section = (valid.includes(parts[1]) ? parts[1] : 'about') as any;
    return { page: 'info', section };
  }
  if (parts[0] === 'how-to-install') return { page: 'how-to-install' };
  return { page: 'home' };
}

function formatTs(val: any): string {
  if (!val) return new Date().toISOString().slice(0, 10);
  if (typeof val === 'string') return val.slice(0, 10);
  if (typeof val.toDate === 'function') return val.toDate().toISOString().slice(0, 10);
  return new Date().toISOString().slice(0, 10);
}

function makeInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'ZS'
  );
}

function mapDocToApp(id: string, d: any): AppItem {
  const createdStr = formatTs(d.createdAt);
  const updatedStr = formatTs(d.updatedAt);
  return {
    id,
    name: d.name || 'Untitled App',
    slug: d.slug || id,
    shortDescription: d.shortDescription || '',
    fullDescription: d.fullDescription || '',
    category: d.category || 'Tools',
    iconUrl: safeExternalUrl(d.iconUrl),
    iconVectorKey: d.iconVectorKey || 'habitgrid',
    developerId: d.developerId || '',
    developerName: d.developerName || 'Independent Developer',
    developerWebsite: safeExternalUrl(d.developerWebsite),
    packageName: d.packageName || 'com.example.app',
    versionName: d.versionName || '1.0.0',
    versionCode: Number(d.versionCode || 1),
    minAndroid: d.minAndroid || 'Android 10+',
    apkSizeMB: Number(d.apkSizeMB || 0),
    apkFileName: d.apkFileName || 'app.apk',
    apkDownloadUrl: safeExternalUrl(d.apkDownloadUrl),
    apkStoragePath: d.apkStoragePath || undefined,
    sha256: d.sha256 || '',
    status: d.status || 'pending',
    securityStatus: d.securityStatus || 'pending_scan',
    rejectionReason: d.rejectionReason || undefined,
    featured: Boolean(d.featured),
    trending: Boolean(d.trending),
    popular: Boolean(d.trending || Number(d.downloads || 0) > 100),
    downloads: Number(d.downloads || 0),
    weeklyDownloads: [0, 0, 0, 0, 0, 0, Number(d.downloads || 0)],
    whatsNew: d.whatsNew || '',
    permissions: Array.isArray(d.permissions) ? d.permissions : [],
    screenshots: Array.isArray(d.screenshots) ? d.screenshots : [],
    versions: [
      {
        versionName: d.versionName || '1.0.0',
        versionCode: Number(d.versionCode || 1),
        sizeMB: Number(d.apkSizeMB || 0),
        releasedAt: updatedStr,
        notes: d.whatsNew || 'Release build',
        sha256: d.sha256 || '',
        apkDownloadUrl: d.apkDownloadUrl,
        apkFileName: d.apkFileName,
        status: d.status,
      },
    ],
    lastUpdated: updatedStr,
    publishedAt: createdStr,
    ownershipConfirmed: Boolean(d.ownershipConfirmed),
    tags: Array.isArray(d.tags)
      ? d.tags.filter((t: unknown): t is string => typeof t === 'string' && t.trim().length > 0).slice(0, 5)
      : undefined,
    safetyNote: typeof d.safetyNote === 'string' && d.safetyNote.trim() ? d.safetyNote.trim() : undefined,
    privacyPolicyUrl: safeExternalUrl(d.privacyPolicyUrl),
    supportEmail: typeof d.supportEmail === 'string' && d.supportEmail.trim() ? d.supportEmail.trim() : undefined,
  };
}

function formatFirebaseAuthError(err: any): string {
  const code = err?.code || '';
  if (code === 'auth/operation-not-allowed') {
    return 'Email/Password login is not enabled in Firebase Console yet. Enable it under Authentication -> Sign-in method, or use Sign in with Google.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Invalid email or password. Please check your credentials and try again.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists.';
  }
  if (code === 'auth/weak-password') {
    return 'Password should be at least 6 characters.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Sign-in window was closed before completing authentication.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  return err?.message || 'Authentication failed. Please try again.';
}

export interface SubmitAppPayload {
  id?: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  packageName: string;
  versionName: string;
  versionCode: number;
  minAndroid: string;
  apkSizeMB: number;
  apkFileName: string;
  apkDownloadUrl?: string;
  apkStoragePath?: string;
  sha256: string;
  whatsNew: string;
  permissions: AppPermission[];
  developerName: string;
  developerEmail?: string;
  developerWebsite?: string;
  iconUrl?: string;
  iconVectorKey?: AppItem['iconVectorKey'];
  screenshots: AppScreenshotSpec[];
  ownershipConfirmed: boolean;
  tags?: string[];
  safetyNote?: string;
  privacyPolicyUrl?: string;
  supportEmail?: string;
}

interface StoreContextValue {
  route: RouteView;
  navigate: (next: RouteView, options?: { replace?: boolean }) => void;
  bootLoading: boolean;
  catalogLoading: boolean;
  loadError: string | null;
  authReady: boolean;
  isAdmin: boolean;
  users: UserAccount[];
  apps: AppItem[];
  categories: CategoryItem[];
  reviews: AppReview[];
  reports: AppReport[];
  activities: ActivityEvent[];
  monetization: MonetizationFlags;
  currentUser: UserAccount | null;
  pendingVerifyEmail: string | null;
  resetEmail: string | null;
  toasts: ToastItem[];
  notify: (type: ToastItem['type'], title: string, message?: string) => void;
  dismissToast: (id: string) => void;
  refreshData: () => Promise<void>;
  retryInitialLoad: () => Promise<void>;
  // Auth
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string; user?: UserAccount }>;
  loginWithGoogle: () => Promise<{ ok: boolean; error?: string; user?: UserAccount }>;
  demoLogin: (role: 'developer' | 'admin') => Promise<void>;
  signup: (data: { fullName: string; username: string; email: string; password: string }) => Promise<{
    ok: boolean;
    error?: string;
  }>;
  verifyPendingEmail: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>;
  completePasswordReset: (newPassword: string) => Promise<void>;
  logout: () => Promise<void>;
  updateCurrentProfile: (updates: Partial<Pick<UserAccount, 'fullName' | 'studioName' | 'bio' | 'website' | 'country'>>) => Promise<void>;
  // Storage Upload
  uploadApkToStorage: (file: File, appId: string, onProgress: (pct: number) => void) => Promise<{ url: string; path: string }>;
  uploadIconToStorage: (file: File, appId: string) => Promise<string>;
  // Apps
  submitNewApp: (payload: SubmitAppPayload) => Promise<AppItem>;
  uploadAppVersion: (appId: string, versionName: string, versionCode: number, sizeMB: number, notes: string) => Promise<void>;
  updateAppDetails: (appId: string, updates: Partial<Pick<AppItem, 'name' | 'shortDescription' | 'fullDescription' | 'category' | 'whatsNew'>>) => Promise<void>;
  unpublishApp: (appId: string) => Promise<void>;
  resubmitApp: (appId: string) => Promise<void>;
  deleteApp: (appId: string) => Promise<void>;
  recordDownload: (appId: string) => Promise<void>;
  // Moderation
  approveApp: (appId: string) => Promise<void>;
  rejectApp: (appId: string, reason: string) => Promise<void>;
  suspendApp: (appId: string, reason?: string) => Promise<void>;
  updateSecurityStatus: (appId: string, securityStatus: SecurityStatus) => Promise<void>;
  toggleFeaturedApp: (appId: string) => Promise<void>;
  // Reviews
  addReview: (appId: string, rating: number, title: string, comment: string) => Promise<{ ok: boolean; error?: string }>;
  deleteReview: (reviewId: string) => Promise<void>;
  getAppRating: (appId: string) => { avg: number; count: number };
  // Reports
  submitReport: (appId: string, reason: AppReport['reason'], details: string, reporterEmail: string) => Promise<{ ok: boolean; error?: string }>;
  updateReportStatus: (reportId: string, status: AppReport['status'], note?: string) => Promise<void>;
  // Users
  toggleUserSuspend: (userId: string) => Promise<void>;
  changeUserRole: (userId: string, role: UserRole) => Promise<void>;
  // Categories
  addCategory: (name: string, description: string) => Promise<{ ok: boolean; error?: string }>;
  toggleCategoryVisibility: (categoryId: string) => Promise<void>;
  updateCategory: (categoryId: string, name: string, description: string) => Promise<void>;
  // Settings
  toggleMonetizationFlag: (key: keyof MonetizationFlags) => Promise<void>;
  seedInitialCategoriesAndSettings: () => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<RouteView>(() =>
    window.location.hash
      ? hashToRoute(window.location.hash)
      : window.location.pathname === '/how-to-install'
      ? { page: 'how-to-install' }
      : { page: 'home' }
  );
  const [bootLoading, setBootLoading] = useState(true);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [users, setUsers] = useState<UserAccount[]>([]);
  const [apps, setApps] = useState<AppItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>(SEED_CATEGORIES);
  const [reviews, setReviews] = useState<AppReview[]>([]);
  const [reports, setReports] = useState<AppReport[]>([]);
  const [activities, setActivities] = useState<ActivityEvent[]>([]);
  const [monetization, setMonetization] = useState<MonetizationFlags>(DEFAULT_MONETIZATION);

  const [pendingVerifyEmail, setPendingVerifyEmail] = useState<string | null>(null);
  const [resetEmail, setResetEmail] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const onHash = () => setRoute(hashToRoute(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((type: ToastItem['type'], title: string, message?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const navigate = useCallback((next: RouteView, options?: { replace?: boolean }) => {
    setRoute(next);
    const nextHash = routeToHash(next);
    if (window.location.hash !== nextHash) {
      if (options?.replace) {
        const baseUrl = window.location.href.split('#')[0];
        window.history.replaceState(null, '', `${baseUrl}${nextHash}`);
      } else {
        window.location.hash = nextHash;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const loadDeferredPublicData = useCallback(async () => {
    const [revResult, settingsResult] = await Promise.allSettled([
      withTimeout(getDocs(query(collection(db, 'reviews'), limit(100))), 8000, 'Reviews timed out'),
      withTimeout(getDoc(doc(db, 'admin_settings', 'global')), 8000, 'Settings timed out'),
    ]);

    if (revResult.status === 'fulfilled') {
      setReviews(
        revResult.value.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            appId: data.appId,
            userId: data.userId,
            userName: data.userName,
            rating: Number(data.rating || 5),
            title: data.title || '',
            comment: data.comment || '',
            version: data.version || '1.0.0',
            createdAt: formatTs(data.createdAt),
          };
        })
      );
    }

    if (settingsResult.status === 'fulfilled' && settingsResult.value.exists()) {
      const s = settingsResult.value.data();
      setMonetization({
        sponsoredApps: Boolean(s.sponsoredApps),
        featuredListings: Boolean(s.featuredListings),
        developerPro: Boolean(s.developerPro),
        advancedAnalytics: Boolean(s.premiumAnalytics),
        optionalAdvertising: Boolean(s.optionalAdvertising),
      });
    }
  }, []);

  const loadPublicCatalog = useCallback(async (opts?: { includeDeferred?: boolean }) => {
    setCatalogLoading(true);
    setLoadError(null);

    const [catResult, pubResult] = await Promise.allSettled([
      withTimeout(getDocs(query(collection(db, 'categories'), limit(30))), 8000, 'Categories request timed out'),
      withTimeout(
        getDocs(query(collection(db, 'applications'), where('status', '==', 'published'), limit(60))),
        8000,
        'Applications request timed out'
      ),
    ]);

    if (catResult.status === 'fulfilled' && !catResult.value.empty) {
      setCategories(
        catResult.value.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CategoryItem, 'id'>),
        }))
      );
    } else if (catResult.status === 'fulfilled') {
      setCategories(SEED_CATEGORIES);
    } else {
      setCategories((prev) => (prev.length > 0 ? prev : SEED_CATEGORIES));
    }

    if (pubResult.status === 'fulfilled') {
      const pubApps = pubResult.value.docs.map((d) => mapDocToApp(d.id, d.data()));
      setApps((prev) => {
        const merged = new Map<string, AppItem>();
        prev.forEach((a) => {
          if (a.status !== 'published') merged.set(a.id, a);
        });
        pubApps.forEach((a) => merged.set(a.id, a));
        return Array.from(merged.values());
      });
      setLoadError(null);
    } else {
      const rawMsg =
        pubResult.reason instanceof Error ? pubResult.reason.message : String(pubResult.reason);
      const errMsg = rawMsg.includes('timed out')
        ? 'Loading apps timed out. Please check your connection and try again.'
        : rawMsg.includes('permission-denied') || rawMsg.includes('Missing or insufficient permissions')
        ? 'Database access denied. Check your Firestore security rules for zexstore-da697.'
        : 'Unable to load apps right now. Please try again.';
      console.warn('Failed loading public applications:', pubResult.reason);
      setLoadError(errMsg);
    }

    setCatalogLoading(false);

    if (opts?.includeDeferred !== false) {
      void loadDeferredPublicData();
    }
  }, [loadDeferredPublicData]);

  const loadRoleData = useCallback(async (uid: string, adminFlag: boolean) => {
    try {
      const devQuery = adminFlag
        ? query(collection(db, 'applications'), limit(100))
        : query(collection(db, 'applications'), where('developerId', '==', uid), limit(50));
      const snap = await getDocs(devQuery);
      const roleApps = snap.docs.map((d) => mapDocToApp(d.id, d.data()));
      setApps((prev) => {
        const merged = new Map<string, AppItem>();
        prev.forEach((a) => {
          if (a.status === 'published') merged.set(a.id, a);
        });
        roleApps.forEach((a) => merged.set(a.id, a));
        return Array.from(merged.values());
      });
    } catch (err) {
      console.error('Role app query error:', err);
    }

    if (adminFlag) {
      try {
        const uSnap = await getDocs(query(collection(db, 'users'), limit(100)));
        setUsers(
          uSnap.docs.map((d) => {
            const u = d.data();
            return {
              id: d.id,
              fullName: u.fullName || 'User',
              username: u.username || 'user',
              email: u.email || '',
              role: u.role || 'developer',
              verified: Boolean(u.verified),
              suspended: Boolean(u.suspended),
              country: u.country || undefined,
              joinedAt: formatTs(u.createdAt),
              avatarInitials: makeInitials(u.fullName || u.email || 'ZS'),
              avatarTone: u.role === 'admin' ? '#171B3B' : '#3949AB',
            };
          })
        );
      } catch {
        // Ignore if denied
      }

      try {
        const repSnap = await getDocs(
          query(collection(db, 'reports'), orderBy('createdAt', 'desc'), limit(100))
        );
        setReports(
          repSnap.docs.map((d) => {
            const r = d.data();
            return {
              id: d.id,
              appId: r.appId,
              appName: r.appName,
              reporterEmail: r.reporterEmail,
              reason: r.reason,
              details: r.details,
              status: r.status || 'open',
              resolutionNote: r.resolutionNote || undefined,
              createdAt: formatTs(r.createdAt),
            };
          })
        );
      } catch {
        // Ignore if denied
      }
    }
  }, []);

  const checkIsVerifiedAdmin = useCallback(async (uid: string, email: string | null, emailVerified: boolean) => {
    if (email === ADMIN_EMAIL && emailVerified) return true;
    try {
      const adminSnap = await getDoc(doc(db, 'admins', uid));
      return adminSnap.exists();
    } catch {
      return false;
    }
  }, []);

  const refreshData = useCallback(async () => {
    await loadPublicCatalog();
    if (auth.currentUser) {
      const adminFlag = await checkIsVerifiedAdmin(
        auth.currentUser.uid,
        auth.currentUser.email,
        auth.currentUser.emailVerified
      );
      setIsAdmin(adminFlag);
      await loadRoleData(auth.currentUser.uid, adminFlag);
    }
  }, [loadPublicCatalog, loadRoleData, checkIsVerifiedAdmin]);

  const retryInitialLoad = useCallback(async () => {
    setLoadError(null);
    await loadPublicCatalog({ includeDeferred: true });
    if (auth.currentUser) {
      const adminFlag = await checkIsVerifiedAdmin(
        auth.currentUser.uid,
        auth.currentUser.email,
        auth.currentUser.emailVerified
      );
      setIsAdmin(adminFlag);
      void loadRoleData(auth.currentUser.uid, adminFlag);
    }
  }, [loadPublicCatalog, loadRoleData, checkIsVerifiedAdmin]);

  // Fast, parallel initial boot with 8-second hard timeout (never blocks endlessly)
  useEffect(() => {
    let active = true;
    const hardTimeoutId = window.setTimeout(() => {
      if (!active) return;
      setBootLoading(false);
      setAuthReady(true);
    }, 8000);

    (async () => {
      try {
        await loadPublicCatalog({ includeDeferred: true });
      } finally {
        if (active) {
          setBootLoading(false);
        }
      }
    })();

    let unsub: (() => void) | null = null;

    (async () => {
      await authPersistenceReady;
      if (!active) return;

      unsub = onAuthStateChanged(auth, async (fbUser) => {
        if (!active) return;
        if (!fbUser) {
          setCurrentUser(null);
          setIsAdmin(false);
          setAuthReady(true);
          return;
        }

        const rawName = (fbUser.displayName || fbUser.email?.split('@')[0] || 'Developer').trim().slice(0, 100);
        const rawUser = (fbUser.email?.split('@')[0] || 'developer')
          .replace(/[^a-zA-Z0-9_-]/g, '_')
          .slice(0, 36);
        const safeUsername = rawUser.length >= 2 ? rawUser : `${rawUser || 'u'}_dev`;

        let userAccount: UserAccount = {
          id: fbUser.uid,
          fullName: rawName || 'Developer',
          username: safeUsername,
          email: fbUser.email || '',
          role: 'developer',
          verified: fbUser.emailVerified,
          suspended: false,
          studioName: rawName || 'Independent Studio',
          bio: '',
          joinedAt: new Date().toISOString().slice(0, 10),
          avatarInitials: makeInitials(rawName || fbUser.email || 'ZS'),
          avatarTone: '#3949AB',
        };

        // Run admin check and user profile read in parallel with timeout
        const userRef = doc(db, 'users', fbUser.uid);
        const [adminRes, userRes] = await Promise.allSettled([
          withTimeout(checkIsVerifiedAdmin(fbUser.uid, fbUser.email, fbUser.emailVerified), 6000),
          withTimeout(getDoc(userRef), 6000),
        ]);

        const adminFlag = adminRes.status === 'fulfilled' ? adminRes.value : false;
        userAccount.role = adminFlag ? 'admin' : 'developer';
        userAccount.avatarTone = adminFlag ? '#171B3B' : '#3949AB';

        if (userRes.status === 'fulfilled') {
          const snap = userRes.value;
          if (snap.exists()) {
            const d = snap.data();
            userAccount = {
              ...userAccount,
              fullName: d.fullName || userAccount.fullName,
              username: d.username || userAccount.username,
              role: adminFlag ? 'admin' : d.role === 'user' ? 'user' : 'developer',
              verified: fbUser.emailVerified || Boolean(d.verified),
              suspended: Boolean(d.suspended),
              country: d.country || undefined,
              joinedAt: formatTs(d.createdAt),
              avatarInitials: makeInitials(d.fullName || userAccount.fullName),
            };
          } else {
            // Create missing user doc in the background without blocking authReady
            void setDoc(userRef, {
              uid: fbUser.uid,
              fullName: userAccount.fullName,
              username: userAccount.username,
              email: userAccount.email,
              role: 'developer',
              verified: fbUser.emailVerified,
              suspended: false,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            }).catch((err) => console.error('User profile sync error:', err));
          }
        }

        if (!active) return;
        setCurrentUser(userAccount);
        setIsAdmin(adminFlag);
        setAuthReady(true);

        // Non-essential enrichment (developer profile & role-specific lists) loads in background
        void (async () => {
          try {
            const devRef = doc(db, 'developers', fbUser.uid);
            const devSnap = await withTimeout(getDoc(devRef), 6000);
            if (!active) return;
            if (devSnap.exists()) {
              const dd = devSnap.data();
              setCurrentUser((prev) =>
                prev && prev.id === fbUser.uid
                  ? {
                      ...prev,
                      studioName: dd.studioName || prev.studioName,
                      bio: dd.bio || '',
                      website: dd.website || '',
                    }
                  : prev
              );
            } else {
              void setDoc(devRef, {
                uid: fbUser.uid,
                studioName: (userAccount.studioName || userAccount.fullName).slice(0, 100),
                bio: '',
                verified: false,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              }).catch(() => {});
            }
          } catch {
            // Ignore non-fatal dev profile read
          }
        })();

        void loadRoleData(fbUser.uid, adminFlag);
      });
    })();

    return () => {
      active = false;
      window.clearTimeout(hardTimeoutId);
      if (unsub) unsub();
    };
  }, [loadPublicCatalog, loadRoleData, checkIsVerifiedAdmin]);

  // ---------- Auth Actions ----------
  const login = useCallback(
    async (email: string, password: string) => {
      try {
        await authPersistenceReady;
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        const adminFlag = await checkIsVerifiedAdmin(
          cred.user.uid,
          cred.user.email,
          cred.user.emailVerified
        );
        setPendingVerifyEmail(null);
        setIsAdmin(adminFlag);
        notify('success', 'Signed in to Zex Store', adminFlag ? 'Admin access granted.' : 'Welcome back.');
        const acc: UserAccount = {
          id: cred.user.uid,
          fullName: cred.user.displayName || email.split('@')[0],
          username: email.split('@')[0],
          email: cred.user.email || email,
          role: adminFlag ? 'admin' : 'developer',
          verified: cred.user.emailVerified,
          suspended: false,
          joinedAt: new Date().toISOString().slice(0, 10),
          avatarInitials: makeInitials(cred.user.displayName || email),
          avatarTone: adminFlag ? '#171B3B' : '#3949AB',
        };
        setCurrentUser((prev) => (prev?.id === acc.id ? prev : acc));
        return { ok: true, user: acc };
      } catch (err) {
        return { ok: false, error: formatFirebaseAuthError(err) };
      }
    },
    [notify, checkIsVerifiedAdmin]
  );

  const loginWithGoogle = useCallback(async () => {
    try {
      await authPersistenceReady;
      const cred = await signInWithPopup(auth, googleProvider);
      const adminFlag = await checkIsVerifiedAdmin(
        cred.user.uid,
        cred.user.email,
        cred.user.emailVerified
      );
      setPendingVerifyEmail(null);
      setIsAdmin(adminFlag);
      notify('success', `Welcome, ${cred.user.displayName || 'Developer'}`, 'Signed in with Google.');
      const acc: UserAccount = {
        id: cred.user.uid,
        fullName: cred.user.displayName || 'Developer',
        username: (cred.user.email?.split('@')[0] || 'dev').replace(/[^a-zA-Z0-9_-]/g, '_'),
        email: cred.user.email || '',
        role: adminFlag ? 'admin' : 'developer',
        verified: cred.user.emailVerified,
        suspended: false,
        joinedAt: new Date().toISOString().slice(0, 10),
        avatarInitials: makeInitials(cred.user.displayName || 'ZS'),
        avatarTone: adminFlag ? '#171B3B' : '#3949AB',
      };
      setCurrentUser((prev) => (prev?.id === acc.id ? prev : acc));
      return { ok: true, user: acc };
    } catch (err) {
      return { ok: false, error: formatFirebaseAuthError(err) };
    }
  }, [notify, checkIsVerifiedAdmin]);

  const demoLogin = useCallback(
    async (_role: 'developer' | 'admin') => {
      const res = await loginWithGoogle();
      if (res.ok) {
        if (res.user?.role === 'admin' && _role === 'admin') {
          navigate({ page: 'admin', tab: 'overview' }, { replace: true });
        } else {
          navigate({ page: 'dashboard', tab: 'overview' }, { replace: true });
        }
      } else if (res.error) {
        notify('error', 'Sign-in cancelled', res.error);
      }
    },
    [loginWithGoogle, navigate, notify]
  );

  const signup = useCallback(
    async (data: { fullName: string; username: string; email: string; password: string }) => {
      try {
        await authPersistenceReady;
        const cred = await createUserWithEmailAndPassword(auth, data.email.trim(), data.password);
        const safeFullName = (data.fullName.trim() || data.email.trim().split('@')[0] || 'Developer').slice(0, 100);
        const rawUser = data.username.trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 36);
        const cleanUser = rawUser.length >= 2 ? rawUser : `${rawUser || 'u'}_dev`;
        await updateProfile(cred.user, { displayName: safeFullName });

        // Avoid race condition with onAuthStateChanged by checking existence first
        const userRef = doc(db, 'users', cred.user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          await updateDoc(userRef, {
            fullName: safeFullName,
            username: cleanUser,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(userRef, {
            uid: cred.user.uid,
            fullName: safeFullName,
            username: cleanUser,
            email: data.email.trim().toLowerCase(),
            role: 'developer',
            verified: false,
            suspended: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        const devRef = doc(db, 'developers', cred.user.uid);
        const devSnap = await getDoc(devRef);
        if (!devSnap.exists()) {
          await setDoc(devRef, {
            uid: cred.user.uid,
            studioName: safeFullName,
            bio: '',
            verified: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        await sendEmailVerification(cred.user);
        setPendingVerifyEmail(data.email.trim().toLowerCase());
        notify('success', 'Verification email sent', 'Please confirm your email address.');
        return { ok: true };
      } catch (err) {
        return { ok: false, error: formatFirebaseAuthError(err) };
      }
    },
    [notify]
  );

  const verifyPendingEmail = useCallback(async () => {
    if (!auth.currentUser) {
      notify('error', 'Sign in required', 'Please sign in first to check verification status.');
      return;
    }
    try {
      await auth.currentUser.reload();
      if (auth.currentUser.emailVerified) {
        await auth.currentUser.getIdToken(true);
        try {
          await updateDoc(doc(db, 'users', auth.currentUser.uid), {
            verified: true,
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Non-fatal if doc is syncing
        }
        const adminFlag = await checkIsVerifiedAdmin(
          auth.currentUser.uid,
          auth.currentUser.email,
          true
        );
        setCurrentUser((prev) =>
          prev ? { ...prev, verified: true, role: adminFlag ? 'admin' : prev.role } : prev
        );
        setIsAdmin(adminFlag);
        setPendingVerifyEmail(null);
        notify('success', 'Email verified', 'Your developer account is ready.');
        navigate({ page: 'auth', mode: 'verify-success' }, { replace: true });
      } else {
        notify('info', 'Not verified yet', 'Click the link in your inbox, then tap check again.');
      }
    } catch (err) {
      notify('error', 'Verification check failed', formatFirebaseAuthError(err));
    }
  }, [navigate, notify, checkIsVerifiedAdmin]);

  const requestPasswordReset = useCallback(
    async (email: string) => {
      try {
        await sendPasswordResetEmail(auth, email.trim());
        setResetEmail(email.trim().toLowerCase());
        notify('success', 'Reset link sent', `Check ${email} for instructions.`);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: formatFirebaseAuthError(err) };
      }
    },
    [notify]
  );

  const completePasswordReset = useCallback(async () => {
    setResetEmail(null);
    notify('info', 'Use the link sent to your email to finish resetting your password.');
    navigate({ page: 'auth', mode: 'login' });
  }, [navigate, notify]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setCurrentUser(null);
    setIsAdmin(false);
    setPendingVerifyEmail(null);
    setUsers([]);
    setReports([]);
    setApps((prev) => prev.filter((a) => a.status === 'published'));
    notify('info', 'Signed out');
    navigate({ page: 'home' }, { replace: true });
  }, [navigate, notify]);

  const updateCurrentProfile = useCallback(
    async (updates: Partial<Pick<UserAccount, 'fullName' | 'studioName' | 'bio' | 'website' | 'country'>>) => {
      const uid = auth.currentUser?.uid;
      if (!uid) {
        notify('error', 'Sign in required', 'Please sign in to update your profile.');
        return;
      }
      const cleanName = updates.fullName?.trim();
      const cleanStudio = updates.studioName?.trim();
      const cleanBio = (updates.bio ?? '').trim().slice(0, 600);
      const rawWebsite = (updates.website ?? '').trim();
      const cleanWebsite = rawWebsite ? safeExternalUrl(rawWebsite) : '';
      if (rawWebsite && !cleanWebsite) {
        notify('error', 'Invalid website URL', 'Website must start with http:// or https://');
        return;
      }
      if (cleanName !== undefined && cleanName.length < 1) {
        notify('error', 'Name required', 'Full name cannot be empty.');
        return;
      }
      if (cleanStudio !== undefined && cleanStudio.length < 1) {
        notify('error', 'Studio name required', 'Studio / Publisher name cannot be empty.');
        return;
      }
      try {
        if (cleanName || updates.country !== undefined) {
          await updateDoc(doc(db, 'users', uid), {
            ...(cleanName ? { fullName: cleanName.slice(0, 100) } : {}),
            ...(updates.country !== undefined ? { country: updates.country.trim().slice(0, 80) } : {}),
            updatedAt: serverTimestamp(),
          });
        }
        const devRef = doc(db, 'developers', uid);
        const devSnap = await getDoc(devRef);
        if (devSnap.exists()) {
          await updateDoc(devRef, {
            ...(cleanStudio ? { studioName: cleanStudio.slice(0, 100) } : {}),
            ...(updates.bio !== undefined ? { bio: cleanBio } : {}),
            ...(updates.website !== undefined ? { website: cleanWebsite || '' } : {}),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(devRef, {
            uid,
            studioName: (cleanStudio || currentUser?.fullName || 'Independent Studio').slice(0, 100),
            bio: cleanBio,
            ...(cleanWebsite ? { website: cleanWebsite } : {}),
            verified: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        setCurrentUser((prev) =>
          prev
            ? {
                ...prev,
                ...(cleanName ? { fullName: cleanName, avatarInitials: makeInitials(cleanName) } : {}),
                ...(cleanStudio ? { studioName: cleanStudio } : {}),
                ...(updates.bio !== undefined ? { bio: cleanBio } : {}),
                ...(updates.website !== undefined ? { website: cleanWebsite || '' } : {}),
                ...(updates.country !== undefined ? { country: updates.country } : {}),
              }
            : prev
        );
        notify('success', 'Profile saved');
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
        notify('error', 'Could not save profile', 'Please check your input and try again.');
      }
    },
    [currentUser, notify]
  );

  // ---------- Storage Upload (lazy-loaded) ----------
  const uploadApkToStorage = useCallback(
    async (file: File, appId: string, onProgress: (pct: number) => void) => {
      const uid = auth.currentUser?.uid;
      if (!uid) throw new Error('Please sign in to upload APK files.');
      const { storage, ref, uploadBytesResumable, getDownloadURL } = await getStorageClient();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `apks/${uid}/${appId}/${safeName}`;
      const storageRef = ref(storage, path);
      return new Promise<{ url: string; path: string }>((resolve, reject) => {
        const task = uploadBytesResumable(storageRef, file, {
          contentType: 'application/vnd.android.package-archive',
        });
        task.on(
          'state_changed',
          (snap) => {
            const pct = Math.round((snap.bytesTransferred / snap.totalBytes) * 100);
            onProgress(pct);
          },
          (err) => reject(err),
          async () => {
            try {
              const url = await getDownloadURL(task.snapshot.ref);
              resolve({ url, path });
            } catch (err) {
              reject(err);
            }
          }
        );
      });
    },
    []
  );

  const uploadIconToStorage = useCallback(async (file: File, appId: string) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Sign in required.');
    const { storage, ref, uploadBytesResumable, getDownloadURL } = await getStorageClient();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storageRef = ref(storage, `media/${uid}/${appId}/${safeName}`);
    return new Promise<string>((resolve, reject) => {
      const task = uploadBytesResumable(storageRef, file, {
        contentType: file.type || 'image/png',
      });
      task.on(
        'state_changed',
        undefined,
        (err) => reject(err),
        async () => {
          try {
            const url = await getDownloadURL(task.snapshot.ref);
            resolve(url);
          } catch (err) {
            reject(err);
          }
        }
      );
    });
  }, []);

  // ---------- App CRUD ----------
  const submitNewApp = useCallback(
    async (payload: SubmitAppPayload): Promise<AppItem> => {
      const uid = auth.currentUser?.uid;
      if (!uid) {
        notify('error', 'Login required', 'Please sign in as a developer before publishing.');
        throw new Error('Authentication required');
      }
      const id = payload.id && /^[a-zA-Z0-9_-]+$/.test(payload.id) ? payload.id : `app_${Date.now()}`;
      const slug =
        payload.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 100) || id;
      const safeWebsite = safeExternalUrl(payload.developerWebsite);
      const safeApkUrl = safeExternalUrl(payload.apkDownloadUrl);
      const safeIconUrl = safeExternalUrl(payload.iconUrl);
      const safePrivacyUrl = safeExternalUrl(payload.privacyPolicyUrl);
      const safeSupportEmail = payload.supportEmail?.trim().slice(0, 200);
      const safeSafetyNote = payload.safetyNote?.trim().slice(0, 200);
      const safeTags = Array.isArray(payload.tags)
        ? Array.from(new Set(payload.tags.map((t) => t.trim().slice(0, 32)).filter(Boolean))).slice(0, 5)
        : [];
      const safeVerCode = Math.max(1, Math.floor(Number(payload.versionCode) || 1));
      const safeSizeMB = Math.min(200, Math.max(0, Number(payload.apkSizeMB) || 0));
      const appDoc = {
        id,
        name: payload.name.trim().slice(0, 80),
        slug,
        shortDescription: payload.shortDescription.trim().slice(0, 180),
        fullDescription: payload.fullDescription.trim().slice(0, 4000),
        category: payload.category.trim().slice(0, 50),
        developerId: uid,
        developerName: (payload.developerName.trim() || currentUser?.studioName || 'Independent Developer').slice(0, 100),
        ...(safeWebsite ? { developerWebsite: safeWebsite } : {}),
        packageName: payload.packageName.trim().slice(0, 150),
        versionName: payload.versionName.trim().slice(0, 32),
        versionCode: safeVerCode,
        minAndroid: payload.minAndroid.trim().slice(0, 32),
        apkSizeMB: safeSizeMB,
        apkFileName: payload.apkFileName.slice(0, 180),
        ...(safeApkUrl ? { apkDownloadUrl: safeApkUrl } : {}),
        ...(payload.apkStoragePath ? { apkStoragePath: payload.apkStoragePath.slice(0, 400) } : {}),
        sha256: (payload.sha256 || generateSha256Sample(payload.apkFileName)).slice(0, 128),
        ...(safeIconUrl ? { iconUrl: safeIconUrl } : {}),
        iconVectorKey: payload.iconVectorKey || 'habitgrid',
        status: 'pending',
        featured: false,
        trending: false,
        downloads: 0,
        whatsNew: (payload.whatsNew.trim() || 'Initial release.').slice(0, 1500),
        permissions: payload.permissions.slice(0, 30),
        screenshots: payload.screenshots.slice(0, 12),
        ...(safeTags.length > 0 ? { tags: safeTags } : {}),
        ...(safeSafetyNote ? { safetyNote: safeSafetyNote } : {}),
        ...(safePrivacyUrl ? { privacyPolicyUrl: safePrivacyUrl } : {}),
        ...(safeSupportEmail ? { supportEmail: safeSupportEmail } : {}),
        ownershipConfirmed: Boolean(payload.ownershipConfirmed),
        securityStatus: 'pending_scan',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'applications', id), appDoc);
        await setDoc(doc(db, 'app_versions', `ver_${Date.now()}`), {
          appId: id,
          developerId: uid,
          versionName: appDoc.versionName,
          versionCode: appDoc.versionCode,
          apkSizeMB: appDoc.apkSizeMB,
          apkFileName: appDoc.apkFileName,
          ...(safeApkUrl ? { apkDownloadUrl: safeApkUrl } : {}),
          sha256: appDoc.sha256,
          notes: appDoc.whatsNew,
          status: 'pending',
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        logFirestoreError(err, OperationType.CREATE, `applications/${id}`);
        const msg = 'Could not save app listing. Please verify all fields and try again.';
        notify('error', 'Submission failed', msg);
        throw new Error(msg);
      }

      const created = mapDocToApp(id, {
        ...appDoc,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      setApps((prev) => [created, ...prev]);
      setActivities((prev) => [
        {
          id: `act-${Date.now()}`,
          developerId: uid,
          type: 'uploaded',
          appId: id,
          appName: created.name,
          message: `Submitted ${created.name} v${created.versionName} for admin review`,
          timestamp: new Date().toLocaleString(),
        },
        ...prev,
      ]);
      notify('success', 'Submitted for review', `${created.name} is pending security verification.`);
      return created;
    },
    [currentUser, notify]
  );

  const uploadAppVersion = useCallback(
    async (appId: string, versionName: string, versionCode: number, sizeMB: number, notes: string) => {
      const target = apps.find((a) => a.id === appId);
      if (!target) return;
      const safeVerName = versionName.trim().slice(0, 32);
      const safeVerCode = Math.max(1, Math.floor(Number(versionCode) || 1));
      const safeSizeMB = Math.min(200, Math.max(0, Number(sizeMB) || 0));
      const safeNotes = (notes.trim() || 'Maintenance update.').slice(0, 1500);
      if (!safeVerName) {
        notify('error', 'Version name required');
        return;
      }
      const sha = generateSha256Sample(`${target.packageName}-${safeVerName}-${Date.now()}`);
      try {
        await updateDoc(doc(db, 'applications', appId), {
          versionName: safeVerName,
          versionCode: safeVerCode,
          apkSizeMB: safeSizeMB,
          apkFileName: `${target.slug}-v${safeVerName}.apk`.slice(0, 180),
          sha256: sha,
          whatsNew: safeNotes,
          status: 'pending',
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'app_versions', `ver_${Date.now()}`), {
          appId,
          developerId: target.developerId,
          versionName: safeVerName,
          versionCode: safeVerCode,
          apkSizeMB: safeSizeMB,
          apkFileName: `${target.slug}-v${safeVerName}.apk`.slice(0, 180),
          ...(target.apkDownloadUrl ? { apkDownloadUrl: target.apkDownloadUrl } : {}),
          sha256: sha,
          notes: safeNotes,
          status: 'pending',
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `applications/${appId}`);
        notify('error', 'Update failed', 'Could not submit this new version.');
        return;
      }
      setApps((prev) =>
        prev.map((a) =>
          a.id === appId
            ? {
                ...a,
                versionName: safeVerName,
                versionCode: safeVerCode,
                apkSizeMB: safeSizeMB,
                sha256: sha,
                whatsNew: safeNotes,
                status: 'pending',
                lastUpdated: new Date().toISOString().slice(0, 10),
                versions: [
                  {
                    versionName: safeVerName,
                    versionCode: safeVerCode,
                    sizeMB: safeSizeMB,
                    releasedAt: new Date().toISOString().slice(0, 10),
                    notes: safeNotes,
                    sha256: sha,
                    apkDownloadUrl: a.apkDownloadUrl,
                    apkFileName: `${target.slug}-v${safeVerName}.apk`,
                    status: 'pending',
                  },
                  ...a.versions,
                ],
              }
            : a
        )
      );
      notify('success', 'Update submitted', `${target.name} v${safeVerName} sent for review.`);
    },
    [apps, notify]
  );

  const updateAppDetails = useCallback(
    async (
      appId: string,
      updates: Partial<Pick<AppItem, 'name' | 'shortDescription' | 'fullDescription' | 'category' | 'whatsNew'>>
    ) => {
      const clean: Record<string, any> = {};
      if (updates.name !== undefined) {
        const n = updates.name.trim();
        if (n.length < 2 || n.length > 80) {
          notify('error', 'Invalid name', 'Application name must be between 2 and 80 characters.');
          return;
        }
        clean.name = n;
        clean.slug = n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100) || appId;
      }
      if (updates.shortDescription !== undefined) {
        const s = updates.shortDescription.trim();
        if (s.length < 5 || s.length > 180) {
          notify('error', 'Invalid summary', 'Short description must be between 5 and 180 characters.');
          return;
        }
        clean.shortDescription = s;
      }
      if (updates.fullDescription !== undefined) {
        const f = updates.fullDescription.trim();
        if (f.length < 10 || f.length > 4000) {
          notify('error', 'Invalid description', 'Full description must be between 10 and 4000 characters.');
          return;
        }
        clean.fullDescription = f;
      }
      if (updates.category !== undefined) clean.category = updates.category.trim().slice(0, 50);
      if (updates.whatsNew !== undefined) clean.whatsNew = updates.whatsNew.trim().slice(0, 1500);

      try {
        await updateDoc(doc(db, 'applications', appId), {
          ...clean,
          updatedAt: serverTimestamp(),
        });
        setApps((prev) => prev.map((a) => (a.id === appId ? { ...a, ...clean } : a)));
        notify('success', 'Changes saved');
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `applications/${appId}`);
        notify('error', 'Could not save changes', 'Please verify your fields and try again.');
      }
    },
    [notify]
  );

  const unpublishApp = useCallback(
    async (appId: string) => {
      try {
        await updateDoc(doc(db, 'applications', appId), {
          status: 'unpublished',
          updatedAt: serverTimestamp(),
        });
        setApps((prev) => prev.map((a) => (a.id === appId ? { ...a, status: 'unpublished' } : a)));
        notify('info', 'App unpublished', 'This app is no longer visible to visitors.');
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `applications/${appId}`);
        notify('error', 'Action failed', 'Could not unpublish this application.');
      }
    },
    [notify]
  );

  const resubmitApp = useCallback(
    async (appId: string) => {
      try {
        await updateDoc(doc(db, 'applications', appId), {
          status: 'pending',
          updatedAt: serverTimestamp(),
        });
        setApps((prev) => prev.map((a) => (a.id === appId ? { ...a, status: 'pending' } : a)));
        notify('success', 'Resubmitted for review');
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `applications/${appId}`);
        notify('error', 'Action failed', 'Could not resubmit this application.');
      }
    },
    [notify]
  );

  const deleteApp = useCallback(
    async (appId: string) => {
      try {
        await deleteDoc(doc(db, 'applications', appId));
        setApps((prev) => prev.filter((a) => a.id !== appId));
        notify('info', 'Application deleted');
      } catch (err) {
        logFirestoreError(err, OperationType.DELETE, `applications/${appId}`);
        notify('error', 'Delete failed', 'You do not have permission to delete this application.');
      }
    },
    [notify]
  );

  // ---------- DIRECT DOWNLOAD (NO LOGIN, NO CONFIRMATION) ----------
  const recordDownload = useCallback(
    async (appId: string) => {
      const target = apps.find((a) => a.id === appId);
      if (!target || target.status !== 'published') {
        notify('error', 'Download unavailable', 'Only approved and published APKs can be downloaded.');
        return;
      }

      // 1. Immediately start file download
      const safeUrl = safeExternalUrl(target.apkDownloadUrl);
      if (safeUrl) {
        const a = document.createElement('a');
        a.href = safeUrl;
        a.download = target.apkFileName;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } else {
        const receipt = [
          `Zex Store APK Package Info`,
          `Application: ${target.name}`,
          `Package: ${target.packageName}`,
          `Version: ${target.versionName} (${target.versionCode})`,
          `File: ${target.apkFileName}`,
          `Size: ${target.apkSizeMB} MB`,
          `SHA-256: ${target.sha256}`,
        ].join('\n');
        const blob = new Blob([receipt], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${target.slug}-v${target.versionName}-info.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }

      notify('success', 'Download started', `${target.apkFileName} (${target.apkSizeMB} MB)`);

      // 2. Optimistically increment UI + record in Firestore atomically
      setApps((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, downloads: a.downloads + 1 } : a))
      );

      try {
        await updateDoc(doc(db, 'applications', appId), {
          downloads: increment(1),
        });
        await setDoc(doc(db, 'downloads', `dl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`), {
          appId: target.id,
          developerId: target.developerId,
          versionName: target.versionName,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Download counter update skipped:', err);
      }
    },
    [apps, notify]
  );

  // ---------- Admin Moderation ----------
  const approveApp = useCallback(
    async (appId: string) => {
      try {
        await updateDoc(doc(db, 'applications', appId), {
          status: 'published',
          securityStatus: 'verified',
          rejectionReason: '',
          updatedAt: serverTimestamp(),
        });
        setApps((prev) =>
          prev.map((a) =>
            a.id === appId
              ? { ...a, status: 'published', securityStatus: 'verified', rejectionReason: undefined }
              : a
          )
        );
        notify('success', 'Application approved & published live');
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `applications/${appId}`);
        notify('error', 'Approval failed', 'Admin permissions are required to approve apps.');
      }
    },
    [notify]
  );

  const rejectApp = useCallback(
    async (appId: string, reason: string) => {
      try {
        const cleanReason = reason.trim().slice(0, 500);
        await updateDoc(doc(db, 'applications', appId), {
          status: 'rejected',
          rejectionReason: cleanReason,
          featured: false,
          updatedAt: serverTimestamp(),
        });
        setApps((prev) =>
          prev.map((a) =>
            a.id === appId ? { ...a, status: 'rejected', rejectionReason: cleanReason, featured: false } : a
          )
        );
        notify('warning', 'Application rejected');
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `applications/${appId}`);
        notify('error', 'Rejection failed', 'Could not update application status.');
      }
    },
    [notify]
  );

  const suspendApp = useCallback(
    async (appId: string, reason?: string) => {
      try {
        const cleanReason = reason?.trim().slice(0, 500);
        await updateDoc(doc(db, 'applications', appId), {
          status: 'suspended',
          securityStatus: 'flagged',
          featured: false,
          ...(cleanReason ? { rejectionReason: cleanReason } : {}),
          updatedAt: serverTimestamp(),
        });
        setApps((prev) =>
          prev.map((a) =>
            a.id === appId
              ? { ...a, status: 'suspended', securityStatus: 'flagged', featured: false, rejectionReason: cleanReason }
              : a
          )
        );
        notify('warning', 'Application suspended');
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `applications/${appId}`);
        notify('error', 'Suspension failed', 'Could not suspend this application.');
      }
    },
    [notify]
  );

  const updateSecurityStatus = useCallback(
    async (appId: string, securityStatus: SecurityStatus) => {
      try {
        await updateDoc(doc(db, 'applications', appId), {
          securityStatus,
          updatedAt: serverTimestamp(),
        });
        setApps((prev) => prev.map((a) => (a.id === appId ? { ...a, securityStatus } : a)));
        notify('info', `Security scan status: ${securityStatus}`);
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `applications/${appId}`);
        notify('error', 'Update failed', 'Could not update security scan status.');
      }
    },
    [notify]
  );

  const toggleFeaturedApp = useCallback(
    async (appId: string) => {
      const target = apps.find((a) => a.id === appId);
      if (!target) return;
      try {
        await updateDoc(doc(db, 'applications', appId), {
          featured: !target.featured,
          updatedAt: serverTimestamp(),
        });
        setApps((prev) => prev.map((a) => (a.id === appId ? { ...a, featured: !a.featured } : a)));
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `applications/${appId}`);
        notify('error', 'Update failed', 'Could not change featured status.');
      }
    },
    [apps, notify]
  );

  // ---------- Reviews ----------
  const addReview = useCallback(
    async (appId: string, rating: number, title: string, comment: string) => {
      const fbUser = auth.currentUser;
      if (!fbUser) {
        return { ok: false, error: 'Please sign in to submit a review.' };
      }
      const cleanComment = comment.trim();
      if (cleanComment.length < 4) {
        return { ok: false, error: 'Please write at least 4 characters.' };
      }
      if (cleanComment.length > 1500) {
        return { ok: false, error: 'Review comment must be under 1500 characters.' };
      }
      const app = apps.find((a) => a.id === appId);
      if (!app) return { ok: false, error: 'Application not found.' };
      const id = `rev_${Date.now()}`;
      const safeRating = Math.min(5, Math.max(1, Math.round(rating)));
      const safeTitle = title.trim().slice(0, 120);
      const userName = (currentUser?.fullName || fbUser.displayName || 'User').slice(0, 80);
      try {
        await setDoc(doc(db, 'reviews', id), {
          appId,
          userId: fbUser.uid,
          userName,
          rating: safeRating,
          title: safeTitle,
          comment: cleanComment,
          version: app.versionName.slice(0, 32),
          createdAt: serverTimestamp(),
        });
        setReviews((prev) => [
          {
            id,
            appId,
            userId: fbUser.uid,
            userName,
            rating: safeRating,
            title: safeTitle,
            comment: cleanComment,
            version: app.versionName,
            createdAt: new Date().toISOString().slice(0, 10),
          },
          ...prev,
        ]);
        notify('success', 'Review submitted');
        return { ok: true };
      } catch (err) {
        logFirestoreError(err, OperationType.CREATE, `reviews/${id}`);
        return { ok: false, error: 'Could not submit review. Please try again.' };
      }
    },
    [apps, currentUser, notify]
  );

  const deleteReview = useCallback(
    async (reviewId: string) => {
      try {
        await deleteDoc(doc(db, 'reviews', reviewId));
        setReviews((prev) => prev.filter((r) => r.id !== reviewId));
        notify('info', 'Review deleted');
      } catch (err) {
        logFirestoreError(err, OperationType.DELETE, `reviews/${reviewId}`);
        notify('error', 'Delete failed', 'Could not delete this review.');
      }
    },
    [notify]
  );

  const getAppRating = useCallback(
    (appId: string) => {
      const list = reviews.filter((r) => r.appId === appId);
      if (list.length === 0) return { avg: 0, count: 0 };
      const sum = list.reduce((acc, r) => acc + r.rating, 0);
      return { avg: Number((sum / list.length).toFixed(1)), count: list.length };
    },
    [reviews]
  );

  // ---------- Reports ----------
  const submitReport = useCallback(
    async (appId: string, reason: AppReport['reason'], details: string, reporterEmail: string) => {
      const target = apps.find((a) => a.id === appId);
      if (!target) return { ok: false, error: 'Application not found.' };
      const cleanEmail = reporterEmail.trim().slice(0, 200);
      const cleanDetails = details.trim().slice(0, 2000);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (cleanDetails.length < 10) {
        return { ok: false, error: 'Please describe the issue in at least 10 characters.' };
      }
      const id = `rep_${Date.now()}`;
      try {
        await setDoc(doc(db, 'reports', id), {
          appId,
          appName: target.name.slice(0, 100),
          reporterEmail: cleanEmail,
          reason,
          details: cleanDetails,
          status: 'open',
          createdAt: serverTimestamp(),
        });
        notify('success', 'Report submitted', 'Our moderation team will inspect this app.');
        return { ok: true };
      } catch (err) {
        logFirestoreError(err, OperationType.CREATE, `reports/${id}`);
        return { ok: false, error: 'Could not submit report. Please try again.' };
      }
    },
    [apps, notify]
  );

  const updateReportStatus = useCallback(
    async (reportId: string, status: AppReport['status'], note?: string) => {
      try {
        const cleanNote = note?.trim().slice(0, 500);
        await updateDoc(doc(db, 'reports', reportId), {
          status,
          ...(cleanNote ? { resolutionNote: cleanNote } : {}),
        });
        setReports((prev) =>
          prev.map((r) =>
            r.id === reportId
              ? { ...r, status, resolutionNote: cleanNote ?? r.resolutionNote }
              : r
          )
        );
        notify('success', `Report marked ${status}`);
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `reports/${reportId}`);
        notify('error', 'Update failed', 'Could not update report status.');
      }
    },
    [notify]
  );

  // ---------- Users ----------
  const toggleUserSuspend = useCallback(
    async (userId: string) => {
      const target = users.find((u) => u.id === userId);
      if (!target) return;
      try {
        await updateDoc(doc(db, 'users', userId), {
          suspended: !target.suspended,
          updatedAt: serverTimestamp(),
        });
        setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, suspended: !u.suspended } : u)));
        notify('info', 'User status updated');
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `users/${userId}`);
        notify('error', 'Update failed', 'Could not update user status.');
      }
    },
    [users, notify]
  );

  const changeUserRole = useCallback(
    async (userId: string, role: UserRole) => {
      try {
        await updateDoc(doc(db, 'users', userId), {
          role,
          updatedAt: serverTimestamp(),
        });
        setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
        notify('success', `Role updated to ${role}`);
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `users/${userId}`);
        notify('error', 'Update failed', 'Could not change user role.');
      }
    },
    [notify]
  );

  // ---------- Categories ----------
  const addCategory = useCallback(
    async (name: string, description: string) => {
      const clean = name.trim().slice(0, 50);
      if (clean.length < 2) return { ok: false, error: 'Category name must be at least 2 characters.' };
      const slug = clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);
      if (slug.length < 2) return { ok: false, error: 'Category name must include letters or numbers.' };
      const id = `cat_${slug}`;
      if (categories.some((c) => c.id === id || c.name.toLowerCase() === clean.toLowerCase())) {
        return { ok: false, error: 'A category with this name already exists.' };
      }
      try {
        await setDoc(doc(db, 'categories', id), {
          name: clean,
          slug,
          description: description.trim().slice(0, 300),
          visible: true,
          iconKey: 'tools',
        });
        setCategories((prev) => [
          ...prev,
          { id, name: clean, slug, description: description.trim().slice(0, 300), visible: true, iconKey: 'tools' },
        ]);
        notify('success', 'Category added');
        return { ok: true };
      } catch (err) {
        logFirestoreError(err, OperationType.CREATE, `categories/${id}`);
        return { ok: false, error: 'Admin permission required to add categories.' };
      }
    },
    [categories, notify]
  );

  const toggleCategoryVisibility = useCallback(
    async (categoryId: string) => {
      const target = categories.find((c) => c.id === categoryId);
      if (!target) return;
      try {
        await updateDoc(doc(db, 'categories', categoryId), { visible: !target.visible });
        setCategories((prev) =>
          prev.map((c) => (c.id === categoryId ? { ...c, visible: !c.visible } : c))
        );
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `categories/${categoryId}`);
        notify('error', 'Update failed', 'Initialize categories first or verify admin access.');
      }
    },
    [categories, notify]
  );

  const updateCategory = useCallback(
    async (categoryId: string, name: string, description: string) => {
      const cleanName = name.trim().slice(0, 50);
      const cleanDesc = description.trim().slice(0, 300);
      if (cleanName.length < 2) {
        notify('error', 'Invalid category name', 'Category name must be at least 2 characters.');
        return;
      }
      try {
        await updateDoc(doc(db, 'categories', categoryId), {
          name: cleanName,
          description: cleanDesc,
        });
        setCategories((prev) =>
          prev.map((c) => (c.id === categoryId ? { ...c, name: cleanName, description: cleanDesc } : c))
        );
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `categories/${categoryId}`);
        notify('error', 'Update failed', 'Could not update category.');
      }
    },
    [notify]
  );

  // ---------- Admin Settings ----------
  const toggleMonetizationFlag = useCallback(
    async (key: keyof MonetizationFlags) => {
      const next = { ...monetization, [key]: !monetization[key] };
      try {
        await setDoc(doc(db, 'admin_settings', 'global'), {
          sponsoredApps: next.sponsoredApps,
          featuredListings: next.featuredListings,
          developerPro: next.developerPro,
          premiumAnalytics: next.advancedAnalytics,
          optionalAdvertising: next.optionalAdvertising,
          maxApkSizeMB: 150,
          requireManualReview: true,
          updatedAt: serverTimestamp(),
        });
        setMonetization(next);
        notify('info', 'Platform flag updated');
      } catch (err) {
        logFirestoreError(err, OperationType.WRITE, 'admin_settings/global');
        notify('error', 'Update failed', 'Could not update platform flag.');
      }
    },
    [monetization, notify]
  );

  const seedInitialCategoriesAndSettings = useCallback(async () => {
    if (!isAdmin) {
      notify('error', 'Admin access required', `Sign in with ${ADMIN_EMAIL} to seed Firestore.`);
      return;
    }
    try {
      for (const cat of SEED_CATEGORIES) {
        await setDoc(doc(db, 'categories', cat.id), {
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          visible: cat.visible,
          iconKey: cat.iconKey,
        });
      }
      await setDoc(doc(db, 'admin_settings', 'global'), {
        sponsoredApps: false,
        featuredListings: false,
        developerPro: false,
        premiumAnalytics: false,
        optionalAdvertising: false,
        maxApkSizeMB: 150,
        requireManualReview: true,
        updatedAt: serverTimestamp(),
      });
      await refreshData();
      notify('success', 'Firestore initialized', 'Categories and default Free First settings saved.');
    } catch (err) {
      logFirestoreError(err, OperationType.WRITE, 'categories');
      notify('error', 'Initialization failed', 'Verify your admin account is verified in Firebase Auth.');
    }
  }, [isAdmin, refreshData, notify]);

  const resetDemoData = useCallback(async () => {
    await refreshData();
    notify('info', 'Catalog refreshed from Firestore');
  }, [refreshData, notify]);

  const value = useMemo<StoreContextValue>(
    () => ({
      route,
      navigate,
      bootLoading,
      catalogLoading,
      loadError,
      authReady,
      isAdmin,
      users,
      apps,
      categories,
      reviews,
      reports,
      activities,
      monetization,
      currentUser,
      pendingVerifyEmail,
      resetEmail,
      toasts,
      notify,
      dismissToast,
      refreshData,
      retryInitialLoad,
      login,
      loginWithGoogle,
      demoLogin,
      signup,
      verifyPendingEmail,
      requestPasswordReset,
      completePasswordReset,
      logout,
      updateCurrentProfile,
      uploadApkToStorage,
      uploadIconToStorage,
      submitNewApp,
      uploadAppVersion,
      updateAppDetails,
      unpublishApp,
      resubmitApp,
      deleteApp,
      recordDownload,
      approveApp,
      rejectApp,
      suspendApp,
      updateSecurityStatus,
      toggleFeaturedApp,
      addReview,
      deleteReview,
      getAppRating,
      submitReport,
      updateReportStatus,
      toggleUserSuspend,
      changeUserRole,
      addCategory,
      toggleCategoryVisibility,
      updateCategory,
      toggleMonetizationFlag,
      seedInitialCategoriesAndSettings,
      resetDemoData,
    }),
    [
      route,
      navigate,
      bootLoading,
      catalogLoading,
      loadError,
      authReady,
      isAdmin,
      users,
      apps,
      categories,
      reviews,
      reports,
      activities,
      monetization,
      currentUser,
      pendingVerifyEmail,
      resetEmail,
      toasts,
      notify,
      dismissToast,
      refreshData,
      retryInitialLoad,
      login,
      loginWithGoogle,
      demoLogin,
      signup,
      verifyPendingEmail,
      requestPasswordReset,
      completePasswordReset,
      logout,
      updateCurrentProfile,
      uploadApkToStorage,
      uploadIconToStorage,
      submitNewApp,
      uploadAppVersion,
      updateAppDetails,
      unpublishApp,
      resubmitApp,
      deleteApp,
      recordDownload,
      approveApp,
      rejectApp,
      suspendApp,
      updateSecurityStatus,
      toggleFeaturedApp,
      addReview,
      deleteReview,
      getAppRating,
      submitReport,
      updateReportStatus,
      toggleUserSuspend,
      changeUserRole,
      addCategory,
      toggleCategoryVisibility,
      updateCategory,
      toggleMonetizationFlag,
      seedInitialCategoriesAndSettings,
      resetDemoData,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
