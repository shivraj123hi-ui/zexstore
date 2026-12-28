import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Clock,
  FileCheck2,
  ImagePlus,
  Link2,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { generateSha256Sample } from '../../data/seedData';
import { useStore } from '../../context/StoreContext';
import { AppItem, AppPermission, AppScreenshotSpec } from '../../types/store';
import { AppIcon, Button, Input, Select, StatusBadge, Textarea } from '../ui/Primitives';

const MAX_APK_SIZE_MB = 150;
const MAX_IMAGE_SIZE_MB = 5;
const MIN_SCREENSHOTS = 2;
const MAX_SCREENSHOTS = 5;
const MAX_TAGS = 5;
const APP_NAME_MAX = 50;
const SHORT_DESC_MAX = 120;
const PACKAGE_NAME_REGEX = /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MIN_ANDROID_OPTIONS = [
  'Android 7.0+',
  'Android 8.0+',
  'Android 9.0+',
  'Android 10+',
  'Android 11+',
  'Android 12+',
  'Android 13+',
  'Android 14+',
];

const SAFETY_NOTE_PRESETS = ['No ads', 'Offline', 'Requires Internet', 'No tracking', 'Open source'];

const PERMISSION_PRESETS: AppPermission[] = [
  { name: 'Internet Access', description: 'Allows network requests for user-triggered features.', level: 'standard' },
  { name: 'Post Notifications', description: 'Displays optional local reminders or status alerts.', level: 'standard' },
  { name: 'Camera', description: 'Enables scanning or capturing media inside the app.', level: 'sensitive' },
  { name: 'Storage Access (SAF)', description: 'Reads or exports files chosen explicitly by the user.', level: 'standard' },
  { name: 'Location (Approximate)', description: 'Supports regional maps or local content.', level: 'sensitive' },
];

const SCREENSHOT_THEMES: AppScreenshotSpec['theme'][] = ['indigo', 'light', 'dark', 'emerald', 'slate'];

interface ScreenshotDraft {
  id: string;
  file: File;
  previewUrl: string;
}

async function computeFileSha256(file: File): Promise<string> {
  try {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return generateSha256Sample(`${file.name}-${file.size}`);
  }
}

function readImageDimensions(url: string): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function deriveApkFileName(apkUrl: string, appName: string, versionName: string): string {
  try {
    const parsed = new URL(apkUrl);
    const seg = parsed.pathname.split('/').filter(Boolean).pop();
    if (seg && seg.toLowerCase().endsWith('.apk')) return seg.slice(0, 180);
  } catch {
    // Fall back to slugified file name
  }
  const slug = appName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'app';
  return `${slug}-v${versionName || '1.0.0'}.apk`.slice(0, 180);
}

