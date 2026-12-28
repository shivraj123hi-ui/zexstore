import React from 'react';
import {
  ArrowRight,
  Download,
  FolderDown,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Button } from '../components/ui/Primitives';

const STEPS = [
  {
    num: '01',
    title: 'Download App',
    description:
      'Open any app page on Zex Store and tap Download APK to get the latest package.',
    Icon: Download,
  },
  {
    num: '02',
    title: 'Install File',
    description:
      'Open the downloaded APK from your notification panel or File Manager and tap Install.',
    Icon: FolderDown,
  },
  {
    num: '03',
    title: 'Start Using',
    description:
      'Launch the app from your home screen and enjoy all its features.',
    Icon: Smartphone,
  },
];

export function HowToInstallPage() {
  const { navigate } = useStore();

  return (
    <div className="mx-auto max-w-5xl px-3.5 py-6 sm:px-6 sm:py-10 space-y-8">
      {/* Header */}
      <header className="space-y-2">
        <h1 className="font-[var(--font-display)] text-2xl sm:text-4xl font-extrabold tracking-tight text-[#171B3B] dark:text-[#EEF0FA]">
          How to Install
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-[#747B96] dark:text-[#9CA3C4]">
          Follow these 3 simple steps to get any app from Zex Store running on your Android device.
        </p>
      </header>

      {/* 3 Step Cards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5" aria-label="Installation steps">
        {STEPS.map(({ num, title, description, Icon }) => (
          <article
            key={num}
            className="relative overflow-hidden rounded-2xl border border-[#E5E8F2] bg-white p-6 transition-colors hover:border-[#B7BBD8] dark:border-[#24294A] dark:bg-[#141830] dark:hover:border-[#3A4376]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute -right-2 -top-3 font-[var(--font-display)] text-7xl font-extrabold leading-none tracking-tighter text-[#EEF0FF] dark:text-white/[0.04]"
            >
              {num}
            </span>

            <div className="relative flex flex-col h-full">
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#3949AB] dark:bg-[#6C7CFF]/20 dark:text-[#98A4FF]">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="font-[var(--font-mono)] text-xs font-semibold text-[#3949AB] dark:text-[#98A4FF] tabular-nums">
                  {num}
                </span>
              </div>

              <h2 className="mt-5 font-[var(--font-display)] text-lg font-bold text-[#171B3B] dark:text-[#EEF0FA]">
                {title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#747B96] dark:text-[#9CA3C4]">
                {description}
              </p>
            </div>
          </article>
        ))}
      </section>

      {/* Troubleshooting / Security Notice Card */}
      <section
        aria-label="Installation troubleshooting"
        className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-5 sm:p-6 dark:border-[#854D0E]/60 dark:bg-[#422006]/35"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309] dark:bg-[#78350F]/60 dark:text-[#FCD34D]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div className="min-w-0 space-y-1.5">
            <h2 className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#92400E] dark:text-[#FDE68A]">
              Install blocked?
            </h2>
            <p className="text-sm leading-relaxed text-[#92400E]/90 dark:text-[#FEF3C7]/85">
              If Android shows a security prompt, tap Settings and enable &lsquo;Allow from this source&rsquo; for your browser or File Manager, then open the APK again.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <div className="pt-1 flex justify-start">
        <Button size="lg" onClick={() => navigate({ page: 'explore' })}>
          Browse Apps
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
