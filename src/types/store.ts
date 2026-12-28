export type UserRole = 'user' | 'developer' | 'admin';

export type AppStatus = 'published' | 'pending' | 'rejected' | 'unpublished' | 'suspended';

export type SecurityStatus = 'pending_scan' | 'verified' | 'flagged';

export interface UserAccount {
  id: string;
  fullName: string;
  username: string;
  email: string;
  role: UserRole;
  verified: boolean;
  suspended: boolean;
  studioName?: string;
  bio?: string;
  website?: string;
  joinedAt: string;
  country?: string;
  avatarInitials: string;
  avatarTone: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  visible: boolean;
  iconKey:
    | 'productivity'
    | 'education'
    | 'entertainment'
    | 'tools'
    | 'lifestyle'
    | 'finance'
    | 'photography'
    | 'games'
    | 'utilities'
    | 'development';
}

export interface AppPermission {
  name: string;
  description: string;
  level: 'standard' | 'sensitive';
}

export interface AppReview {
  id: string;
  appId: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  version: string;
  createdAt: string;
}

export interface AppScreenshotSpec {
  id: string;
  title: string;
  caption: string;
  theme: 'light' | 'dark' | 'indigo' | 'emerald' | 'amber' | 'slate';
  layout: 'dashboard' | 'list' | 'camera' | 'audio' | 'code' | 'map' | 'ledger';
  imageUrl?: string;
}

export interface AppVersionRecord {
  id?: string;
  appId?: string;
  versionName: string;
  versionCode: number;
  sizeMB: number;
  releasedAt: string;
  notes: string;
  sha256: string;
  apkDownloadUrl?: string;
  apkFileName?: string;
  status?: AppStatus;
}

export interface AppItem {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  iconUrl?: string;
  iconScale?: number;
  iconVectorKey?: 'velomaps' | 'codepocket' | 'habitgrid' | 'ciphervault' | 'soundboard' | 'orbitweather' | 'studydeck';
  developerId: string;
  developerName: string;
  developerEmail?: string;
  developerWebsite?: string;
  packageName: string;
  versionName: string;
  versionCode: number;
  minAndroid: string;
  apkSizeMB: number;
  apkFileName: string;
  apkDownloadUrl?: string;
  apkStoragePath?: string;
  sha256: string;
  status: AppStatus;
  securityStatus?: SecurityStatus;
  rejectionReason?: string;
  featured: boolean;
  trending?: boolean;
  popular: boolean;
  downloads: number;
  weeklyDownloads: number[];
  whatsNew: string;
  permissions: AppPermission[];
  screenshots: AppScreenshotSpec[];
  versions: AppVersionRecord[];
  lastUpdated: string;
  publishedAt: string;
  ownershipConfirmed: boolean;
  tags?: string[];
  safetyNote?: string;
  privacyPolicyUrl?: string;
  supportEmail?: string;
}

export interface AppReport {
  id: string;
  appId: string;
  appName: string;
  reporterEmail: string;
  reason: 'Malware or Security' | 'Copyright / Infringement' | 'Broken APK' | 'Misleading Metadata' | 'Other';
  details: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: string;
  resolutionNote?: string;
}

export interface ActivityEvent {
  id: string;
  developerId: string;
  type: 'uploaded' | 'approved' | 'rejected' | 'updated' | 'downloaded' | 'suspended' | 'unpublished';
  appId: string;
  appName: string;
  message: string;
  timestamp: string;
}

export interface MonetizationFlags {
  sponsoredApps: boolean;
  featuredListings: boolean;
  developerPro: boolean;
  advancedAnalytics: boolean;
  optionalAdvertising: boolean;
}

export type AuthMode =
  | 'login'
  | 'signup'
  | 'verify-email'
  | 'forgot-password'
  | 'reset-password'
  | 'verify-success';

export type DashboardTab =
  | 'overview'
  | 'apps'
  | 'upload'
  | 'downloads'
  | 'analytics'
  | 'profile'
  | 'settings';

export type AdminTab =
  | 'overview'
  | 'applications'
  | 'pending'
  | 'developers'
  | 'users'
  | 'categories'
  | 'reports'
  | 'analytics'
  | 'settings';

export type RouteView =
  | { page: 'home' }
  | { page: 'explore'; category?: string; query?: string; sort?: 'popular' | 'latest' | 'rated' | 'name' }
  | { page: 'categories' }
  | { page: 'developers' }
  | { page: 'app'; appId: string }
  | { page: 'auth'; mode: AuthMode }
  | { page: 'dashboard'; tab: DashboardTab; editAppId?: string }
  | { page: 'admin'; tab: AdminTab }
  | { page: 'info'; section: 'about' | 'help' | 'contact' | 'terms' | 'privacy' }
  | { page: 'how-to-install' };

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}
