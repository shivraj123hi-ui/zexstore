import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Camera,
  ChevronLeft,
  ChevronRight,
  Code2,
  Gamepad2,
  Headphones,
  Shield,
  Sun,
  Wallet,
  Wrench,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AppItem, CategoryItem } from '../types/store';
import { AppCard } from '../components/ui/AppCard';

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

function AppCarouselSection({
  title,
  meta,
  apps,
  actionLabel,
  onAction,
}: {
  title: string;
  meta?: string;
  apps: AppItem[];
  actionLabel?: string;
  onAction?: () => void;
}) {
  const railRef = useRef<HTMLDivElement>(null);

  const scrollRail = (direction: -1 | 1) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({ left: direction * 360, behavior: 'smooth' });
  };

  if (apps.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3 px-0.5">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h2 className="truncate font-[var(--font-display)] text-lg sm:text-xl font-extrabold tracking-tight text-[#171B3B] dark:text-[#EEF0FA]">
            {title}
          </h2>
          {meta && (
            <span className="shrink-0 text-xs font-medium text-[#747B96] dark:text-[#9CA3C4] tabular-nums">
              {meta}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onAction && actionLabel && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3949AB] hover:text-[#171B3B] dark:text-[#98A4FF] dark:hover:text-white transition-colors cursor-pointer mr-1"
            >
              <span>{actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollRail(-1)}
              aria-label={`Scroll ${title} left`}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E8F2] bg-white text-[#747B96] hover:border-[#B7BBD8] hover:text-[#171B3B] dark:border-[#24294A] dark:bg-[#141830] dark:text-[#9CA3C4] dark:hover:text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollRail(1)}
              aria-label={`Scroll ${title} right`}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E8F2] bg-white text-[#747B96] hover:border-[#B7BBD8] hover:text-[#171B3B] dark:border-[#24294A] dark:bg-[#141830] dark:text-[#9CA3C4] dark:hover:text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={railRef}
        className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1 -mx-3.5 px-3.5 sm:mx-0 sm:px-0"
      >
        {apps.map((app) => (
          <AppCard key={app.id} app={app} variant="tile" />
        ))}
      </div>
    </section>
  );
}

export function HomePage() {
  const { apps, categories, getAppRating, navigate } = useStore();
  const [selectedChip, setSelectedChip] = useState<string>('For you');

  const publishedApps = useMemo(() => apps.filter((a) => a.status === 'published'), [apps]);

  const visibleCategories = useMemo(
    () => categories.filter((c) => c.visible),
    [categories]
  );

  const chipList = useMemo(
    () => ['For you', 'Top charts', ...visibleCategories.map((c) => c.name)],
    [visibleCategories]
  );

  const filteredPool = useMemo(() => {
    if (selectedChip === 'For you' || selectedChip === 'Top charts') {
      return publishedApps;
    }
    return publishedApps.filter((a) => a.category === selectedChip);
  }, [publishedApps, selectedChip]);

  const topRatedApps = useMemo(() => {
    return [...filteredPool]
      .sort((a, b) => {
        const diff = getAppRating(b.id).avg - getAppRating(a.id).avg;
        return diff !== 0 ? diff : b.downloads - a.downloads;
      })
      .slice(0, 12);
  }, [filteredPool, getAppRating]);

  const featuredAndLatestApps = useMemo(() => {
    return [...filteredPool]
      .sort((a, b) => {
        if (Boolean(b.featured) !== Boolean(a.featured)) return b.featured ? 1 : -1;
        return b.publishedAt.localeCompare(a.publishedAt);
      })
      .slice(0, 12);
  }, [filteredPool]);

  const trendingApps = useMemo(() => {
    return [...filteredPool]
      .sort((a, b) => {
        if (Boolean(b.trending) !== Boolean(a.trending)) return b.trending ? 1 : -1;
        return b.downloads - a.downloads;
      })
      .slice(0, 12);
  }, [filteredPool]);

  const isCategoryFilter = selectedChip !== 'For you' && selectedChip !== 'Top charts';

  return (
    <div className="mx-auto max-w-6xl px-3.5 sm:px-6 pt-5 sm:pt-7 space-y-7">
      {/* Compact Bold Hero Header + Quick Filter Chips */}
      <div className="space-y-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-[var(--font-display)] text-2xl sm:text-3xl font-extrabold tracking-tight text-[#171B3B] dark:text-[#EEF0FA]">
            Discover Apps
          </h1>
          <p className="text-xs sm:text-sm text-[#747B96] dark:text-[#9CA3C4]">
            Direct, independent Android APK releases curated on Zex Store.
          </p>
        </div>

        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 -mx-3.5 px-3.5 sm:mx-0 sm:px-0"
          role="tablist"
          aria-label="Quick app filters"
        >
          {chipList.map((chip) => {
            const active = selectedChip === chip;
            return (
              <button
                key={chip}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedChip(chip)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-all active:scale-95 cursor-pointer ${
                  active
                    ? 'bg-[#171B3B] text-white dark:bg-[#6C7CFF] dark:text-[#0D1022]'
                    : 'bg-white text-[#747B96] border border-[#E5E8F2] hover:border-[#B7BBD8] hover:text-[#171B3B] dark:bg-[#141830] dark:border-[#24294A] dark:text-[#9CA3C4] dark:hover:text-[#EEF0FA]'
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>
      </div>

      {/* Structured Horizontal App Carousels */}
      {publishedApps.length > 0 && (
        <div className="space-y-8">
          {filteredPool.length > 0 ? (
            <>
              <AppCarouselSection
                title="Top Rated"
                apps={topRatedApps}
                actionLabel="View all"
                onAction={() =>
                  navigate({
                    page: 'explore',
                    category: isCategoryFilter ? selectedChip : undefined,
                    sort: 'rated',
                  })
                }
              />

              <AppCarouselSection
                title="Featured & Latest"
                meta={`${filteredPool.length} ${filteredPool.length === 1 ? 'app' : 'apps'}`}
                apps={featuredAndLatestApps}
                actionLabel="Browse"
                onAction={() =>
                  navigate({
                    page: 'explore',
                    category: isCategoryFilter ? selectedChip : undefined,
                    sort: 'latest',
                  })
                }
              />

              <AppCarouselSection
                title="Trending Now"
                apps={trendingApps}
                actionLabel="View all"
                onAction={() =>
                  navigate({
                    page: 'explore',
                    category: isCategoryFilter ? selectedChip : undefined,
                    sort: 'popular',
                  })
                }
              />
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#B7BBD8] dark:border-[#2A3058] bg-white dark:bg-[#141830] px-6 py-10 text-center">
              <p className="text-sm font-medium text-[#171B3B] dark:text-[#EEF0FA]">
                No published apps in {selectedChip} yet.
              </p>
              <button
                type="button"
                onClick={() => setSelectedChip('For you')}
                className="mt-2.5 text-xs font-semibold text-[#3949AB] hover:underline dark:text-[#98A4FF] cursor-pointer"
              >
                Show all apps
              </button>
            </div>
          )}
        </div>
      )}

      {/* Compact Popular Categories Grid */}
      <section className="space-y-3 pt-1">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="font-[var(--font-display)] text-lg sm:text-xl font-extrabold tracking-tight text-[#171B3B] dark:text-[#EEF0FA]">
            Popular Categories
          </h2>
          <button
            type="button"
            onClick={() => navigate({ page: 'categories' })}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#3949AB] hover:text-[#171B3B] dark:text-[#98A4FF] dark:hover:text-white cursor-pointer"
          >
            <span>All {visibleCategories.length}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-5 gap-2.5">
          {visibleCategories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.iconKey] || Wrench;
            const count = publishedApps.filter((a) => a.category === cat.name).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate({ page: 'explore', category: cat.name })}
                className="group flex items-center gap-3 rounded-2xl border border-[#E5E8F2] bg-white px-3.5 py-3 text-left transition-all hover:border-[#6C7CFF] active:scale-[0.98] dark:border-[#24294A] dark:bg-[#141830] dark:hover:border-[#6C7CFF] cursor-pointer"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5F6FC] text-[#3949AB] group-hover:bg-[#EEF0FF] dark:bg-[#1A2040] dark:text-[#98A4FF] dark:group-hover:bg-[#6C7CFF]/20 transition-colors">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#171B3B] dark:text-[#EEF0FA]">
                    {cat.name}
                  </p>
                  <p className="text-[10px] text-[#747B96] dark:text-[#9CA3C4] tabular-nums">
                    {count} {count === 1 ? 'app' : 'apps'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