export function UploadAppWizard({ onFinish }: { onFinish: () => void }) {
  const {
    categories,
    currentUser,
    submitNewApp,
    uploadApkToStorage,
    uploadIconToStorage,
    apps,
    isAdmin,
    navigate,
    notify,
  } = useStore();

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const iconInputRef = useRef<HTMLInputElement>(null);
  const screenshotInputRef = useRef<HTMLInputElement>(null);
  const apkInputRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);
  const objectUrlsRef = useRef<string[]>([]);

  const trackObjectUrl = (url: string) => {
    objectUrlsRef.current.push(url);
    return url;
  };

  const revokeObjectUrl = (url: string | undefined) => {
    if (!url || !url.startsWith('blob:')) return;
    URL.revokeObjectURL(url);
    objectUrlsRef.current = objectUrlsRef.current.filter((item) => item !== url);
  };

  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      objectUrlsRef.current = [];
    };
  }, []);

  const visibleCategories = categories.filter((c) => c.visible);

  // Step 1: Basic Details
  const [appName, setAppName] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [fullDesc, setFullDesc] = useState('');
  const [category, setCategory] = useState(visibleCategories[0]?.name || 'Productivity');
  const [devName, setDevName] = useState(currentUser?.studioName || currentUser?.fullName || '');

  // Step 2: Visual Assets
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [iconPreviewUrl, setIconPreviewUrl] = useState<string | undefined>(undefined);
  const [iconMeta, setIconMeta] = useState<{ width: number; height: number } | null>(null);
  const [screenshots, setScreenshots] = useState<ScreenshotDraft[]>([]);

  // Step 3: APK & Build Info
  const [apkSource, setApkSource] = useState<'file' | 'url'>('file');
  const [dragging, setDragging] = useState(false);
  const [apkFile, setApkFile] = useState<File | null>(null);
  const [apkFileName, setApkFileName] = useState('');
  const [apkSizeInput, setApkSizeInput] = useState('');
  const [apkDirectUrl, setApkDirectUrl] = useState('');
  const [sha256, setSha256] = useState('');
  const [hashing, setHashing] = useState(false);
  const [versionName, setVersionName] = useState('1.0.0');
  const [versionCode, setVersionCode] = useState('');
  const [minAndroid, setMinAndroid] = useState('Android 10+');
  const [packageName, setPackageName] = useState('');

  // Step 4: Updates & Trust Info
  const [whatsNew, setWhatsNew] = useState('Initial release on Zex Store.');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [safetyNote, setSafetyNote] = useState('');
  const [selectedPerms, setSelectedPerms] = useState<string[]>(['Internet Access']);
  const [privacyPolicyUrl, setPrivacyPolicyUrl] = useState('');
  const [supportEmail, setSupportEmail] = useState(currentUser?.email || '');
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Shared UI state
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [uploadStage, setUploadStage] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    setDevName((prev) => prev || currentUser.studioName || currentUser.fullName || '');
    setSupportEmail((prev) => prev || currentUser.email || '');
  }, [currentUser]);

  useEffect(() => {
    if (visibleCategories.length > 0 && !visibleCategories.some((c) => c.name === category)) {
      setCategory(visibleCategories[0].name);
    }
  }, [visibleCategories, category]);

  const clearError = (key: string) => {
    setStepErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  // ---------- Handlers ----------
  const handleIconPick = async (file: File | undefined) => {
    if (!file) return;
    const isPngOrJpg =
      file.type === 'image/png' ||
      file.type === 'image/jpeg' ||
      /\.(png|jpe?g)$/i.test(file.name);
    if (!isPngOrJpg) {
      setStepErrors((prev) => ({ ...prev, icon: 'Upload a square PNG or JPG app icon (512×512 recommended).' }));
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
      setStepErrors((prev) => ({ ...prev, icon: `Icon image must be ${MAX_IMAGE_SIZE_MB} MB or smaller.` }));
      return;
    }
    const url = trackObjectUrl(URL.createObjectURL(file));
    const dims = await readImageDimensions(url);
    if (dims && dims.width !== dims.height) {
      revokeObjectUrl(url);
      setStepErrors((prev) => ({
        ...prev,
        icon: `Icon must be square (got ${dims.width}×${dims.height} px). Use 512×512 PNG/JPG.`,
      }));
      return;
    }
    revokeObjectUrl(iconPreviewUrl);
    setIconFile(file);
    setIconPreviewUrl(url);
    setIconMeta(dims);
    clearError('icon');
  };

  const handleScreenshotsPick = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remaining = MAX_SCREENSHOTS - screenshots.length;
    if (remaining <= 0) {
      setStepErrors((prev) => ({
        ...prev,
        screenshots: `You can upload up to ${MAX_SCREENSHOTS} screenshots.`,
      }));
      return;
    }
    const incoming = Array.from(files);
    const nextDrafts: ScreenshotDraft[] = [];
    let skippedReason = '';

    for (const file of incoming) {
      if (nextDrafts.length >= remaining) {
        skippedReason = `Maximum ${MAX_SCREENSHOTS} screenshots allowed.`;
        break;
      }
      if (!file.type.startsWith('image/')) {
        skippedReason = 'Only PNG, JPG, or WebP images are supported for screenshots.';
        continue;
      }
      if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
        skippedReason = `Each screenshot must be ${MAX_IMAGE_SIZE_MB} MB or smaller.`;
        continue;
      }
      nextDrafts.push({
        id: `shot-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: trackObjectUrl(URL.createObjectURL(file)),
      });
    }

    if (nextDrafts.length > 0) {
      setScreenshots((prev) => [...prev, ...nextDrafts]);
      clearError('screenshots');
    }
    if (skippedReason) {
      setStepErrors((prev) => ({ ...prev, screenshots: skippedReason }));
    }
    if (screenshotInputRef.current) screenshotInputRef.current.value = '';
  };

  const removeScreenshot = (id: string) => {
    setScreenshots((prev) => {
      const target = prev.find((s) => s.id === id);
      if (target) revokeObjectUrl(target.previewUrl);
      return prev.filter((s) => s.id !== id);
    });
    clearError('screenshots');
  };

  const handleApkPick = async (file: File | undefined) => {
    if (!file) return;
    clearError('apkFile');
    clearError('apkSize');
    setUploadProgress(0);
    const sizeMB = file.size / (1024 * 1024);

    if (!file.name.toLowerCase().endsWith('.apk')) {
      setStepErrors((prev) => ({
        ...prev,
        apkFile: 'Invalid file format. Only signed Android .apk files are supported.',
      }));
      return;
    }
    if (sizeMB > MAX_APK_SIZE_MB) {
      setStepErrors((prev) => ({
        ...prev,
        apkFile: `File exceeds the ${MAX_APK_SIZE_MB} MB upload limit.`,
      }));
      return;
    }

    setApkFile(file);
    setApkFileName(file.name);
    setApkSizeInput(String(Number(Math.max(0.1, sizeMB).toFixed(2))));
    setHashing(true);
    const digest = await computeFileSha256(file);
    setSha256(digest);
    setHashing(false);
  };

  const addTag = (raw: string) => {
    const clean = raw.trim().replace(/^#+/, '').slice(0, 24);
    if (!clean) return;
    if (tags.length >= MAX_TAGS) {
      setStepErrors((prev) => ({ ...prev, tags: `Maximum ${MAX_TAGS} tags allowed.` }));
      return;
    }
    if (tags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setTagInput('');
      return;
    }
    setTags((prev) => [...prev, clean]);
    setTagInput('');
    clearError('tags');
  };

  const removeTag = (tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
    clearError('tags');
  };

  const toggleSafetyPreset = (preset: string) => {
    const parts = safetyNote
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const existsIdx = parts.findIndex((p) => p.toLowerCase() === preset.toLowerCase());
    if (existsIdx >= 0) {
      parts.splice(existsIdx, 1);
    } else {
      parts.push(preset);
    }
    setSafetyNote(parts.join(', ').slice(0, 200));
    clearError('safetyNote');
  };

  const togglePerm = (name: string) => {
    setSelectedPerms((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  // ---------- Validation ----------
  const validateStep1 = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    const nameTrim = appName.trim();
    const shortTrim = shortDesc.trim();
    const fullTrim = fullDesc.trim();
    const devTrim = devName.trim();

    if (nameTrim.length < 2) errs.appName = 'App name is required (at least 2 characters).';
    else if (nameTrim.length > APP_NAME_MAX) errs.appName = `App name must be ${APP_NAME_MAX} characters or fewer.`;

    if (shortTrim.length < 5) errs.shortDesc = 'Enter a short description (at least 5 characters).';
    else if (shortTrim.length > SHORT_DESC_MAX) {
      errs.shortDesc = `Short description must be ${SHORT_DESC_MAX} characters or fewer.`;
    }

    if (fullTrim.length < 10) errs.fullDesc = 'Provide a full description (at least 10 characters).';
    else if (fullTrim.length > 4000) errs.fullDesc = 'Full description must be 4,000 characters or fewer.';

    if (!category.trim()) errs.category = 'Select a category.';

    if (devTrim.length < 2) errs.devName = 'Developer or publisher name is required.';
    else if (devTrim.length > 100) errs.devName = 'Publisher name must be 100 characters or fewer.';

    return errs;
  };

  const validateStep2 = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (!iconFile || !iconPreviewUrl) {
      errs.icon = 'Upload a square app icon (512×512 PNG/JPG recommended).';
    }
    if (screenshots.length < MIN_SCREENSHOTS) {
      errs.screenshots = `Upload at least ${MIN_SCREENSHOTS} mobile screenshots (${MIN_SCREENSHOTS}–${MAX_SCREENSHOTS} required).`;
    } else if (screenshots.length > MAX_SCREENSHOTS) {
      errs.screenshots = `You can upload at most ${MAX_SCREENSHOTS} screenshots.`;
    }
    return errs;
  };

  const validateStep3 = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    const urlTrim = apkDirectUrl.trim();
    const verTrim = versionName.trim();
    const codeTrim = versionCode.trim();
    const pkgTrim = packageName.trim();
    const sizeNum = Number(apkSizeInput);

    if (apkSource === 'file') {
      if (!apkFile) errs.apkFile = 'Upload a signed .apk file or switch to Direct Download URL.';
      else if (hashing) errs.apkFile = 'Please wait while the APK checksum finishes calculating.';
    } else {
      if (!/^https?:\/\/\S+/i.test(urlTrim)) {
        errs.apkDirectUrl = 'Enter a valid direct download URL starting with http:// or https://';
      } else if (urlTrim.length > 1000) {
        errs.apkDirectUrl = 'Download URL is too long (max 1,000 characters).';
      }
    }

    if (!verTrim) errs.versionName = 'Version name is required (e.g., 1.0.0).';
    else if (verTrim.length > 32) errs.versionName = 'Version name must be 32 characters or fewer.';

    if (codeTrim !== '') {
      const parsedCode = Number(codeTrim);
      if (!Number.isInteger(parsedCode) || parsedCode < 1 || parsedCode > 2147483647) {
        errs.versionCode = 'Enter a positive whole number.';
      }
    }

    if (!apkSizeInput.trim() || !Number.isFinite(sizeNum) || sizeNum <= 0) {
      errs.apkSize = 'Enter a valid file size in MB (greater than 0).';
    } else if (sizeNum > MAX_APK_SIZE_MB) {
      errs.apkSize = `File size must be ${MAX_APK_SIZE_MB} MB or smaller.`;
    }

    if (!MIN_ANDROID_OPTIONS.includes(minAndroid)) {
      errs.minAndroid = 'Select a minimum Android version.';
    }

    if (!PACKAGE_NAME_REGEX.test(pkgTrim)) {
      errs.packageName = 'Use reverse-domain format, e.g. com.zexstore.myapp';
    } else if (pkgTrim.length > 150) {
      errs.packageName = 'Package name must be 150 characters or fewer.';
    }

    return errs;
  };

  const validateStep4 = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    const privacyTrim = privacyPolicyUrl.trim();
    const emailTrim = supportEmail.trim();

    if (whatsNew.length > 1500) errs.whatsNew = 'Changelog must be 1,500 characters or fewer.';
    if (safetyNote.length > 200) errs.safetyNote = 'Safety note must be 200 characters or fewer.';
    if (tags.length > MAX_TAGS) errs.tags = `Maximum ${MAX_TAGS} tags allowed.`;

    if (privacyTrim && !/^https?:\/\/\S+/i.test(privacyTrim)) {
      errs.privacyPolicyUrl = 'Privacy Policy URL must start with http:// or https://';
    } else if (privacyTrim.length > 500) {
      errs.privacyPolicyUrl = 'Privacy Policy URL must be 500 characters or fewer.';
    }

    if (emailTrim && !EMAIL_REGEX.test(emailTrim)) {
      errs.supportEmail = 'Enter a valid support email address.';
    }

    if (!termsAccepted) {
      errs.terms = 'You must confirm the APK safety and publishing rights checkbox before submitting.';
    }
    return errs;
  };

  const goNext = (from: 1 | 2 | 3) => {
    const errs = from === 1 ? validateStep1() : from === 2 ? validateStep2() : validateStep3();
    setStepErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setStep((from + 1) as 2 | 3 | 4);
  };

  // ---------- Submit ----------
  const handleSubmit = async () => {
    if (submittingRef.current || submitting) return;

    if (!currentUser) {
      setStepErrors({ terms: 'Please sign in to publish an app on Zex Store.' });
      return;
    }

    const s1 = validateStep1();
    if (Object.keys(s1).length > 0) {
      setStepErrors(s1);
      setStep(1);
      return;
    }
    const s2 = validateStep2();
    if (Object.keys(s2).length > 0) {
      setStepErrors(s2);
      setStep(2);
      return;
    }
    const s3 = validateStep3();
    if (Object.keys(s3).length > 0) {
      setStepErrors(s3);
      setStep(3);
      return;
    }
    const s4 = validateStep4();
    if (Object.keys(s4).length > 0) {
      setStepErrors(s4);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setStepErrors({});
    setUploadProgress(0);

    try {
      const tempAppId = `app_${Date.now()}`;
      let apkDownloadUrl: string | undefined =
        apkSource === 'url' ? apkDirectUrl.trim() : undefined;
      let apkStoragePath: string | undefined;
      let uploadedIconUrl: string | undefined;

      // 1. Upload APK when file mode selected
      if (apkSource === 'file' && apkFile) {
        setUploadStage('Uploading APK package...');
        try {
          const uploaded = await uploadApkToStorage(apkFile, tempAppId, (pct) =>
            setUploadProgress(Math.round(pct * 0.65))
          );
          apkDownloadUrl = uploaded.url;
          apkStoragePath = uploaded.path;
        } catch (err) {
          console.warn('Firebase Storage APK upload skipped:', err);
          notify(
            'warning',
            'APK file upload skipped',
            'Listing metadata will still be saved for review.'
          );
        }
      } else {
        setUploadProgress(40);
      }

      // 2. Upload App Icon
      if (iconFile) {
        setUploadStage('Uploading app icon...');
        try {
          const iconUploadFile = new File([iconFile], `icon-${iconFile.name}`, {
            type: iconFile.type || 'image/png',
          });
          uploadedIconUrl = await uploadIconToStorage(iconUploadFile, tempAppId);
        } catch (err) {
          console.warn('Firebase Storage icon upload skipped:', err);
          uploadedIconUrl = undefined;
          notify(
            'warning',
            'App icon upload skipped',
            'Your icon could not be stored right now; listing will use a fallback badge.'
          );
        }
      }
      setUploadProgress(75);

      // 3. Upload Mobile Screenshots (2–5)
      setUploadStage('Uploading screenshots...');
      let screenshotUploadWarnings = 0;
      const finalScreenshots: AppScreenshotSpec[] = [];
      for (let i = 0; i < screenshots.length; i++) {
        const draft = screenshots[i];
        let imageUrl: string | undefined;
        try {
          const shotFile = new File(
            [draft.file],
            `shot-${i + 1}-${draft.file.name}`,
            { type: draft.file.type || 'image/png' }
          );
          imageUrl = await uploadIconToStorage(shotFile, tempAppId);
        } catch (err) {
          console.warn(`Screenshot ${i + 1} upload skipped:`, err);
          screenshotUploadWarnings += 1;
        }
        finalScreenshots.push({
          id: `shot-${i + 1}`,
          title: `Screen ${i + 1}`,
          caption: `${appName.trim()} mobile preview ${i + 1}`,
          theme: SCREENSHOT_THEMES[i % SCREENSHOT_THEMES.length],
          layout: i % 2 === 0 ? 'dashboard' : 'list',
          ...(imageUrl ? { imageUrl } : {}),
        });
        setUploadProgress(75 + Math.round(((i + 1) / screenshots.length) * 15));
      }
      if (screenshotUploadWarnings > 0) {
        notify(
          'warning',
          'Some screenshots could not be uploaded',
          'Listing metadata will still be saved for review.'
        );
      }

      setUploadStage('Saving listing for review...');
      const parsedSizeMB = Number(Number(apkSizeInput).toFixed(2));
      const parsedVersionCode = versionCode.trim()
        ? Math.floor(Number(versionCode.trim()))
        : 1;
      const resolvedFileName =
        apkSource === 'file' && apkFileName
          ? apkFileName
          : deriveApkFileName(apkDirectUrl.trim(), appName.trim(), versionName.trim());
      const resolvedSha256 =
        apkSource === 'file' && sha256
          ? sha256
          : generateSha256Sample(`${packageName.trim()}-${versionName.trim()}-${apkDirectUrl.trim()}`);
      const perms = PERMISSION_PRESETS.filter((p) => selectedPerms.includes(p.name));

      const created = await submitNewApp({
        id: tempAppId,
        name: appName.trim(),
        shortDescription: shortDesc.trim(),
        fullDescription: fullDesc.trim(),
        category,
        packageName: packageName.trim(),
        versionName: versionName.trim(),
        versionCode: parsedVersionCode,
        minAndroid,
        apkSizeMB: parsedSizeMB,
        apkFileName: resolvedFileName,
        apkDownloadUrl,
        apkStoragePath,
        sha256: resolvedSha256,
        whatsNew: whatsNew.trim() || 'Initial release on Zex Store.',
        permissions: perms.length > 0 ? perms : [PERMISSION_PRESETS[0]],
        developerName: devName.trim() || currentUser.studioName || currentUser.fullName,
        iconUrl: uploadedIconUrl,
        iconVectorKey: 'habitgrid',
        screenshots: finalScreenshots,
        tags: tags.length > 0 ? tags : undefined,
        safetyNote: safetyNote.trim() || undefined,
        privacyPolicyUrl: privacyPolicyUrl.trim() || undefined,
        supportEmail: supportEmail.trim() || undefined,
        ownershipConfirmed: true,
      });

      setUploadProgress(100);
      setSubmittedAppId(created.id);
      setStep(5);
    } catch (err) {
      setStepErrors({
        terms: err instanceof Error ? err.message : 'Submission failed. Please try again.',
      });
    } finally {
      setSubmitting(false);
      setUploadStage('');
      submittingRef.current = false;
    }
  };

  const submittedApp = submittedAppId ? apps.find((a) => a.id === submittedAppId) : null;

  const stepsMeta = [
    { num: 1, title: 'Basic Details' },
    { num: 2, title: 'Visual Assets' },
    { num: 3, title: 'APK & Build' },
    { num: 4, title: 'Updates & Trust' },
    { num: 5, title: 'Status' },
  ] as const;

  const previewSize = Number(apkSizeInput);
  const activeSafetyTags = safetyNote
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Stepper */}
      <div className="rounded-2xl border border-[#E5E8F2] bg-white p-3.5 sm:p-4 dark:border-[#24294A] dark:bg-[#141830]">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {stepsMeta.map((s) => {
            const done = step > s.num;
            const active = step === s.num;
            const canJump = done && step !== 5 && !submitting;
            return (
              <button
                key={s.num}
                type="button"
                disabled={!canJump}
                onClick={() => canJump && setStep(s.num as 1 | 2 | 3 | 4)}
                className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-colors ${
                  active
                    ? 'border-[#3949AB] bg-[#F5F6FC] dark:border-[#6C7CFF] dark:bg-[#1E2346]'
                    : done
                    ? 'border-[#BBF7D0] bg-[#ECFDF5] hover:bg-[#DCFCE7] dark:border-[#14532D] dark:bg-[#052E16]/60 cursor-pointer'
                    : 'border-[#E5E8F2] dark:border-[#24294A]'
                } ${!canJump ? 'cursor-default' : ''}`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold tabular-nums ${
                    active
                      ? 'bg-[#3949AB] text-white dark:bg-[#6C7CFF] dark:text-[#0D1022]'
                      : done
                      ? 'bg-[#16A34A] text-white'
                      : 'bg-[#E5E8F2] text-[#747B96] dark:bg-[#24294A] dark:text-[#9CA3C4]'
                  }`}
                >
                  {done ? '✓' : s.num}
                </span>
                <span className="truncate text-xs font-semibold text-[#171B3B] dark:text-[#EEF0FA]">
                  {s.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 1: Basic Details */}
      {step === 1 && (
        <div className="rounded-2xl border border-[#E5E8F2] bg-white p-5 sm:p-6 space-y-5 dark:border-[#24294A] dark:bg-[#141830]">
          <div>
            <h2 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B] dark:text-[#EEF0FA]">
              Step 1: Basic Details
            </h2>
            <p className="mt-1 text-xs text-[#747B96] dark:text-[#9CA3C4]">
              Tell users what your app does and who publishes it. All fields in this step are required.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="wizard-app-name"
                  className="text-sm font-medium text-[#171B3B] dark:text-[#EEF0FA]"
                >
                  App Name <span className="text-[#DC2626]">*</span>
                </label>
                <span
                  className={`font-[var(--font-mono)] text-[11px] tabular-nums ${
                    appName.length >= APP_NAME_MAX
                      ? 'text-[#DC2626] dark:text-[#F87171]'
                      : 'text-[#747B96] dark:text-[#9CA3C4]'
                  }`}
                >
                  {appName.length}/{APP_NAME_MAX}
                </span>
              </div>
              <Input
                id="wizard-app-name"
                maxLength={APP_NAME_MAX}
                placeholder="e.g., NoteFlow Studio"
                value={appName}
                onChange={(e) => {
                  setAppName(e.target.value.slice(0, APP_NAME_MAX));
                  clearError('appName');
                }}
                error={stepErrors.appName}
              />
            </div>

            <Select
              id="wizard-category"
              label="Category *"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                clearError('category');
              }}
              error={stepErrors.category}
            >
              {(visibleCategories.length > 0
                ? visibleCategories
                : [{ id: 'default', name: 'Productivity' }]
              ).map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label
                htmlFor="wizard-short-desc"
                className="text-sm font-medium text-[#171B3B] dark:text-[#EEF0FA]"
              >
                Short Description <span className="text-[#DC2626]">*</span>
              </label>
              <span
                className={`font-[var(--font-mono)] text-[11px] tabular-nums ${
                  shortDesc.length >= SHORT_DESC_MAX
                    ? 'text-[#DC2626] dark:text-[#F87171]'
                    : 'text-[#747B96] dark:text-[#9CA3C4]'
                }`}
              >
                {shortDesc.length}/{SHORT_DESC_MAX}
              </span>
            </div>
            <Input
              id="wizard-short-desc"
              maxLength={SHORT_DESC_MAX}
              placeholder="A crisp 1–2 line tagline shown on store cards."
              value={shortDesc}
              onChange={(e) => {
                setShortDesc(e.target.value.slice(0, SHORT_DESC_MAX));
                clearError('shortDesc');
              }}
              error={stepErrors.shortDesc}
            />
          </div>

          <Textarea
            id="wizard-full-desc"
            label="Full Description *"
            maxLength={4000}
            rows={5}
            placeholder="Describe key features, how the app works, offline support, and why users love it."
            value={fullDesc}
            onChange={(e) => {
              setFullDesc(e.target.value);
              clearError('fullDesc');
            }}
            error={stepErrors.fullDesc}
            hint={`${fullDesc.length}/4000 characters`}
          />

          <Input
            id="wizard-dev-name"
            label="Developer / Publisher Name *"
            maxLength={100}
            placeholder="Studio or publisher name"
            value={devName}
            onChange={(e) => {
              setDevName(e.target.value);
              clearError('devName');
            }}
            error={stepErrors.devName}
            hint="Auto-filled from your profile. You can edit it for this release."
          />

          <div className="flex justify-end border-t border-[#E5E8F2] pt-4 dark:border-[#24294A]">
            <Button onClick={() => goNext(1)}>
              Next: Visual Assets
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* STEP 2: Visual Assets */}
      {step === 2 && (
        <div className="rounded-2xl border border-[#E5E8F2] bg-white p-5 sm:p-6 space-y-6 dark:border-[#24294A] dark:bg-[#141830]">
          <div>
            <h2 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B] dark:text-[#EEF0FA]">
              Step 2: Visual Assets
            </h2>
            <p className="mt-1 text-xs text-[#747B96] dark:text-[#9CA3C4]">
              Upload a square app icon and 2–5 mobile screenshots so users can preview your app before downloading.
            </p>
          </div>

          {/* App Icon */}
          <div className="rounded-xl border border-[#E5E8F2] bg-[#F5F6FC]/70 p-4 sm:p-5 space-y-3 dark:border-[#24294A] dark:bg-[#191E3A]/60">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#171B3B] dark:text-[#EEF0FA]">
                  App Icon <span className="text-[#DC2626]">*</span>
                </p>
                <p className="text-xs text-[#747B96] dark:text-[#9CA3C4]">
                  Square 512×512 PNG or JPG (max {MAX_IMAGE_SIZE_MB} MB).
                </p>
              </div>
              <input
                ref={iconInputRef}
                type="file"
                accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                className="hidden"
                onChange={(e) => handleIconPick(e.target.files?.[0])}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => iconInputRef.current?.click()}
              >
                <ImagePlus className="h-3.5 w-3.5 text-[#3949AB] dark:text-[#98A4FF]" />
                {iconPreviewUrl ? 'Replace Icon' : 'Upload Icon'}
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              {iconPreviewUrl ? (
                <div className="flex items-center gap-3 rounded-xl border border-[#E5E8F2] bg-white p-3 dark:border-[#2A3058] dark:bg-[#141830]">
                  <AppIcon app={{ name: appName || 'App', iconUrl: iconPreviewUrl }} size="lg" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#171B3B] dark:text-[#EEF0FA] max-w-[200px]">
                      {iconFile?.name}
                    </p>
                    <p className="text-[11px] text-[#747B96] dark:text-[#9CA3C4] font-[var(--font-mono)] tabular-nums">
                      {iconMeta ? `${iconMeta.width}×${iconMeta.height} px` : 'Square image'}
                      {iconMeta && (iconMeta.width !== 512 || iconMeta.height !== 512)
                        ? ' (512×512 recommended)'
                        : ''}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        revokeObjectUrl(iconPreviewUrl);
                        setIconFile(null);
                        setIconPreviewUrl(undefined);
                        setIconMeta(null);
                        if (iconInputRef.current) iconInputRef.current.value = '';
                      }}
                      className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#DC2626] hover:underline dark:text-[#F87171] cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => iconInputRef.current?.click()}
                  className="flex h-20 w-20 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#B7BBD8] bg-white text-[#747B96] hover:border-[#3949AB] hover:text-[#3949AB] dark:border-[#323A68] dark:bg-[#141830] dark:text-[#9CA3C4] dark:hover:border-[#6C7CFF] transition-colors cursor-pointer"
                >
                  <ImagePlus className="h-5 w-5" />
                  <span className="mt-1 text-[10px] font-medium">512×512</span>
                </button>
              )}
            </div>

            {stepErrors.icon && (
              <p className="flex items-center gap-1 text-xs text-[#DC2626] dark:text-[#F87171]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {stepErrors.icon}
              </p>
            )}
          </div>

          {/* Screenshots */}
          <div className="rounded-xl border border-[#E5E8F2] bg-[#F5F6FC]/70 p-4 sm:p-5 space-y-4 dark:border-[#24294A] dark:bg-[#191E3A]/60">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#171B3B] dark:text-[#EEF0FA]">
                  Mobile Screenshots <span className="text-[#DC2626]">*</span>
                </p>
                <p className="text-xs text-[#747B96] dark:text-[#9CA3C4]">
                  Upload {MIN_SCREENSHOTS}–{MAX_SCREENSHOTS} portrait screenshots (max {MAX_IMAGE_SIZE_MB} MB each).
                </p>
              </div>
              <span className="font-[var(--font-mono)] text-xs font-semibold text-[#3949AB] dark:text-[#98A4FF] tabular-nums">
                {screenshots.length}/{MAX_SCREENSHOTS}
              </span>
            </div>

            <input
              ref={screenshotInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleScreenshotsPick(e.target.files)}
            />

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {screenshots.map((shot, idx) => (
                <div
                  key={shot.id}
                  className="group relative aspect-[9/16] overflow-hidden rounded-xl border border-[#E5E8F2] bg-white dark:border-[#2A3058] dark:bg-[#141830]"
                >
                  <img
                    src={shot.previewUrl}
                    alt={`Screenshot ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-1.5 left-1.5 rounded bg-[#171B3B]/80 px-1.5 py-0.5 font-[var(--font-mono)] text-[10px] font-medium text-white">
                    #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeScreenshot(shot.id)}
                    aria-label={`Remove screenshot ${idx + 1}`}
                    className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#171B3B]/80 text-white hover:bg-[#DC2626] transition-colors cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}

              {screenshots.length < MAX_SCREENSHOTS && (
                <button
                  type="button"
                  onClick={() => screenshotInputRef.current?.click()}
                  className="flex aspect-[9/16] flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-[#B7BBD8] bg-white px-2 text-center text-[#747B96] hover:border-[#3949AB] hover:text-[#3949AB] dark:border-[#323A68] dark:bg-[#141830] dark:text-[#9CA3C4] dark:hover:border-[#6C7CFF] transition-colors cursor-pointer"
                >
                  <Plus className="h-5 w-5" />
                  <span className="text-[11px] font-medium">Add Screenshot</span>
                </button>
              )}
            </div>

            {stepErrors.screenshots && (
              <p className="flex items-center gap-1 text-xs text-[#DC2626] dark:text-[#F87171]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {stepErrors.screenshots}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[#E5E8F2] pt-4 dark:border-[#24294A]">
            <Button variant="outline" onClick={() => setStep(1)}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <Button onClick={() => goNext(2)}>
              Next: APK & Build
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* STEP 3: APK & Build Info */}
      {step === 3 && (
        <div className="rounded-2xl border border-[#E5E8F2] bg-white p-5 sm:p-6 space-y-5 dark:border-[#24294A] dark:bg-[#141830]">
          <div>
            <h2 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B] dark:text-[#EEF0FA]">
              Step 3: APK & Build Info
            </h2>
            <p className="mt-1 text-xs text-[#747B96] dark:text-[#9CA3C4]">
              Upload a signed <span className="font-[var(--font-mono)]">.apk</span> package or provide a direct verified download URL.
            </p>
          </div>

          {/* Source Toggle */}
          <div className="inline-flex rounded-xl border border-[#E5E8F2] bg-[#F5F6FC] p-1 dark:border-[#24294A] dark:bg-[#191E3A]">
            <button
              type="button"
              onClick={() => {
                setApkSource('file');
                clearError('apkDirectUrl');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                apkSource === 'file'
                  ? 'bg-white text-[#171B3B] shadow-sm dark:bg-[#141830] dark:text-[#EEF0FA]'
                  : 'text-[#747B96] hover:text-[#171B3B] dark:text-[#9CA3C4] dark:hover:text-white'
              }`}
            >
              <Upload className="h-3.5 w-3.5" />
              Upload APK File
            </button>
            <button
              type="button"
              onClick={() => {
                setApkSource('url');
                clearError('apkFile');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                apkSource === 'url'
                  ? 'bg-white text-[#171B3B] shadow-sm dark:bg-[#141830] dark:text-[#EEF0FA]'
                  : 'text-[#747B96] hover:text-[#171B3B] dark:text-[#9CA3C4] dark:hover:text-white'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              Direct Download URL
            </button>
          </div>

          {apkSource === 'file' ? (
            <div className="space-y-3">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  void handleApkPick(e.dataTransfer.files?.[0]);
                }}
                className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  dragging
                    ? 'border-[#3949AB] bg-[#F5F6FC] dark:border-[#6C7CFF] dark:bg-[#1E2346]'
                    : 'border-[#B7BBD8] bg-[#F5F6FC]/50 dark:border-[#323A68] dark:bg-[#191E3A]/40'
                }`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E8F2] bg-white text-[#3949AB] dark:border-[#2A3058] dark:bg-[#141830] dark:text-[#98A4FF]">
                  <Upload className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-semibold text-[#171B3B] dark:text-[#EEF0FA]">
                  Drag and drop your .apk file
                </p>
                <p className="mt-1 text-xs text-[#747B96] dark:text-[#9CA3C4]">
                  Max {MAX_APK_SIZE_MB} MB · SHA-256 checksum generated locally
                </p>
                <input
                  ref={apkInputRef}
                  type="file"
                  accept=".apk"
                  className="hidden"
                  onChange={(e) => void handleApkPick(e.target.files?.[0])}
                />
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  className="mt-4"
                  onClick={() => apkInputRef.current?.click()}
                >
                  Browse APK File
                </Button>
              </div>

              {apkFileName && (
                <div className="rounded-xl border border-[#E5E8F2] bg-[#F5F6FC] p-4 space-y-1.5 dark:border-[#24294A] dark:bg-[#191E3A]">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileCheck2 className="h-5 w-5 text-[#16A34A] shrink-0" />
                      <div className="min-w-0">
                        <p className="truncate font-[var(--font-mono)] text-xs font-semibold text-[#171B3B] dark:text-[#EEF0FA]">
                          {apkFileName}
                        </p>
                        <p className="text-[11px] text-[#747B96] dark:text-[#9CA3C4] tabular-nums">
                          {apkSizeInput} MB · {hashing ? 'Computing SHA-256...' : 'Integrity checksum ready'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setApkFile(null);
                        setApkFileName('');
                        setApkSizeInput('');
                        setSha256('');
                        if (apkInputRef.current) apkInputRef.current.value = '';
                      }}
                      className="rounded-lg p-1.5 text-[#747B96] hover:bg-white hover:text-[#DC2626] dark:text-[#9CA3C4] dark:hover:bg-[#141830] dark:hover:text-[#F87171] cursor-pointer"
                      aria-label="Remove APK file"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {sha256 && (
                    <p className="font-[var(--font-mono)] text-[10px] text-[#747B96] dark:text-[#9CA3C4] break-all">
                      SHA-256: {sha256}
                    </p>
                  )}
                </div>
              )}

              {stepErrors.apkFile && (
                <p className="flex items-center gap-1 text-xs text-[#DC2626] dark:text-[#F87171]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {stepErrors.apkFile}
                </p>
              )}
            </div>
          ) : (
            <Input
              id="wizard-apk-url"
              label="Direct Verified Download URL *"
              type="url"
              placeholder="https://example.com/releases/myapp-v1.0.0.apk"
              value={apkDirectUrl}
              onChange={(e) => {
                setApkDirectUrl(e.target.value);
                clearError('apkDirectUrl');
              }}
              error={stepErrors.apkDirectUrl}
              hint="Provide a direct HTTPS link to your signed APK file."
            />
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              id="wizard-version-name"
              label="Version Name *"
              maxLength={32}
              placeholder="1.0.0"
              value={versionName}
              onChange={(e) => {
                setVersionName(e.target.value);
                clearError('versionName');
              }}
              error={stepErrors.versionName}
            />
            <Input
              id="wizard-version-code"
              label="Version Code (optional)"
              type="number"
              min={1}
              step={1}
              placeholder="1"
              value={versionCode}
              onChange={(e) => {
                setVersionCode(e.target.value);
                clearError('versionCode');
              }}
              error={stepErrors.versionCode}
            />
            <Input
              id="wizard-file-size"
              label={apkSource === 'file' ? 'File Size (MB) *' : 'File Size (MB) *'}
              type="number"
              min={0.1}
              max={MAX_APK_SIZE_MB}
              step={0.1}
              placeholder={apkSource === 'file' ? 'Auto-detected' : 'e.g., 18.5'}
              value={apkSizeInput}
              readOnly={apkSource === 'file' && Boolean(apkFile)}
              onChange={(e) => {
                setApkSizeInput(e.target.value);
                clearError('apkSize');
              }}
              error={stepErrors.apkSize}
              hint={apkSource === 'file' && apkFile ? 'Auto-detected from APK' : 'Manual size in MB'}
            />
            <Select
              id="wizard-min-android"
              label="Minimum Android *"
              value={minAndroid}
              onChange={(e) => {
                setMinAndroid(e.target.value);
                clearError('minAndroid');
              }}
              error={stepErrors.minAndroid}
            >
              {MIN_ANDROID_OPTIONS.map((ver) => (
                <option key={ver} value={ver}>
                  {ver}
                </option>
              ))}
            </Select>
          </div>

          <Input
            id="wizard-package-name"
            label="Package Name *"
            maxLength={150}
            placeholder="com.zexstore.myapp"
            value={packageName}
            onChange={(e) => {
              setPackageName(e.target.value);
              clearError('packageName');
            }}
            error={stepErrors.packageName}
            hint="Reverse-domain Android identifier (letters, numbers, dots, underscores)."
          />

          <div className="flex items-center justify-between border-t border-[#E5E8F2] pt-4 dark:border-[#24294A]">
            <Button variant="outline" onClick={() => setStep(2)}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <Button onClick={() => goNext(3)}>
              Next: Updates & Trust
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* STEP 4: Updates & Trust Info */}
      {step === 4 && (
        <div className="rounded-2xl border border-[#E5E8F2] bg-white p-5 sm:p-6 space-y-6 dark:border-[#24294A] dark:bg-[#141830]">
          <div>
            <h2 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B] dark:text-[#EEF0FA]">
              Step 4: Updates & Trust Info
            </h2>
            <p className="mt-1 text-xs text-[#747B96] dark:text-[#9CA3C4]">
              Optional release notes, tags, safety details, and support contacts. Review the summary and confirm below to submit.
            </p>
          </div>

          {/* Changelog */}
          <Textarea
            id="wizard-whats-new"
            label="What's New / Changelog (optional)"
            maxLength={1500}
            rows={3}
            placeholder="Bug fixes, new features, or improvements in this release."
            value={whatsNew}
            onChange={(e) => {
              setWhatsNew(e.target.value);
              clearError('whatsNew');
            }}
            error={stepErrors.whatsNew}
          />

          {/* Tags */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="wizard-tag-input"
                className="text-sm font-medium text-[#171B3B] dark:text-[#EEF0FA]"
              >
                Tags / Keywords (optional)
              </label>
              <span className="font-[var(--font-mono)] text-[11px] text-[#747B96] dark:text-[#9CA3C4] tabular-nums">
                {tags.length}/{MAX_TAGS}
              </span>
            </div>
            <div className="flex gap-2">
              <input
                id="wizard-tag-input"
                type="text"
                maxLength={24}
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    addTag(tagInput);
                  }
                }}
                placeholder="Type a tag and press Enter (e.g., notes, offline)"
                disabled={tags.length >= MAX_TAGS}
                className="w-full rounded-lg border border-[#E5E8F2] bg-white px-3.5 py-2 text-sm text-[#171B3B] placeholder:text-[#747B96]/70 focus:border-[#3949AB] focus:outline-none focus:ring-2 focus:ring-[#6C7CFF]/20 disabled:opacity-50 dark:border-[#2A3058] dark:bg-[#191E3A] dark:text-[#EEF0FA] dark:placeholder:text-[#8E96B8] dark:focus:border-[#6C7CFF]"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!tagInput.trim() || tags.length >= MAX_TAGS}
                onClick={() => addTag(tagInput)}
              >
                Add
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E8F2] bg-[#F5F6FC] px-2.5 py-1 text-xs font-medium text-[#171B3B] dark:border-[#2A3058] dark:bg-[#191E3A] dark:text-[#EEF0FA]"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      aria-label={`Remove tag ${tag}`}
                      className="text-[#747B96] hover:text-[#DC2626] dark:text-[#9CA3C4] dark:hover:text-[#F87171] cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            {stepErrors.tags && (
              <p className="text-xs text-[#DC2626] dark:text-[#F87171]">{stepErrors.tags}</p>
            )}
          </div>

          {/* Safety Note */}
          <div className="space-y-2.5">
            <Input
              id="wizard-safety-note"
              label="Permissions / Safety Note (optional)"
              maxLength={200}
              placeholder="e.g., No ads, Offline, No account required"
              value={safetyNote}
              onChange={(e) => {
                setSafetyNote(e.target.value);
                clearError('safetyNote');
              }}
              error={stepErrors.safetyNote}
            />
            <div className="flex flex-wrap gap-2">
              {SAFETY_NOTE_PRESETS.map((preset) => {
                const active = activeSafetyTags.includes(preset.toLowerCase());
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => toggleSafetyPreset(preset)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#3949AB] bg-[#3949AB] text-white dark:border-[#6C7CFF] dark:bg-[#6C7CFF] dark:text-[#0D1022]'
                        : 'border-[#E5E8F2] bg-[#F5F6FC] text-[#747B96] hover:text-[#171B3B] dark:border-[#2A3058] dark:bg-[#191E3A] dark:text-[#9CA3C4] dark:hover:text-white'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          {/* App Permissions Checkboxes */}
          <div>
            <p className="mb-2 text-sm font-medium text-[#171B3B] dark:text-[#EEF0FA]">
              Declared Android Permissions
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {PERMISSION_PRESETS.map((p) => (
                <label
                  key={p.name}
                  className="flex items-start gap-2.5 rounded-xl border border-[#E5E8F2] p-3 text-xs cursor-pointer hover:bg-[#F5F6FC]/60 dark:border-[#24294A] dark:hover:bg-[#191E3A]/60"
                >
                  <input
                    type="checkbox"
                    checked={selectedPerms.includes(p.name)}
                    onChange={() => togglePerm(p.name)}
                    className="mt-0.5 accent-[#3949AB]"
                  />
                  <div>
                    <p className="font-semibold text-[#171B3B] dark:text-[#EEF0FA]">{p.name}</p>
                    <p className="text-[#747B96] dark:text-[#9CA3C4]">{p.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Privacy Policy & Support Email */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="wizard-privacy-url"
              label="Privacy Policy URL (optional)"
              type="url"
              maxLength={500}
              placeholder="https://example.com/privacy"
              value={privacyPolicyUrl}
              onChange={(e) => {
                setPrivacyPolicyUrl(e.target.value);
                clearError('privacyPolicyUrl');
              }}
              error={stepErrors.privacyPolicyUrl}
            />
            <Input
              id="wizard-support-email"
              label="Support Email (optional)"
              type="email"
              maxLength={200}
              placeholder="support@example.com"
              value={supportEmail}
              onChange={(e) => {
                setSupportEmail(e.target.value);
                clearError('supportEmail');
              }}
              error={stepErrors.supportEmail}
            />
          </div>

          {/* Compact Submission Summary */}
          <div className="flex flex-col gap-4 rounded-2xl border border-[#E5E8F2] bg-[#F5F6FC] p-4 sm:flex-row sm:items-start dark:border-[#24294A] dark:bg-[#191E3A]">
            <AppIcon app={{ name: appName || 'App', iconUrl: iconPreviewUrl }} size="xl" />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-[var(--font-display)] text-lg font-bold text-[#171B3B] dark:text-[#EEF0FA]">
                  {appName}
                </h3>
                <span className="text-xs font-medium text-[#3949AB] dark:text-[#98A4FF]">
                  {devName}
                </span>
              </div>
              <p className="text-xs text-[#747B96] dark:text-[#9CA3C4]">
                {category} · v{versionName} (code {versionCode.trim() || '1'}) ·{' '}
                {Number.isFinite(previewSize) ? previewSize : 0} MB · {minAndroid} ·{' '}
                {screenshots.length} screenshots
              </p>
              <p className="text-xs text-[#747B96] dark:text-[#9CA3C4]">{shortDesc}</p>
              <p className="font-[var(--font-mono)] text-[11px] text-[#171B3B] dark:text-[#EEF0FA]">
                {packageName}
              </p>
              {safetyNote.trim() && (
                <p className="inline-flex items-center gap-1 pt-0.5 text-[11px] font-medium text-[#15803D] dark:text-[#4ADE80]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {safetyNote.trim()}
                </p>
              )}
            </div>
          </div>

          {submitting && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-[#747B96] dark:text-[#9CA3C4]">
                <span>{uploadStage || 'Submitting listing...'}</span>
                <span className="font-[var(--font-mono)] tabular-nums">{uploadProgress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#E5E8F2] dark:bg-[#24294A]">
                <div
                  className="h-full bg-[#3949AB] transition-all duration-200 dark:bg-[#6C7CFF]"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Required Terms Checkbox */}
          <label className="flex items-start gap-3 rounded-xl border border-[#E5E8F2] bg-white p-4 text-xs sm:text-sm cursor-pointer dark:border-[#24294A] dark:bg-[#191E3A]/60">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => {
                setTermsAccepted(e.target.checked);
                clearError('terms');
              }}
              className="mt-0.5 accent-[#3949AB]"
            />
            <span className="text-[#171B3B] dark:text-[#EEF0FA]">
              I confirm this APK is safe and I have the rights to publish it.{' '}
              <span className="text-[#DC2626]">*</span>
            </span>
          </label>
          {stepErrors.terms && (
            <p className="flex items-center gap-1 text-xs text-[#DC2626] dark:text-[#F87171]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {stepErrors.terms}
            </p>
          )}

          <div className="flex items-center justify-between border-t border-[#E5E8F2] pt-4 dark:border-[#24294A]">
            <Button variant="outline" onClick={() => setStep(3)} disabled={submitting}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <Button size="lg" onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit for Admin Review'}
            </Button>
          </div>
        </div>
      )}

      {/* STEP 5: Submitted Confirmation */}
      {step === 5 && (
        <div className="rounded-2xl border border-[#E5E8F2] bg-white p-8 text-center space-y-4 dark:border-[#24294A] dark:bg-[#141830]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFFBEB] text-[#B45309] dark:bg-[#78350F]/40 dark:text-[#FBBF24]">
            <Clock className="h-7 w-7" />
          </div>
          <StatusBadge status={submittedApp?.status || 'pending'} />
          <h2 className="font-[var(--font-display)] text-2xl font-bold text-[#171B3B] dark:text-[#EEF0FA]">
            {appName} submitted for review
          </h2>
          <p className="mx-auto max-w-md text-sm text-[#747B96] dark:text-[#9CA3C4]">
            Untrusted APKs are never published automatically. An administrator will verify integrity and approve it before public downloads open.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <Button onClick={onFinish}>View My Apps</Button>
            {isAdmin && (
              <Button variant="outline" onClick={() => navigate({ page: 'admin', tab: 'pending' })}>
                Open Review Queue
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
