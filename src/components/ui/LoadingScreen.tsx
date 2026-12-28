import React from 'react';

export function LoadingScreen({
  visible,
  error,
  onRetry,
}: {
  visible: boolean;
  error?: string | null;
  onRetry?: () => void;
}) {
  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center transition-opacity duration-300 ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      style={{
        background: 'linear-gradient(145deg, #171B3B 0%, #2B367F 52%, #3949AB 100%)',
      }}
      aria-hidden={!visible}
    >
      <div className="flex flex-col items-center gap-5 px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-2xl shadow-black/25">
          <svg viewBox="0 0 28 28" className="h-10 w-10" fill="none" aria-hidden="true">
            <path d="M6.5 7.5H21.5L17.2 12.2H6.5V7.5Z" fill="#171B3B" />
            <path d="M19.8 7.5L8.2 20.5H13.4L21.5 11.4V7.5H19.8Z" fill="#6C7CFF" />
            <path d="M6.5 20.5H21.5V15.8H10.8L6.5 20.5Z" fill="#171B3B" fillOpacity="0.96" />
          </svg>
        </div>

        <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-[-0.02em] text-white sm:text-3xl">
          Zex Store
        </h1>

        {error && onRetry ? (
          <div className="mt-1 flex flex-col items-center gap-3">
            <p className="max-w-xs text-xs text-white/85">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="rounded-full bg-white px-5 py-2 text-xs font-bold text-[#171B3B] hover:bg-[#EEF0FF] active:scale-95 transition-all cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="mt-2 h-1 w-28 overflow-hidden rounded-full bg-white/20">
            <div className="h-full w-1/2 rounded-full bg-[#B7BBD8] animate-loading-bar" />
          </div>
        )}
      </div>
    </div>
  );
}
