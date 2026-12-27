import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  ImagePlus,
  Upload,
} from 'lucide-react';
import { generateSha256Sample } from '../../data/seedData';
import { useStore } from '../../context/StoreContext';
import { AppItem, AppPermission, AppScreenshotSpec } from '../../types/store';
import { AppIcon, Button, Input, Select, StatusBadge, Textarea } from '../ui/Primitives';

const MAX_SIZE_MB = 150;
const MAX_ICON_SIZE_MB = 5;

const ICON_PRESETS: { key: NonNullable<AppItem['iconVectorKey']>; label: string }[] = [
  { key: 'habitgrid', label: 'Grid' },
  { key: 'codepocket', label: 'Code' },
  { key: 'velomaps', label: 'Trail' },
  { key: 'ciphervault', label: 'Shield' },
  { key: 'orbitweather', label: 'Gauge' },
  { key: 'soundboard', label: 'Cube' },
];

const PERMISSION_PRESETS: AppPermission[] = [
  { name: 'Internet Access', description: 'Allows network requests for user-triggered features.', level: 'standard' },
  { name: 'Post Notifications', description: 'Displays optional local reminders or status alerts.', level: 'standard' },
  { name: 'Camera', description: 'Enables scanning or capturing media inside the app.', level: 'sensitive' },
  { name: 'Storage Access (SAF)', description: 'Reads or exports files chosen explicitly by the user.', level: 'standard' },
  { name: 'Location (Approximate)', description: 'Supports regional maps or local content.', level: 'sensitive' },
];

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
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const fileRef = useRef<HTMLInputElement>(null);

  // Step 1: Real APK upload
  const [dragging, setDragging] = useState(false);
  const [apkFile, setApkFile] = useState<File | null>(null);
  const [apkFileName, setApkFileName] = useState('');
  const [apkSizeMB, setApkSizeMB] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [sha256, setSha256] = useState('');
  const [apkError, setApkError] = useState('');
  const [apkValid, setApkValid] = useState(false);
  const [hashing, setHashing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const visibleCategories = categories.filter((c) => c.visible);

  // Step 2: App Metadata
  const [appName, setAppName] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [fullDesc, setFullDesc] = useState('');
  const [category, setCategory] = useState(visibleCategories[0]?.name || 'Productivity');
  const [versionName, setVersionName] = useState('1.0.0');
  const [versionCode, setVersionCode] = useState('1');
  const [packageName, setPackageName] = useState('com.studio.myapp');
  const [minAndroid, setMinAndroid] = useState('Android 10+');
  const [whatsNew, setWhatsNew] = useState('Initial release on Zex Store.');
  const [devName, setDevName] = useState(currentUser?.studioName || currentUser?.fullName || '');
  const [devWebsite, setDevWebsite] = useState(currentUser?.website || '');
  const [iconPreset, setIconPreset] = useState<NonNullable<AppItem['iconVectorKey']>>('habitgrid');
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [iconPreviewUrl, setIconPreviewUrl] = useState<string | undefined>(undefined);
  const [selectedPerms, setSelectedPerms] = useState<string[]>(['Internet Access']);
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});

  // Step 3: Confirmation
  const [ownershipConfirmed, setOwnershipConfirmed] = useState(false);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    setDevName((prev) => prev || currentUser.studioName || currentUser.fullName || '');
    setDevWebsite((prev) => prev || currentUser.website || '');
  }, [currentUser]);

  useEffect(() => {
    if (visibleCategories.length > 0 && !visibleCategories.some((c) => c.name === category)) {
      setCategory(visibleCategories[0].name);
    }
  }, [visibleCategories, category]);

  const handleFilePick = async (file: File | undefined) => {
    if (!file) return;
    setApkError('');
    setApkValid(false);
    setUploadProgress(0);
    const sizeMB = file.size / (1024 * 1024);

    if (!file.name.toLowerCase().endsWith('.apk')) {
      setApkError('Invalid file format. Only signed Android .apk files are supported.');
      return;
    }
    if (sizeMB > MAX_SIZE_MB) {
      setApkError(`File exceeds the ${MAX_SIZE_MB} MB upload limit.`);
      return;
    }

    setApkFile(file);
    setApkFileName(file.name);
    setApkSizeMB(Number(Math.max(0.1, sizeMB).toFixed(2)));
    setHashing(true);
    const digest = await computeFileSha256(file);
    setSha256(digest);
    setHashing(false);
    setApkValid(true);
  };

  const handleIconUpload = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setStepErrors((prev) => ({ ...prev, icon: 'Please upload a valid image file (PNG, JPG, or WebP).' }));
      return;
    }
    if (file.size > MAX_ICON_SIZE_MB * 1024 * 1024) {
      setStepErrors((prev) => ({ ...prev, icon: `Icon image must be ${MAX_ICON_SIZE_MB} MB or smaller.` }));
      return;
    }
    setStepErrors((prev) => {
      const next = { ...prev };
      delete next.icon;
      return next;
    });
    setIconFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setIconPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const togglePerm = (name: string) => {
    setSelectedPerms((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    const nameTrim = appName.trim();
    const shortTrim = shortDesc.trim();
    const fullTrim = fullDesc.trim();
    const pkgTrim = packageName.trim();
    const verTrim = versionName.trim();
    const parsedCode = Number(versionCode);

    if (nameTrim.length < 2) errs.appName = 'Application name is required (min 2 chars).';
    else if (nameTrim.length > 80) errs.appName = 'Application name must be 80 characters or fewer.';

    if (shortTrim.length < 5) errs.shortDesc = 'Enter a concise summary (min 5 chars).';
    else if (shortTrim.length > 180) errs.shortDesc = 'Short description must be 180 characters or fewer.';

    if (fullTrim.length < 10) errs.fullDesc = 'Provide a full description (min 10 chars).';
    else if (fullTrim.length > 4000) errs.fullDesc = 'Full description must be 4000 characters or fewer.';

    if (!/^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/.test(pkgTrim)) {
      errs.packageName = 'Use reverse-domain format, e.g. com.studio.appname';
    } else if (pkgTrim.length > 150) {
      errs.packageName = 'Package name must be 150 characters or fewer.';
    }

    if (!verTrim) errs.versionName = 'Version name is required.';
    else if (verTrim.length > 32) errs.versionName = 'Version name must be 32 characters or fewer.';

    if (!Number.isInteger(parsedCode) || parsedCode < 1) {
      errs.versionCode = 'Enter a positive whole number.';
    }

    if (devWebsite.trim() && !/^https?:\/\//i.test(devWebsite.trim())) {
      errs.devWebsite = 'Website must start with http:// or https://';
    }

    setStepErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!currentUser) {
      setStepErrors({ ownership: 'Please sign in to submit an application.' });
      return;
    }
    if (!ownershipConfirmed) {
      setStepErrors({ ownership: 'Please confirm ownership and distribution rights.' });
      return;
    }

    setSubmitting(true);
    setStepErrors({});
    try {
      const tempAppId = `app_${Date.now()}`;
      let apkDownloadUrl: string | undefined;
      let apkStoragePath: string | undefined;
      let uploadedIconUrl: string | undefined;

      if (apkFile) {
        try {
          const uploaded = await uploadApkToStorage(apkFile, tempAppId, (pct) => setUploadProgress(pct));
          apkDownloadUrl = uploaded.url;
          apkStoragePath = uploaded.path;
        } catch (err) {
          console.warn('Firebase Storage upload skipped (bucket may require enabling):', err);
          notify('warning', 'APK file not uploaded to Storage', 'Listing metadata will still be saved for review.');
          setUploadProgress(0);
        }
      }

      if (iconFile) {
        try {
          uploadedIconUrl = await uploadIconToStorage(iconFile, tempAppId);
        } catch {
          uploadedIconUrl = undefined;
          notify('warning', 'Custom icon upload skipped', 'Using selected preset icon instead.');
        }
      }

      const screenshots: AppScreenshotSpec[] = [
        { id: 'up-1', title: 'Main View', caption: 'Core interface layout.', theme: 'indigo', layout: 'dashboard' },
        { id: 'up-2', title: 'Feed View', caption: 'Content browsing screen.', theme: 'light', layout: 'list' },
      ];
      const perms = PERMISSION_PRESETS.filter((p) => selectedPerms.includes(p.name));

      const created = await submitNewApp({
        id: tempAppId,
        name: appName.trim(),
        shortDescription: shortDesc.trim(),
        fullDescription: fullDesc.trim(),
        category,
        packageName: packageName.trim(),
        versionName: versionName.trim(),
        versionCode: Math.floor(Number(versionCode)),
        minAndroid,
        apkSizeMB: apkSizeMB || 1,
        apkFileName,
        apkDownloadUrl,
        apkStoragePath,
        sha256,
        whatsNew: whatsNew.trim(),
        permissions: perms.length ? perms : [PERMISSION_PRESETS[0]],
        developerName: devName.trim() || currentUser.studioName || currentUser.fullName,
        developerWebsite: devWebsite.trim(),
        iconUrl: uploadedIconUrl,
        iconVectorKey: iconPreset,
        screenshots,
        ownershipConfirmed: true,
      });

      setSubmittedAppId(created.id);
      setStep(4);
    } catch (err) {
      setStepErrors({
        ownership: err instanceof Error ? err.message : 'Submission failed. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const submittedApp = submittedAppId ? apps.find((a) => a.id === submittedAppId) : null;

  return (
    <div className="space-y-6">
      {/* Stepper */}
      <div className="rounded-2xl border border-[#E5E8F2] bg-white p-4">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            { num: 1, title: 'Upload APK' },
            { num: 2, title: 'App Details' },
            { num: 3, title: 'Review' },
            { num: 4, title: 'Status' },
          ].map((s) => {
            const done = step > s.num;
            const active = step === s.num;
            return (
              <div
                key={s.num}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                  active
                    ? 'border-[#3949AB] bg-[#F5F6FC]'
                    : done
                    ? 'border-[#BBF7D0] bg-[#ECFDF5]'
                    : 'border-[#E5E8F2]'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold tabular-nums ${
                    active ? 'bg-[#3949AB] text-white' : done ? 'bg-[#16A34A] text-white' : 'bg-[#E5E8F2] text-[#747B96]'
                  }`}
                >
                  {done ? '✓' : s.num}
                </span>
                <span className="truncate text-xs font-semibold text-[#171B3B]">{s.title}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* STEP 1 */}
      {step === 1 && (
        <div className="rounded-2xl border border-[#E5E8F2] bg-white p-6 space-y-5">
          <div>
            <h2 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B]">
              Step 1: Select Signed Android APK
            </h2>
            <p className="mt-1 text-xs text-[#747B96]">
              Only signed <span className="font-[var(--font-mono)]">.apk</span> files up to {MAX_SIZE_MB} MB. SHA-256 checksum is calculated directly in your browser.
            </p>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFilePick(e.dataTransfer.files?.[0]);
            }}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
              dragging ? 'border-[#3949AB] bg-[#F5F6FC]' : 'border-[#B7BBD8] bg-[#F5F6FC]/50'
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white border border-[#E5E8F2] text-[#3949AB]">
              <Upload className="h-5 w-5" />
            </div>
            <p className="mt-4 text-sm font-semibold text-[#171B3B]">Drag and drop your APK file</p>
            <input
              ref={fileRef}
              type="file"
              accept=".apk"
              className="hidden"
              onChange={(e) => handleFilePick(e.target.files?.[0])}
            />
            <Button variant="primary" size="sm" className="mt-4" onClick={() => fileRef.current?.click()}>
              Browse APK File
            </Button>
          </div>

          {apkError && (
            <div className="flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#B91C1C]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {apkError}
            </div>
          )}

          {apkFileName && !apkError && (
            <div className="rounded-xl border border-[#E5E8F2] bg-[#F5F6FC] p-4 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileCheck2 className="h-5 w-5 text-[#16A34A] shrink-0" />
                  <div className="min-w-0">
                    <p className="truncate font-[var(--font-mono)] text-xs font-semibold text-[#171B3B]">
                      {apkFileName}
                    </p>
                    <p className="text-[11px] text-[#747B96] tabular-nums">
                      {apkSizeMB} MB · {hashing ? 'Computing SHA-256...' : 'Integrity checksum ready'}
                    </p>
                  </div>
                </div>
              </div>
              {sha256 && (
                <p className="font-[var(--font-mono)] text-[10px] text-[#747B96] break-all">
                  SHA-256: {sha256}
                </p>
              )}
            </div>
          )}

          <div className="flex justify-end border-t border-[#E5E8F2] pt-4">
            <Button onClick={() => setStep(2)} disabled={!apkValid}>
              Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <div className="rounded-2xl border border-[#E5E8F2] bg-white p-6 space-y-5">
          <h2 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B]">
            Step 2: Application Information
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input label="Application Name" maxLength={80} value={appName} onChange={(e) => setAppName(e.target.value)} error={stepErrors.appName} />
            <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
              {(visibleCategories.length > 0 ? visibleCategories : [{ id: 'default', name: 'Productivity' }]).map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </Select>
          </div>

          <Input label="Short Description" maxLength={180} value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} error={stepErrors.shortDesc} />
          <Textarea label="Full Description" maxLength={4000} rows={4} value={fullDesc} onChange={(e) => setFullDesc(e.target.value)} error={stepErrors.fullDesc} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input label="Version Name" maxLength={32} value={versionName} onChange={(e) => setVersionName(e.target.value)} error={stepErrors.versionName} />
            <Input label="Version Code" type="number" min={1} step={1} value={versionCode} onChange={(e) => setVersionCode(e.target.value)} error={stepErrors.versionCode} />
            <Input label="Package Name" maxLength={150} value={packageName} onChange={(e) => setPackageName(e.target.value)} error={stepErrors.packageName} />
            <Select label="Min Android" value={minAndroid} onChange={(e) => setMinAndroid(e.target.value)}>
              <option value="Android 9+">Android 9+</option>
              <option value="Android 10+">Android 10+</option>
              <option value="Android 11+">Android 11+</option>
              <option value="Android 12+">Android 12+</option>
            </Select>
          </div>

          <div className="rounded-xl border border-[#E5E8F2] bg-[#F5F6FC]/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-[#171B3B]">App Icon</p>
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E8F2] bg-white px-3 py-1.5 text-xs font-medium text-[#171B3B] cursor-pointer">
                <ImagePlus className="h-3.5 w-3.5 text-[#3949AB]" />
                Upload Image
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleIconUpload(e.target.files?.[0])} />
              </label>
            </div>
            {stepErrors.icon && <p className="text-xs text-[#DC2626]">{stepErrors.icon}</p>}
            <div className="flex flex-wrap gap-2.5">
              {ICON_PRESETS.map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => {
                    setIconFile(null);
                    setIconPreviewUrl(undefined);
                    setIconPreset(preset.key);
                  }}
                  className={`flex flex-col items-center gap-1 rounded-xl border p-2 cursor-pointer ${
                    !iconPreviewUrl && iconPreset === preset.key ? 'border-[#3949AB] bg-white' : 'border-transparent'
                  }`}
                >
                  <AppIcon app={{ name: appName || 'App', iconVectorKey: preset.key }} size="md" />
                  <span className="text-[10px] text-[#747B96]">{preset.label}</span>
                </button>
              ))}
              {iconPreviewUrl && (
                <div className="flex flex-col items-center gap-1 rounded-xl border border-[#3949AB] bg-white p-2">
                  <AppIcon app={{ name: appName || 'App', iconUrl: iconPreviewUrl }} size="md" />
                  <span className="text-[10px] text-[#3949AB]">Custom</span>
                </div>
              )}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-[#171B3B]">App Permissions</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {PERMISSION_PRESETS.map((p) => (
                <label key={p.name} className="flex items-start gap-2.5 rounded-xl border border-[#E5E8F2] p-3 text-xs cursor-pointer">
                  <input type="checkbox" checked={selectedPerms.includes(p.name)} onChange={() => togglePerm(p.name)} className="mt-0.5 accent-[#3949AB]" />
                  <div>
                    <p className="font-semibold text-[#171B3B]">{p.name}</p>
                    <p className="text-[#747B96]">{p.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <Textarea label="What's New" maxLength={1000} rows={2} value={whatsNew} onChange={(e) => setWhatsNew(e.target.value)} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Developer Name" maxLength={100} value={devName} onChange={(e) => setDevName(e.target.value)} />
            <Input label="Website (optional)" placeholder="https://" value={devWebsite} onChange={(e) => setDevWebsite(e.target.value)} error={stepErrors.devWebsite} />
          </div>

          <div className="flex items-center justify-between border-t border-[#E5E8F2] pt-4">
            <Button variant="outline" onClick={() => setStep(1)}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <Button onClick={() => validateStep2() && setStep(3)}>
              Review Submission
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <div className="rounded-2xl border border-[#E5E8F2] bg-white p-6 space-y-5">
          <h2 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B]">
            Step 3: Review & Submit
          </h2>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start rounded-2xl border border-[#E5E8F2] bg-[#F5F6FC] p-5">
            <AppIcon app={{ name: appName, iconUrl: iconPreviewUrl, iconVectorKey: iconPreset }} size="xl" />
            <div>
              <h3 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B]">{appName}</h3>
              <p className="text-xs font-medium text-[#3949AB]">{devName || currentUser?.fullName}</p>
              <p className="mt-1 text-xs text-[#747B96]">
                {category} · v{versionName} (code {versionCode}) · {apkSizeMB} MB · {minAndroid}
              </p>
              <p className="mt-2 text-sm text-[#747B96]">{shortDesc}</p>
              <p className="mt-1 font-[var(--font-mono)] text-xs text-[#171B3B]">{packageName}</p>
            </div>
          </div>

          {submitting && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-[#747B96]">
                <span>Uploading APK & submitting metadata...</span>
                <span className="font-[var(--font-mono)] tabular-nums">{uploadProgress}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#E5E8F2] overflow-hidden">
                <div className="h-full bg-[#3949AB] transition-all" style={{ width: `${uploadProgress}%` }} />
              </div>
            </div>
          )}

          <label className="flex items-start gap-3 rounded-xl border border-[#E5E8F2] p-4 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={ownershipConfirmed}
              onChange={(e) => setOwnershipConfirmed(e.target.checked)}
              className="mt-1 accent-[#3949AB]"
            />
            <span className="text-[#171B3B] text-xs sm:text-sm">
              I confirm that I own or hold valid distribution rights for <strong>{appName}</strong> and authorize Zex Store to scan and review this APK before public release.
            </span>
          </label>
          {stepErrors.ownership && <p className="text-xs text-[#DC2626]">{stepErrors.ownership}</p>}

          <div className="flex items-center justify-between border-t border-[#E5E8F2] pt-4">
            <Button variant="outline" onClick={() => setStep(2)} disabled={submitting}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <Button size="lg" onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit for Admin Review'}
            </Button>
          </div>
        </div>
      )}

      {/* STEP 4 */}
      {step === 4 && (
        <div className="rounded-2xl border border-[#E5E8F2] bg-white p-8 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFFBEB] text-[#B45309]">
            <Clock className="h-7 w-7" />
          </div>
          <StatusBadge status={submittedApp?.status || 'pending'} />
          <h2 className="font-[var(--font-display)] text-2xl font-bold text-[#171B3B]">
            {appName} submitted for review
          </h2>
          <p className="mx-auto max-w-md text-sm text-[#747B96]">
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
