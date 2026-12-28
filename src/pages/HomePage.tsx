import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Camera,
  ChevronLeft,
  ChevronRight,
  Code2,
  Download,
  Gamepad2,
  Headphones,
  Shield,
  Star,
  Sun,
  Wallet,
  Wrench,
} from 'lucide-react';
import { formatDownloads } from '../data/seedData';
import { useStore } from '../context/StoreContext';
import { CategoryItem } from '../types/store';
import { AppCard } from '../components/ui/AppCard';
import { AppIcon } from '../components/ui/Primitives';

const CATEGORY_ICONS: Record<CategoryItem['iconKey'], React.ComponentType<{ className?: string }>> = {
  productivity: Briefcase,
  education: BookOpen,
  entertainment: Headphones,
  tools: Wrench,
  lifestyle: Sun,
  finance: Wallet,
  photography: Camera,
  games: Gamepad2,
  utilities: Shield,
  development: Code2,
};

export function HomePage() {
  const { apps, categories, getAppRating, navigate, recordDownload } = useStore();
  const [selectedChip, setSelectedChip] = useState<string>('For you');
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  const publishedApps = useMemo(() => apps.filter((a) => a.status === 'published'), [apps]);
  const featuredApps = useMemo(() => {
    const f = publishedApps.filter((a) => a.featured);
    return f.length > 0 ? f : publishedApps.slice(0, 4);
  }, [publishedApps]);

  const activeSpotlight = featuredApps.length > 0 ? featuredApps[spotlightIndex % featuredApps.length] : null;
  const spotlightRating = activeSpotlight ? getAppRating(activeSpotlight.id) : { avg: 0, count: 0 };

  const visibleCategories = useMemo(
    () => categories.filter((c) => c.visible),
    [categories]
  );

  const chipList = ['For you', 'Top charts', ...visibleCategories.slice(0, 7).map((c) => c.name)];

  const rankedApps = useMemo(() => {
    const base =
      selectedChip === 'For you' || selectedChip === 'Top charts'
        ? publishedApps
        : publishedApps.filter((a) => a.category === selectedChip);
    return [...base].sort((a, b) => b.downloads - a.downloads).slice(0, 6);
  }, [publishedApps, selectedChip]);

  const freshReleases = useMemo(
    () => [...publishedApps].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [publishedApps]
  );

  return (
    <div className="mx-auto max-w-6xl px-3.5 sm:px-6 pt-3 sm:pt-5 space-y-7">
      {/* Native Scrollable Category Chip Strip */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-3.5 px-3.5 sm:mx-0 sm:px-0">
        {chipList.map((chip) => {
          const active = selectedChip === chip;
          return (
            <button
              key={chip}
              type="button"
              onClick={() => setSelectedChip(chip)}
              className={`rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-all active:scale-95 cursor-pointer ${
                active
                  ? 'bg-[#171B3B] text-white'
                  : 'bg-white text-[#747B96] border border-[#E5E8F2] hover:text-[#171B3B]'
              }`}
            >
              {chip}
            </button>
          );
        })}
      </div>

      {publishedApps.length > 0 && (
        <>
          {/* Spotlight App Banner Carousel */}
          {activeSpotlight && (
            <section className="relative">
              <div className="rounded-3xl bg-[#171B3B] p-5 sm:p-7 text-white">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4 min-w-0">
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'app', appId: activeSpotlight.id })}
                      className="cursor-pointer shrink-0"
                    >
                      <AppIcon
                        app={activeSpotlight}
                        size="xl"
                        priority
                        className="rounded-[22px] border-white/15 shadow-lg"
                      />
                    </button>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#B7BBD8]">
                        Featured · {activeSpotlight.category}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate({ page: 'app', appId: activeSpotlight.id })}
                        className="mt-1 block truncate font-[var(--font-display)] text-2xl sm:text-3xl font-extrabold tracking-tight text-white hover:underline text-left cursor-pointer"
                      >
                        {activeSpotlight.name}
                      </button>
                      <p className="mt-1 text-xs sm:text-sm text-[#B7BBD8] line-clamp-2 max-w-md">
                        {activeSpotlight.shortDescription}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-white/80 tabular-nums">
                        {spotlightRating.count > 0 && (
                          <span className="inline-flex items-center gap-1 font-semibold text-white">
                            <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                            {spotlightRating.avg}
                          </span>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{formatDownloads(activeSpotlight.downloads)} downloads</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-[var(--font-mono)]">{activeSpotlight.apkSizeMB} MB</span>
                      </div>
                    </div>
                  </div>

                  {/* Direct Download — No login, no confirmation dialog */}
                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => recordDownload(activeSpotlight.id)}
                      className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-bold text-[#171B3B] hover:bg-[#EEF0FF] active:scale-95 transition-all cursor-pointer"
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'app', appId: activeSpotlight.id })}
                      className="rounded-full border border-white/25 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
                    >
                      Details
                    </button>
                  </div>
                </div>

                {featuredApps.length > 1 && (
                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5">
                    <div className="flex items-center gap-1.5">
                      {featuredApps.map((fa, idx) => (
                        <button
                          key={fa.id}
                          type="button"
                          onClick={() => setSpotlightIndex(idx)}
                          aria-label={`Show ${fa.name}`}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            idx === spotlightIndex % featuredApps.length
                              ? 'w-6 bg-white'
                              : 'w-1.5 bg-white/30 hover:bg-white/50'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setSpotlightIndex((i) => (i - 1 + featuredApps.length) % featuredApps.length)
                        }
                        aria-label="Previous featured app"
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSpotlightIndex((i) => (i + 1) % featuredApps.length)}
                        aria-label="Next featured app"
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Top Charts Ranked List */}
          <section>
            <div className="flex items-center justify-between mb-2.5 px-1">
              <h2 className="font-[var(--font-display)] text-lg font-bold text-[#171B3B]">
                {selectedChip === 'For you' || selectedChip === 'Top charts'
                  ? 'Most downloaded'
                  : `Top in ${selectedChip}`}
              </h2>
              <button
                type="button"
                onClick={() =>
                  navigate({
                    page: 'explore',
                    category:
                      selectedChip === 'For you' || selectedChip === 'Top charts'
                        ? undefined
                        : selectedChip,
                  })
                }
                className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#3949AB] hover:text-[#171B3B] cursor-pointer"
              >
                See all
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {rankedApps.length > 0 ? (
              <div className="grid grid-cols-1 gap-1 md:grid-cols-2 rounded-2xl border border-[#E5E8F2] bg-white/80 p-2">
                {rankedApps.map((app, idx) => (
                  <AppCard key={app.id} app={app} variant="row" rank={idx + 1} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#B7BBD8] bg-white p-8 text-center text-sm text-[#747B96]">
                No published apps in {selectedChip} yet.
              </div>
            )}
          </section>

          {/* Recently Published Horizontal Carousel */}
          <section>
            <div className="flex items-center justify-between mb-3 px-1">
              <h2 className="font-[var(--font-display)] text-lg font-bold text-[#171B3B]">
                Recently published
              </h2>
              <button
                type="button"
                onClick={() => navigate({ page: 'explore' })}
                className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#3949AB] cursor-pointer"
              >
                Browse
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 -mx-3.5 px-3.5 sm:mx-0 sm:px-0">
              {freshReleases.map((app) => (
                <AppCard key={app.id} app={app} variant="tile" />
              ))}
            </div>
          </section>
        </>
      )}

      {/* Quick Category Icon Strip */}
      <section>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="font-[var(--font-display)] text-lg font-bold text-[#171B3B]">
            Popular categories
          </h2>
          <button
            type="button"
            onClick={() => navigate({ page: 'categories' })}
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#3949AB] cursor-pointer"
          >
            All {visibleCategories.length}
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-5 lg:grid-cols-10 gap-2.5">
          {visibleCategories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.iconKey] || Wrench;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate({ page: 'explore', category: cat.name })}
                className="flex flex-col items-center gap-1.5 rounded-2xl border border-[#E5E8F2] bg-white p-2.5 text-center transition-all hover:border-[#6C7CFF] active:scale-95 cursor-pointer"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5F6FC] text-[#3949AB]">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="w-full truncate text-[10px] font-semibold text-[#171B3B]">
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
