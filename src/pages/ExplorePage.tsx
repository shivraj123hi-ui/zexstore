import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PackageSearch, RotateCcw, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AppCard } from '../components/ui/AppCard';
import { AppCardSkeleton, Button, EmptyState, Pagination } from '../components/ui/Primitives';

const PAGE_SIZE = 6;

export function ExplorePage({
  initialCategory,
  initialQuery,
  initialSort,
}: {
  initialCategory?: string;
  initialQuery?: string;
  initialSort?: 'popular' | 'latest' | 'rated' | 'name';
}) {
  const { apps, categories, getAppRating } = useStore();
  const [query, setQuery] = useState(initialQuery || '');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'All');
  const [sortBy, setSortBy] = useState<'popular' | 'latest' | 'rated' | 'name'>(initialSort || 'popular');
  const [androidFilter, setAndroidFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const filterTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setSelectedCategory(initialCategory || 'All');
    setQuery(initialQuery || '');
    setSortBy(initialSort || 'popular');
    setPage(1);
  }, [initialCategory, initialQuery, initialSort]);

  useEffect(() => {
    return () => {
      if (filterTimerRef.current !== null) {
        window.clearTimeout(filterTimerRef.current);
      }
    };
  }, []);

  const handleFilterChange = (fn: () => void) => {
    setLoading(true);
    fn();
    setPage(1);
    if (filterTimerRef.current !== null) {
      window.clearTimeout(filterTimerRef.current);
    }
    filterTimerRef.current = window.setTimeout(() => {
      filterTimerRef.current = null;
      setLoading(false);
    }, 180);
  };

  const visibleCategories = useMemo(
    () => categories.filter((c) => c.visible).map((c) => c.name),
    [categories]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = apps
      .filter((a) => a.status === 'published')
      .filter((a) => selectedCategory === 'All' || a.category === selectedCategory)
      .filter((a) => androidFilter === 'All' || a.minAndroid === androidFilter)
      .filter(
        (a) =>
          !q ||
          a.name.toLowerCase().includes(q) ||
          a.shortDescription.toLowerCase().includes(q) ||
          a.developerName.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q)
      );

    return list.sort((a, b) => {
      if (sortBy === 'popular') return b.downloads - a.downloads;
      if (sortBy === 'latest') return b.lastUpdated.localeCompare(a.lastUpdated);
      if (sortBy === 'rated') return getAppRating(b.id).avg - getAppRating(a.id).avg;
      return a.name.localeCompare(b.name);
    });
  }, [apps, query, selectedCategory, androidFilter, sortBy, getAppRating]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const clearFilters = () => {
    handleFilterChange(() => {
      setQuery('');
      setSelectedCategory('All');
      setAndroidFilter('All');
      setSortBy('popular');
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-3.5 py-4 sm:px-6 sm:py-6">
      <div className="flex flex-col items-start justify-between gap-2 pb-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171B3B] dark:text-[#EEF0FA]">
            {selectedCategory !== 'All'
              ? selectedCategory
              : sortBy === 'rated'
              ? 'Top Rated Apps'
              : sortBy === 'latest'
              ? 'Latest Releases'
              : 'Explore Apps'}
          </h1>
          <p className="text-xs text-[#747B96] dark:text-[#9CA3C4]">
            Verified independent APK releases ready to download.
          </p>
        </div>
        <p className="text-xs font-medium text-[#747B96] dark:text-[#9CA3C4] tabular-nums">
          {filtered.length} {filtered.length === 1 ? 'app' : 'apps'}
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-[#E5E8F2] bg-white p-4 dark:border-[#24294A] dark:bg-[#141830] md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#747B96] dark:text-[#9CA3C4]" />
          <input
            type="search"
            value={query}
            onChange={(e) => handleFilterChange(() => setQuery(e.target.value))}
            placeholder="Search by app name, developer, or keyword..."
            className="w-full rounded-lg border border-[#E5E8F2] bg-[#F5F6FC] py-2 pl-9 pr-3 text-sm text-[#171B3B] focus:border-[#3949AB] focus:bg-white focus:outline-none dark:border-[#2A3058] dark:bg-[#191E3A] dark:text-[#EEF0FA] dark:placeholder:text-[#8E96B8] dark:focus:bg-[#1E2446]"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={selectedCategory}
            onChange={(e) => handleFilterChange(() => setSelectedCategory(e.target.value))}
            aria-label="Filter by category"
            className="w-full rounded-lg border border-[#E5E8F2] bg-white px-3 py-2 text-sm text-[#171B3B] focus:border-[#3949AB] focus:outline-none dark:border-[#2A3058] dark:bg-[#191E3A] dark:text-[#EEF0FA]"
          >
            <option value="All">All Categories</option>
            {visibleCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <select
            value={androidFilter}
            onChange={(e) => handleFilterChange(() => setAndroidFilter(e.target.value))}
            aria-label="Filter by Android version"
            className="w-full rounded-lg border border-[#E5E8F2] bg-white px-3 py-2 text-sm text-[#171B3B] focus:border-[#3949AB] focus:outline-none dark:border-[#2A3058] dark:bg-[#191E3A] dark:text-[#EEF0FA]"
          >
            <option value="All">Any Android</option>
            <option value="Android 9+">Android 9+</option>
            <option value="Android 10+">Android 10+</option>
            <option value="Android 11+">Android 11+</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <select
            value={sortBy}
            onChange={(e) =>
              handleFilterChange(() =>
                setSortBy(e.target.value as 'popular' | 'latest' | 'rated' | 'name')
              )
            }
            aria-label="Sort applications"
            className="w-full rounded-lg border border-[#E5E8F2] bg-white px-3 py-2 text-sm text-[#171B3B] focus:border-[#3949AB] focus:outline-none dark:border-[#2A3058] dark:bg-[#191E3A] dark:text-[#EEF0FA]"
          >
            <option value="popular">Most Popular</option>
            <option value="latest">Recently Updated</option>
            <option value="rated">Highest Rated</option>
            <option value="name">Name (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Results Grid */}
      <div className="mt-7">
        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <AppCardSkeleton key={i} />
            ))}
          </div>
        ) : pageItems.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {pageItems.map((app) => (
                <AppCard key={app.id} app={app} />
              ))}
            </div>
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          </>
        ) : (
          <EmptyState
            icon={<PackageSearch className="h-6 w-6" />}
            title="No matching applications"
            description="Try adjusting your search query, category filter, or Android version requirement."
            action={
              <Button variant="outline" size="sm" onClick={clearFilters}>
                <RotateCcw className="h-3.5 w-3.5" />
                Clear all filters
              </Button>
            }
          />
        )}
      </div>
    </div>
  );
}
