import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Camera,
  Code2,
  Gamepad2,
  Headphones,
  Shield,
  Sun,
  Wallet,
  Wrench,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CategoryItem } from '../types/store';
import { AppIcon } from '../components/ui/Primitives';

const ICONS: Record<CategoryItem['iconKey'], React.ComponentType<{ className?: string }>> = {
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

export function CategoriesPage() {
  const { categories, apps, navigate } = useStore();
  const visible = categories.filter((c) => c.visible);
  const published = apps.filter((a) => a.status === 'published');

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#E5E8F2] pb-6 dark:border-[#24294A]">
        <h1 className="font-[var(--font-display)] text-2xl sm:text-3xl font-extrabold tracking-tight text-[#171B3B] dark:text-[#EEF0FA]">
          Application Categories
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#747B96] dark:text-[#9CA3C4]">
          Discover verified Android applications organized across ten core software categories.
        </p>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((cat) => {
          const Icon = ICONS[cat.iconKey] || Wrench;
          const catApps = published.filter((a) => a.category === cat.name);
          return (
            <div
              key={cat.id}
              className="flex flex-col rounded-2xl border border-[#E5E8F2] bg-white p-5 transition-colors hover:border-[#B7BBD8] dark:border-[#24294A] dark:bg-[#141830] dark:hover:border-[#3A4376]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F6FC] text-[#3949AB] dark:bg-[#1A2040] dark:text-[#98A4FF]">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-medium text-[#747B96] dark:text-[#9CA3C4] tabular-nums">
                  {catApps.length} {catApps.length === 1 ? 'app' : 'apps'}
                </span>
              </div>
              <h2 className="mt-4 font-[var(--font-display)] text-lg font-bold text-[#171B3B] dark:text-[#EEF0FA]">
                {cat.name}
              </h2>
              <p className="mt-1 flex-1 text-sm text-[#747B96] dark:text-[#9CA3C4]">{cat.description}</p>

              {catApps.length > 0 ? (
                <div className="mt-4 flex items-center gap-2 border-t border-[#E5E8F2] pt-4 dark:border-[#24294A]">
                  <div className="flex -space-x-2">
                    {catApps.slice(0, 3).map((a) => (
                      <AppIcon key={a.id} app={a} size="xs" className="ring-2 ring-white dark:ring-[#141830]" />
                    ))}
                  </div>
                  <span className="truncate text-xs text-[#747B96] dark:text-[#9CA3C4] flex-1">
                    {catApps.map((a) => a.name).slice(0, 2).join(', ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'explore', category: cat.name })}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#3949AB] hover:text-[#171B3B] dark:text-[#98A4FF] dark:hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    Explore
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="mt-4 border-t border-[#E5E8F2] pt-4 dark:border-[#24294A]">
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'dashboard', tab: 'upload' })}
                    className="text-xs font-medium text-[#3949AB] hover:underline dark:text-[#98A4FF] cursor-pointer"
                  >
                    Be the first to publish in {cat.name}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
