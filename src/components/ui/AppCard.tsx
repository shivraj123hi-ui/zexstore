import React from 'react';
import { ArrowUpRight, Download, Star } from 'lucide-react';
import { formatDownloads } from '../../data/seedData';
import { AppItem } from '../../types/store';
import { AppIcon, Button } from './Primitives';
import { useStore } from '../../context/StoreContext';

export function AppCard({
  app,
  variant = 'standard',
  rank,
  onQuickInstall,
}: {
  app: AppItem;
  variant?: 'featured' | 'standard' | 'compact' | 'row' | 'tile';
  rank?: number;
  onQuickInstall?: (app: AppItem) => void;
}) {
  const { navigate, getAppRating, recordDownload } = useStore();
  const rating = getAppRating(app.id);

  const handleInstall = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onQuickInstall) {
      onQuickInstall(app);
    } else {
      recordDownload(app.id);
    }
  };

  if (variant === 'row') {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => navigate({ page: 'app', appId: app.id })}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') navigate({ page: 'app', appId: app.id });
        }}
        className="group flex w-full items-center gap-3 rounded-2xl px-2.5 py-2.5 text-left transition-colors hover:bg-white active:bg-white/80 cursor-pointer"
      >
        {rank !== undefined && (
          <span className="w-5 shrink-0 text-center font-[var(--font-mono)] text-xs font-semibold text-[#747B96] tabular-nums">
            {rank}
          </span>
        )}
        <AppIcon app={app} size="md" className="rounded-[14px]" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-[var(--font-display)] text-sm font-bold text-[#171B3B] group-hover:text-[#3949AB] transition-colors">
            {app.name}
          </p>
          <p className="truncate text-xs text-[#747B96]">
            {app.category} <span aria-hidden="true">·</span> {app.apkSizeMB} MB
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#747B96] tabular-nums">
            {rating.count > 0 ? (
              <span className="inline-flex items-center gap-0.5 text-[#171B3B] font-medium">
                <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                {rating.avg}
              </span>
            ) : (
              <span>New</span>
            )}
            <span aria-hidden="true">·</span>
            <span>{formatDownloads(app.downloads)}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={handleInstall}
          className="rounded-full bg-[#EEF0FF] px-4 py-1.5 text-xs font-bold text-[#3949AB] transition-all hover:bg-[#3949AB] hover:text-white active:scale-95 shrink-0 cursor-pointer"
        >
          Get
        </button>
      </div>
    );
  }

  if (variant === 'tile') {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => navigate({ page: 'app', appId: app.id })}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') navigate({ page: 'app', appId: app.id });
        }}
        className="group flex w-[132px] sm:w-[144px] shrink-0 flex-col rounded-2xl border border-[#E5E8F2] bg-white p-3 text-left transition-all duration-150 hover:border-[#B7BBD8] active:scale-[0.98] cursor-pointer"
      >
        <div className="flex items-start justify-between">
          <AppIcon app={app} size="lg" className="rounded-[16px]" />
          <button
            type="button"
            onClick={handleInstall}
            aria-label={`Get ${app.name}`}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F5F6FC] text-[#3949AB] hover:bg-[#3949AB] hover:text-white transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
        </div>
        <p className="mt-3 truncate font-[var(--font-display)] text-sm font-bold text-[#171B3B] group-hover:text-[#3949AB]">
          {app.name}
        </p>
        <p className="truncate text-[11px] text-[#747B96]">{app.category}</p>
        <p className="mt-1 flex items-center gap-1 text-[11px] text-[#747B96] tabular-nums">
          {rating.count > 0 ? (
            <>
              <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
              <span className="font-medium text-[#171B3B]">{rating.avg}</span>
            </>
          ) : (
            <span>v{app.versionName}</span>
          )}
          <span aria-hidden="true">·</span>
          <span>{app.apkSizeMB} MB</span>
        </p>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={() => navigate({ page: 'app', appId: app.id })}
        className="group flex w-full items-center gap-3.5 rounded-2xl border border-[#E5E8F2] bg-white p-3.5 text-left transition-all duration-150 hover:border-[#B7BBD8] active:scale-[0.98] cursor-pointer"
      >
        <AppIcon app={app} size="md" className="rounded-[14px]" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-[var(--font-display)] text-sm font-bold text-[#171B3B] group-hover:text-[#3949AB] transition-colors">
            {app.name}
          </p>
          <p className="truncate text-xs text-[#747B96]">
            {app.category} <span aria-hidden="true">·</span>{' '}
            <span className="font-[var(--font-mono)] tabular-nums">v{app.versionName}</span>
          </p>
          <p className="mt-1 flex items-center gap-2 text-xs text-[#747B96] tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Download className="h-3 w-3" />
              {formatDownloads(app.downloads)}
            </span>
            {rating.count > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-0.5 text-[#171B3B]">
                  <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                  {rating.avg}
                </span>
              </>
            )}
          </p>
        </div>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#B7BBD8] group-hover:text-[#3949AB] transition-colors" />
      </button>
    );
  }

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-[#E5E8F2] bg-white p-4 transition-all duration-150 hover:border-[#B7BBD8]">
      <div className="flex items-start gap-3.5">
        <AppIcon app={app} size={variant === 'featured' ? 'lg' : 'md'} className="rounded-[14px]" />
        <div className="min-w-0 flex-1 pt-0.5">
          <h3 className="truncate font-[var(--font-display)] text-base font-bold text-[#171B3B] group-hover:text-[#3949AB] transition-colors">
            <button
              type="button"
              onClick={() => navigate({ page: 'app', appId: app.id })}
              className="text-left cursor-pointer hover:underline underline-offset-2"
            >
              {app.name}
            </button>
          </h3>
          <p className="mt-0.5 truncate text-xs text-[#747B96]">{app.developerName}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#747B96]">
            <span>{app.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-[var(--font-mono)] tabular-nums">{app.apkSizeMB} MB</span>
            {rating.count > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-0.5 text-[#171B3B] font-medium tabular-nums">
                  <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                  {rating.avg}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <p className="mt-3 flex-1 text-xs leading-relaxed text-[#747B96] line-clamp-2">
        {app.shortDescription}
      </p>

      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#E5E8F2] pt-3">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#747B96] tabular-nums">
          <Download className="h-3.5 w-3.5 text-[#3949AB]" />
          {formatDownloads(app.downloads)}
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate({ page: 'app', appId: app.id })}
          >
            Details
          </Button>
          <button
            type="button"
            onClick={handleInstall}
            className="rounded-full bg-[#171B3B] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#3949AB] active:scale-95 transition-all cursor-pointer"
          >
            Get
          </button>
        </div>
      </div>
    </article>
  );
}
