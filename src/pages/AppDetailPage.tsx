import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Flag,
  HardDrive,
  Lock,
  Smartphone,
  Star,
  Trash2,
} from 'lucide-react';
import { formatDownloads } from '../data/seedData';
import { useStore } from '../context/StoreContext';
import { AppReport } from '../types/store';
import { AppCard } from '../components/ui/AppCard';
import {
  AppIcon,
  Button,
  EmptyState,
  Input,
  Modal,
  Select,
  StatusBadge,
  Textarea,
} from '../components/ui/Primitives';
import { ScreenshotPreview } from '../components/ui/ScreenshotPreview';

export function AppDetailPage({ appId }: { appId: string }) {
  const {
    apps,
    reviews,
    currentUser,
    navigate,
    recordDownload,
    addReview,
    deleteReview,
    getAppRating,
    submitReport,
  } = useStore();

  const app = apps.find((a) => a.id === appId);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Review state
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [revError, setRevError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Report state
  const [reportReason, setReportReason] = useState<AppReport['reason']>('Broken APK');
  const [reportDetails, setReportDetails] = useState('');
  const [reportEmail, setReportEmail] = useState(currentUser?.email || '');
  const [reportError, setReportError] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  useEffect(() => {
    if (currentUser?.email) {
      setReportEmail((prev) => prev || currentUser.email);
    }
  }, [currentUser?.email]);

  const appReviews = useMemo(
    () => reviews.filter((r) => r.appId === appId),
    [reviews, appId]
  );
  const rating = getAppRating(appId);

  const relatedApps = useMemo(() => {
    if (!app) return [];
    const sameCat = apps.filter(
      (a) => a.status === 'published' && a.id !== app.id && a.category === app.category
    );
    const others = apps.filter(
      (a) => a.status === 'published' && a.id !== app.id && a.category !== app.category
    );
    return [...sameCat, ...others].slice(0, 3);
  }, [apps, app]);

  if (!app) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={<AlertTriangle className="h-6 w-6" />}
          title="Application not found"
          description="This application may have been removed or suspended from the catalog."
          action={
            <Button onClick={() => navigate({ page: 'explore' })}>
              Back to Explore Apps
            </Button>
          }
        />
      </div>
    );
  }

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingReview) return;
    setSubmittingReview(true);
    try {
      const res = await addReview(app.id, revRating, revTitle, revComment);
      if (!res.ok) {
        setRevError(res.error || 'Could not publish review.');
        return;
      }
      setRevError('');
      setRevTitle('');
      setRevComment('');
      setRevRating(5);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingReport) return;
    if (reportDetails.trim().length < 10) {
      setReportError('Please describe the issue in at least 10 characters.');
      return;
    }
    setSubmittingReport(true);
    try {
      const res = await submitReport(app.id, reportReason, reportDetails, reportEmail);
      if (!res.ok) {
        setReportError(res.error || 'Could not submit report. Please try again.');
        return;
      }
      setReportError('');
      setReportDetails('');
      setReportModalOpen(false);
    } finally {
      setSubmittingReport(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-3.5 py-4 sm:px-6 sm:py-6">
      {/* Main Header Panel */}
      <section className="rounded-2xl border border-[#E5E8F2] bg-white p-5 sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <AppIcon app={app} size="xl" />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171B3B] sm:text-3xl">
                  {app.name}
                </h1>
                {app.status !== 'published' && <StatusBadge status={app.status} />}
              </div>
              <p className="mt-1 text-sm font-medium text-[#3949AB]">{app.developerName}</p>
              <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#747B96]">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'explore', category: app.category })}
                  className="hover:text-[#171B3B] underline-offset-2 hover:underline cursor-pointer"
                >
                  {app.category}
                </button>
                <span aria-hidden="true">·</span>
                <span className="font-[var(--font-mono)]">{app.packageName}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {rating.count > 0 ? (
                    <span className="inline-flex items-center gap-1 text-[#171B3B] font-medium">
                      <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                      {rating.avg} ({rating.count} {rating.count === 1 ? 'review' : 'reviews'})
                    </span>
                  ) : (
                    'No reviews yet'
                  )}
                </span>
              </p>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#747B96]">
                {app.shortDescription}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col lg:items-stretch shrink-0">
            <Button
              size="lg"
              onClick={() => recordDownload(app.id)}
              disabled={app.status !== 'published'}
            >
              <Download className="h-4 w-4" />
              Download ({app.apkSizeMB} MB)
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => setReportModalOpen(true)}
            >
              <Flag className="h-4 w-4 text-[#747B96]" />
              Report App
            </Button>
            <p className="text-[11px] text-[#747B96] text-center lg:text-left">
              No login required. Android handles APK installation after download.
            </p>
          </div>
        </div>

        {/* Metadata Strip */}
        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#E5E8F2] pt-6 sm:grid-cols-3 lg:grid-cols-5">
          <div>
            <p className="flex items-center gap-1.5 text-xs text-[#747B96]">
              <Download className="h-3.5 w-3.5" /> Downloads
            </p>
            <p className="mt-1 font-[var(--font-display)] text-lg font-bold text-[#171B3B] tabular-nums">
              {formatDownloads(app.downloads)}
            </p>
          </div>
          <div>
            <p className="flex items-center gap-1.5 text-xs text-[#747B96]">
              <CheckCircle2 className="h-3.5 w-3.5" /> Version
            </p>
            <p className="mt-1 font-[var(--font-mono)] text-base font-semibold text-[#171B3B] tabular-nums">
              {app.versionName}
            </p>
          </div>
          <div>
            <p className="flex items-center gap-1.5 text-xs text-[#747B96]">
              <HardDrive className="h-3.5 w-3.5" /> APK Size
            </p>
            <p className="mt-1 font-[var(--font-mono)] text-base font-semibold text-[#171B3B] tabular-nums">
              {app.apkSizeMB} MB
            </p>
          </div>
          <div>
            <p className="flex items-center gap-1.5 text-xs text-[#747B96]">
              <Smartphone className="h-3.5 w-3.5" /> Requirement
            </p>
            <p className="mt-1 text-base font-semibold text-[#171B3B]">{app.minAndroid}</p>
          </div>
          <div>
            <p className="flex items-center gap-1.5 text-xs text-[#747B96]">
              <Calendar className="h-3.5 w-3.5" /> Last Updated
            </p>
            <p className="mt-1 font-[var(--font-mono)] text-sm font-semibold text-[#171B3B] tabular-nums">
              {app.lastUpdated}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Split */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          {/* Screenshots Gallery */}
          {app.screenshots.length > 0 && (
            <section className="rounded-xl border border-[#E5E8F2] bg-white p-6">
              <h2 className="font-[var(--font-display)] text-lg font-bold text-[#171B3B]">
                Screenshots
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {app.screenshots.map((shot, idx) => (
                  <button
                    key={shot.id}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="group text-left cursor-pointer"
                  >
                    <div className="overflow-hidden rounded-xl transition-transform duration-150 group-hover:-translate-y-0.5">
                      <ScreenshotPreview spec={shot} app={app} />
                    </div>
                    <p className="mt-2 text-xs font-semibold text-[#171B3B]">{shot.title}</p>
                    <p className="text-[11px] text-[#747B96] line-clamp-1">{shot.caption}</p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Description */}
          <section className="rounded-xl border border-[#E5E8F2] bg-white p-6">
            <h2 className="font-[var(--font-display)] text-lg font-bold text-[#171B3B]">
              About this application
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#747B96] whitespace-pre-line">
              {app.fullDescription}
            </div>

            <div className="mt-6 border-t border-[#E5E8F2] pt-5">
              <h3 className="text-sm font-bold text-[#171B3B]">What’s New in v{app.versionName}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#747B96]">{app.whatsNew}</p>
            </div>
          </section>

          {/* Ratings & Reviews (Strictly real submitted reviews) */}
          <section className="rounded-xl border border-[#E5E8F2] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-[var(--font-display)] text-lg font-bold text-[#171B3B]">
                  Ratings & Reviews
                </h2>
                <p className="text-xs text-[#747B96]">
                  Only real user-submitted reviews are displayed and aggregated.
                </p>
              </div>
              {rating.count > 0 && (
                <div className="text-right">
                  <p className="font-[var(--font-display)] text-2xl font-bold text-[#171B3B] tabular-nums">
                    {rating.avg}
                  </p>
                  <p className="text-xs text-[#747B96] tabular-nums">
                    {rating.count} {rating.count === 1 ? 'review' : 'reviews'}
                  </p>
                </div>
              )}
            </div>

            {/* Submit Review Form */}
            <form
              onSubmit={handleReviewSubmit}
              className="mt-5 rounded-xl border border-[#E5E8F2] bg-[#F5F6FC] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[#171B3B]">Write a review</p>
                <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRevRating(n)}
                      className="p-0.5 cursor-pointer"
                      aria-label={`Rate ${n} stars`}
                    >
                      <Star
                        className={`h-5 w-5 ${
                          n <= revRating
                            ? 'fill-[#F59E0B] text-[#F59E0B]'
                            : 'text-[#B7BBD8]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <Input
                placeholder="Review headline (optional)"
                maxLength={100}
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
              />
              <Textarea
                rows={3}
                maxLength={1500}
                placeholder="Share your experience installing and using this app..."
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                error={revError}
              />
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-[#747B96]">
                  {currentUser ? (
                    <>Posting as {currentUser.fullName}</>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => navigate({ page: 'auth', mode: 'login' })}
                        className="font-semibold text-[#3949AB] hover:underline cursor-pointer"
                      >
                        Sign in
                      </button>{' '}
                      to publish a review
                    </>
                  )}
                </span>
                <Button type="submit" size="sm" disabled={!currentUser || submittingReview}>
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </Button>
              </div>
            </form>

            {/* Review List */}
            <div className="mt-6 space-y-4">
              {appReviews.length > 0 ? (
                appReviews.map((rev) => (
                  <article key={rev.id} className="border-t border-[#E5E8F2] pt-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#171B3B]">{rev.userName}</span>
                          <span className="text-xs text-[#747B96] tabular-nums">
                            v{rev.version} · {rev.createdAt}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${
                                i < rev.rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#E5E8F2]'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      {currentUser && (currentUser.id === rev.userId || currentUser.role === 'admin') && (
                        <button
                          type="button"
                          onClick={() => deleteReview(rev.id)}
                          aria-label="Delete review"
                          className="rounded p-1.5 text-[#747B96] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <h4 className="mt-2 text-sm font-semibold text-[#171B3B]">{rev.title}</h4>
                    <p className="mt-1 text-sm leading-relaxed text-[#747B96]">{rev.comment}</p>
                  </article>
                ))
              ) : (
                <p className="py-6 text-center text-sm text-[#747B96]">
                  No reviews have been submitted for {app.name} yet. Be the first to review it.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Right Technical Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Permissions */}
          <section className="rounded-xl border border-[#E5E8F2] bg-white p-5">
            <h2 className="flex items-center gap-2 font-[var(--font-display)] text-base font-bold text-[#171B3B]">
              <Lock className="h-4 w-4 text-[#3949AB]" />
              Permissions ({app.permissions.length})
            </h2>
            {app.permissions.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {app.permissions.map((perm) => (
                  <li key={perm.name} className="border-t border-[#E5E8F2] pt-3 first:border-t-0 first:pt-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-[#171B3B]">{perm.name}</span>
                      <span
                        className={`text-[11px] font-medium ${
                          perm.level === 'sensitive' ? 'text-[#B45309]' : 'text-[#747B96]'
                        }`}
                      >
                        {perm.level === 'sensitive' ? 'Sensitive' : 'Standard'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#747B96]">{perm.description}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-[#747B96]">No special permissions declared.</p>
            )}
          </section>

          {/* APK Metadata */}
          <section className="rounded-xl border border-[#E5E8F2] bg-white p-5">
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#171B3B]">
              APK Package Details
            </h2>
            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-[#747B96]">File Name</dt>
                <dd className="font-[var(--font-mono)] text-[#171B3B] truncate max-w-[180px]">{app.apkFileName}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#747B96]">Version Code</dt>
                <dd className="font-[var(--font-mono)] text-[#171B3B] tabular-nums">{app.versionCode}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#747B96]">Developer</dt>
                <dd className="text-[#171B3B] font-medium">{app.developerName}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#747B96]">Published</dt>
                <dd className="font-[var(--font-mono)] text-[#171B3B] tabular-nums">{app.publishedAt}</dd>
              </div>
              <div className="pt-2 border-t border-[#E5E8F2]">
                <dt className="text-[#747B96] mb-1">SHA-256 Digest</dt>
                <dd className="rounded-lg bg-[#F5F6FC] p-2 font-[var(--font-mono)] text-[10px] break-all text-[#171B3B]">
                  {app.sha256}
                </dd>
              </div>
            </dl>
          </section>

          {/* Version History */}
          <section className="rounded-xl border border-[#E5E8F2] bg-white p-5">
            <h2 className="font-[var(--font-display)] text-base font-bold text-[#171B3B]">
              Version History
            </h2>
            {app.versions.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {app.versions.map((ver) => (
                  <li key={`${ver.versionCode}-${ver.versionName}`} className="border-t border-[#E5E8F2] pt-3 first:border-t-0 first:pt-0">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-[var(--font-mono)] font-semibold text-[#171B3B]">
                        v{ver.versionName}
                      </span>
                      <span className="text-xs text-[#747B96] tabular-nums">{ver.releasedAt}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#747B96]">{ver.notes}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-[#747B96]">No release history recorded yet.</p>
            )}
          </section>
        </aside>
      </div>

      {/* Related Applications */}
      {relatedApps.length > 0 && (
        <section className="mt-14 border-t border-[#E5E8F2] pt-10">
          <h2 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B]">
            Related Applications
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {relatedApps.map((item) => (
              <AppCard key={item.id} app={item} variant="compact" />
            ))}
          </div>
        </section>
      )}

      {/* Report App Modal */}
      <Modal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title={`Report ${app.name}`}
        subtitle="Reports go directly to the Zex Store moderation queue."
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <Select
            label="Reason for report"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value as AppReport['reason'])}
          >
            <option value="Malware or Security">Malware or Security</option>
            <option value="Copyright / Infringement">Copyright / Infringement</option>
            <option value="Broken APK">Broken APK</option>
            <option value="Misleading Metadata">Misleading Metadata</option>
            <option value="Other">Other</option>
          </Select>
          <Input
            label="Your email"
            type="email"
            placeholder="you@example.com"
            value={reportEmail}
            onChange={(e) => setReportEmail(e.target.value)}
            required
          />
          <Textarea
            label="Details"
            rows={4}
            maxLength={1500}
            placeholder="Describe what you encountered, including Android version if reporting a crash..."
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            error={reportError}
            required
          />
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <Button type="button" variant="outline" onClick={() => setReportModalOpen(false)} disabled={submittingReport}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" disabled={submittingReport}>
              {submittingReport ? 'Submitting...' : 'Submit Report'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Lightbox Modal */}
      <Modal
        open={lightboxIndex !== null}
        onClose={() => setLightboxIndex(null)}
        title={lightboxIndex !== null ? app.screenshots[lightboxIndex]?.title || app.name : ''}
        subtitle={lightboxIndex !== null ? app.screenshots[lightboxIndex]?.caption : ''}
        maxWidth="max-w-md"
      >
        {lightboxIndex !== null && app.screenshots[lightboxIndex] && (
          <div className="space-y-4">
            <ScreenshotPreview spec={app.screenshots[lightboxIndex]} app={app} />
            {app.screenshots.length > 1 && (
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex - 1 + app.screenshots.length) % app.screenshots.length)
                  }
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <span className="text-xs text-[#747B96] tabular-nums">
                  {lightboxIndex + 1} / {app.screenshots.length}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % app.screenshots.length)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
