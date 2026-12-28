import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  X,
  XCircle,
} from 'lucide-react';
import { AppItem, AppStatus, ToastItem } from '../../types/store';

export function ZexLogo({
  dark = false,
  compact = false,
  size = 'md',
}: {
  dark?: boolean;
  compact?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const boxSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-9 w-9' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-[15px]' : size === 'lg' ? 'text-xl' : 'text-[17px]';

  return (
    <span className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <span
        className={`${boxSize} relative flex items-center justify-center rounded-lg ${
          dark ? 'bg-white' : 'bg-[#171B3B] dark:bg-white'
        } transition-transform duration-200`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none">
          <path
            d="M6.5 7.5H21.5L17.2 12.2H6.5V7.5Z"
            className={dark ? 'fill-[#171B3B]' : 'fill-white dark:fill-[#171B3B]'}
          />
          <path
            d="M19.8 7.5L8.2 20.5H13.4L21.5 11.4V7.5H19.8Z"
            fill="#6C7CFF"
          />
          <path
            d="M6.5 20.5H21.5V15.8H10.8L6.5 20.5Z"
            className={dark ? 'fill-[#171B3B]' : 'fill-white dark:fill-[#171B3B]'}
            fillOpacity="0.96"
          />
        </svg>
      </span>
      {!compact && (
        <span
          className={`font-[var(--font-display)] ${textSize} font-extrabold tracking-[-0.025em] ${
            dark ? 'text-white' : 'text-[#171B3B] dark:text-white'
          }`}
        >
          Zex Store
        </span>
      )}
    </span>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const variants = {
    primary: 'bg-[#171B3B] text-white hover:bg-[#3949AB] dark:bg-[#6C7CFF] dark:text-[#0D1022] dark:hover:bg-[#8290FF] focus-visible:ring-2 focus-visible:ring-[#6C7CFF]',
    secondary: 'bg-[#3949AB] text-white hover:bg-[#2F3E96] focus-visible:ring-2 focus-visible:ring-[#6C7CFF]',
    outline: 'bg-white text-[#171B3B] border border-[#E5E8F2] hover:border-[#B7BBD8] hover:bg-[#F5F6FC] dark:bg-[#171B36] dark:text-[#EEF0FA] dark:border-[#2A3058] dark:hover:bg-[#1E2346]',
    ghost: 'bg-transparent text-[#171B3B] hover:bg-[#E5E8F2]/60 dark:text-[#EEF0FA] dark:hover:bg-white/10',
    danger: 'bg-[#DC2626] text-white hover:bg-[#B91C1C]',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-6 py-2.5 text-sm gap-2',
  };

  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center rounded-xl font-medium transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Input({
  label,
  error,
  hint,
  className = '',
  id,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  hint?: string;
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-[#171B3B] dark:text-[#EEF0FA]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        {...props}
        className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#171B3B] placeholder:text-[#747B96]/70 transition-colors focus:border-[#3949AB] focus:outline-none focus:ring-2 focus:ring-[#6C7CFF]/20 dark:bg-[#191E3A] dark:text-[#EEF0FA] dark:placeholder:text-[#8E96B8] dark:focus:border-[#6C7CFF] ${
          error ? 'border-[#DC2626]' : 'border-[#E5E8F2] dark:border-[#2A3058]'
        } ${className}`}
      />
      {error ? (
        <p className="text-xs text-[#DC2626] dark:text-[#F87171] flex items-center gap-1">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p className="text-xs text-[#747B96] dark:text-[#9CA3C4]">{hint}</p>
      ) : null}
    </div>
  );
}

export function Textarea({
  label,
  error,
  hint,
  className = '',
  id,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  error?: string;
  hint?: string;
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-[#171B3B] dark:text-[#EEF0FA]">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        {...props}
        className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#171B3B] placeholder:text-[#747B96]/70 transition-colors focus:border-[#3949AB] focus:outline-none focus:ring-2 focus:ring-[#6C7CFF]/20 dark:bg-[#191E3A] dark:text-[#EEF0FA] dark:placeholder:text-[#8E96B8] dark:focus:border-[#6C7CFF] ${
          error ? 'border-[#DC2626]' : 'border-[#E5E8F2] dark:border-[#2A3058]'
        } ${className}`}
      />
      {error ? (
        <p className="text-xs text-[#DC2626] dark:text-[#F87171] flex items-center gap-1">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p className="text-xs text-[#747B96] dark:text-[#9CA3C4]">{hint}</p>
      ) : null}
    </div>
  );
}

export function Select({
  label,
  error,
  children,
  className = '',
  id,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  error?: string;
}) {
  const selectId = id || (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-sm font-medium text-[#171B3B] dark:text-[#EEF0FA]">
          {label}
        </label>
      )}
      <select
        id={selectId}
        {...props}
        className={`w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-[#171B3B] transition-colors focus:border-[#3949AB] focus:outline-none focus:ring-2 focus:ring-[#6C7CFF]/20 dark:bg-[#191E3A] dark:text-[#EEF0FA] dark:focus:border-[#6C7CFF] ${
          error ? 'border-[#DC2626]' : 'border-[#E5E8F2] dark:border-[#2A3058]'
        } ${className}`}
      >
        {children}
      </select>
      {error && <p className="text-xs text-[#DC2626] dark:text-[#F87171]">{error}</p>}
    </div>
  );
}

export function StatusBadge({ status }: { status: AppStatus | 'open' | 'resolved' | 'dismissed' | 'verified' | 'active' }) {
  const map = {
    published: { label: 'Published', cls: 'bg-[#ECFDF5] text-[#15803D] border-[#BBF7D0]', Icon: CheckCircle2 },
    verified: { label: 'Verified', cls: 'bg-[#ECFDF5] text-[#15803D] border-[#BBF7D0]', Icon: CheckCircle2 },
    active: { label: 'Active', cls: 'bg-[#ECFDF5] text-[#15803D] border-[#BBF7D0]', Icon: CheckCircle2 },
    resolved: { label: 'Resolved', cls: 'bg-[#ECFDF5] text-[#15803D] border-[#BBF7D0]', Icon: CheckCircle2 },
    pending: { label: 'Under review', cls: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]', Icon: Clock },
    open: { label: 'Open', cls: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]', Icon: AlertTriangle },
    rejected: { label: 'Rejected', cls: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]', Icon: XCircle },
    unpublished: { label: 'Unpublished', cls: 'bg-[#F5F6FC] text-[#747B96] border-[#E5E8F2]', Icon: Ban },
    suspended: { label: 'Suspended', cls: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]', Icon: Ban },
    dismissed: { label: 'Dismissed', cls: 'bg-[#F5F6FC] text-[#747B96] border-[#E5E8F2]', Icon: XCircle },
  };
  const cfg = map[status];
  const Icon = cfg.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 ${cfg.cls}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{cfg.label}</span>
    </span>
  );
}

function VectorIconSvg({ iconKey }: { iconKey: NonNullable<AppItem['iconVectorKey']> }) {
  switch (iconKey) {
    case 'codepocket':
      return (
        <div className="h-full w-full bg-[#171B3B] flex items-center justify-center">
          <svg viewBox="0 0 64 64" className="h-[68%] w-[68%]" fill="none">
            <rect x="6" y="10" width="52" height="44" rx="10" fill="#232856" stroke="#6C7CFF" strokeWidth="2.5" />
            <path d="M24 25L16 32L24 39" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M40 25L48 32L40 39" stroke="#6C7CFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M35 22L29 42" stroke="#B7BBD8" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
      );
    case 'ciphervault':
      return (
        <div className="h-full w-full bg-[#1E293B] flex items-center justify-center">
          <svg viewBox="0 0 64 64" className="h-[66%] w-[66%]" fill="none">
            <path d="M32 8L52 16V30C52 43 43.2 52.8 32 56C20.8 52.8 12 43 12 30V16L32 8Z" fill="#334155" stroke="#94A3B8" strokeWidth="2.5" />
            <circle cx="32" cy="29" r="6" fill="#38BDF8" />
            <path d="M32 35V43" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </div>
      );
    case 'velomaps':
      return (
        <div className="h-full w-full bg-[#064E3B] flex items-center justify-center">
          <svg viewBox="0 0 64 64" className="h-[72%] w-[72%]" fill="none">
            <path d="M10 46C22 46 22 18 36 18C44 18 46 28 54 28" stroke="#34D399" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="14" cy="46" r="5" fill="#FFFFFF" />
            <circle cx="50" cy="28" r="5" fill="#6EE7B7" />
            <path d="M10 54H54" stroke="#10B981" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      );
    case 'habitgrid':
      return (
        <div className="h-full w-full bg-[#312E81] flex items-center justify-center">
          <svg viewBox="0 0 64 64" className="h-[64%] w-[64%]" fill="none">
            <rect x="8" y="8" width="20" height="20" rx="5" fill="#FFFFFF" />
            <rect x="36" y="8" width="20" height="20" rx="5" fill="#818CF8" />
            <rect x="8" y="36" width="20" height="20" rx="5" fill="#6366F1" />
            <rect x="36" y="36" width="20" height="20" rx="5" fill="#C7D2FE" />
          </svg>
        </div>
      );
    case 'soundboard':
      return (
        <div className="h-full w-full bg-[#27272A] flex items-center justify-center">
          <svg viewBox="0 0 64 64" className="h-[68%] w-[68%]" fill="none">
            <path d="M32 10L52 21V43L32 54L12 43V21L32 10Z" fill="#3F3F46" stroke="#A78BFA" strokeWidth="2.5" />
            <path d="M32 10V32M32 32L52 21M32 32L12 21" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="32" cy="32" r="5" fill="#C4B5FD" />
          </svg>
        </div>
      );
    case 'orbitweather':
      return (
        <div className="h-full w-full bg-[#0C4A6E] flex items-center justify-center">
          <svg viewBox="0 0 64 64" className="h-[70%] w-[70%]" fill="none">
            <circle cx="32" cy="32" r="18" stroke="#7DD3FC" strokeWidth="2.5" strokeDasharray="4 4" />
            <path d="M18 39C24 27 32 23 46 21" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <circle cx="46" cy="21" r="4.5" fill="#FBBF24" />
            <circle cx="24" cy="32" r="3.5" fill="#38BDF8" />
          </svg>
        </div>
      );
    default:
      return (
        <div className="h-full w-full bg-[#3949AB] flex items-center justify-center">
          <svg viewBox="0 0 64 64" className="h-[64%] w-[64%]" fill="none">
            <rect x="14" y="14" width="36" height="36" rx="8" fill="#FFFFFF" fillOpacity="0.92" />
            <path d="M24 32H40M32 24V40" stroke="#3949AB" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </div>
      );
  }
}

export function AppIcon({
  app,
  size = 'md',
  className = '',
  priority = false,
}: {
  app: Pick<AppItem, 'name' | 'iconUrl' | 'iconScale' | 'iconVectorKey'>;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [app.iconUrl]);

  const sizes = {
    xs: 'h-8 w-8 rounded-lg',
    sm: 'h-10 w-10 rounded-[10px]',
    md: 'h-12 w-12 rounded-xl',
    lg: 'h-16 w-16 rounded-2xl',
    xl: 'h-24 w-24 rounded-[20px]',
  };

  return (
    <div
      className={`${sizes[size]} shrink-0 overflow-hidden border border-[#E5E8F2]/80 dark:border-[#2A3058] bg-[#171B3B] select-none ${className}`}
    >
      {app.iconUrl && !failed ? (
        <img
          src={app.iconUrl}
          alt={`${app.name} app icon`}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
          style={app.iconScale && app.iconScale !== 1 ? { transform: `scale(${app.iconScale})` } : undefined}
        />
      ) : app.iconVectorKey ? (
        <VectorIconSvg iconKey={app.iconVectorKey} />
      ) : (
        <div className="h-full w-full bg-[#3949AB] flex items-center justify-center text-white font-[var(--font-display)] font-bold text-lg">
          {app.name.slice(0, 2).toUpperCase()}
        </div>
      )}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4 bg-[#171B3B]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl border border-[#E5E8F2] bg-white shadow-2xl animate-sheet sm:animate-rise dark:border-[#2A3058] dark:bg-[#151A33]`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-[#E5E8F2] dark:bg-[#2A3058] sm:hidden" />
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E8F2] px-5 py-4 sm:px-6 dark:border-[#24294A]">
          <div>
            <h3 className="text-lg font-bold text-[#171B3B] dark:text-[#EEF0FA]">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs sm:text-sm text-[#747B96] dark:text-[#9CA3C4]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-2 text-[#747B96] hover:bg-[#F5F6FC] hover:text-[#171B3B] dark:text-[#9CA3C4] dark:hover:bg-white/10 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-5 py-5 pb-safe sm:px-6">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#B7BBD8] dark:border-[#2A3058] bg-white dark:bg-[#141830] px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5F6FC] dark:bg-[#1E2346] text-[#3949AB] dark:text-[#8A97FF]">
        {icon}
      </div>
      <h3 className="text-base font-bold text-[#171B3B] dark:text-[#EEF0FA]">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-[#747B96] dark:text-[#9CA3C4]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title,
  description,
  onRetry,
}: {
  title: string;
  description: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-[#FECACA] bg-[#FEF2F2]/60 px-6 py-12 text-center">
      <AlertTriangle className="mb-3 h-8 w-8 text-[#DC2626]" />
      <h3 className="text-base font-bold text-[#171B3B]">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-[#747B96]">{description}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-4">
          Try again
        </Button>
      )}
    </div>
  );
}

export function AppCardSkeleton() {
  return (
    <div className="rounded-xl border border-[#E5E8F2] dark:border-[#24294A] bg-white dark:bg-[#141830] p-4 animate-pulse">
      <div className="flex items-start gap-3.5">
        <div className="h-12 w-12 rounded-xl bg-[#E5E8F2] dark:bg-[#24294A]" />
        <div className="flex-1 space-y-2 pt-0.5">
          <div className="h-4 w-2/3 rounded bg-[#E5E8F2] dark:bg-[#24294A]" />
          <div className="h-3 w-1/2 rounded bg-[#F5F6FC] dark:bg-[#1E2346]" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-3 w-full rounded bg-[#F5F6FC] dark:bg-[#1E2346]" />
        <div className="h-3 w-4/5 rounded bg-[#F5F6FC] dark:bg-[#1E2346]" />
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-[#E5E8F2] dark:border-[#24294A] pt-3">
        <div className="h-3 w-24 rounded bg-[#F5F6FC] dark:bg-[#1E2346]" />
        <div className="h-7 w-20 rounded-lg bg-[#E5E8F2] dark:bg-[#24294A]" />
      </div>
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (p: number) => void;
}) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  return (
    <div className="flex items-center justify-center gap-1.5 pt-6">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, page - 1))}
        disabled={page === 1}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E8F2] dark:border-[#24294A] bg-white dark:bg-[#141830] text-[#171B3B] dark:text-[#EEF0FA] hover:bg-[#F5F6FC] dark:hover:bg-[#1E2346] disabled:opacity-40 cursor-pointer"
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onChange(p)}
          className={`h-9 min-w-9 rounded-lg px-2.5 text-sm font-medium tabular-nums transition-colors cursor-pointer ${
            p === page
              ? 'bg-[#171B3B] text-white dark:bg-[#6C7CFF] dark:text-[#0D1022]'
              : 'border border-[#E5E8F2] dark:border-[#24294A] bg-white dark:bg-[#141830] text-[#171B3B] dark:text-[#EEF0FA] hover:bg-[#F5F6FC] dark:hover:bg-[#1E2346]'
          }`}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onChange(Math.min(totalPages, page + 1))}
        disabled={page === totalPages}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E8F2] dark:border-[#24294A] bg-white dark:bg-[#141830] text-[#171B3B] dark:text-[#EEF0FA] hover:bg-[#F5F6FC] dark:hover:bg-[#1E2346] disabled:opacity-40 cursor-pointer"
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  const icons = {
    success: <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" />,
    error: <XCircle className="h-4 w-4 text-[#DC2626] shrink-0" />,
    warning: <AlertTriangle className="h-4 w-4 text-[#D97706] shrink-0" />,
    info: <Info className="h-4 w-4 text-[#3949AB] shrink-0" />,
  };
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-start gap-3 rounded-xl border border-[#E5E8F2] dark:border-[#24294A] bg-white dark:bg-[#141830] p-3.5 shadow-lg animate-rise"
        >
          <div className="mt-0.5">{icons[t.type]}</div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#171B3B] dark:text-[#EEF0FA]">{t.title}</p>
            {t.message && <p className="mt-0.5 text-xs text-[#747B96] dark:text-[#9CA3C4]">{t.message}</p>}
          </div>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
            className="rounded p-1 text-[#747B96] dark:text-[#9CA3C4] hover:bg-[#F5F6FC] dark:hover:bg-white/10 hover:text-[#171B3B] dark:hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
