import React from 'react';
import { ArrowRight, BarChart3, CheckCircle2, FileCode2, ShieldCheck, Upload } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Button } from '../components/ui/Primitives';

export function DevelopersPage() {
  const { navigate, currentUser } = useStore();

  const steps = [
    { num: '01', title: 'Upload APK', desc: 'Drop your signed universal or ABI-split Android APK file up to 150 MB with automatic checksum verification.' },
    { num: '02', title: 'App Information', desc: 'Provide title, screenshots, version notes, package identifier, minimum Android version, and declared permissions.' },
    { num: '03', title: 'Review & Rights', desc: 'Preview the exact public listing and confirm ownership and distribution rights before submission.' },
    { num: '04', title: 'Moderation & Release', desc: 'Our review queue verifies metadata and approves your build directly onto the live Zex Store catalog.' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-[#E5E8F2] bg-white dark:border-[#24294A] dark:bg-[#12162B]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold text-[#3949AB] dark:text-[#98A4FF]">Zex Store Developer Center</p>
            <h1 className="mt-3 font-[var(--font-display)] text-4xl font-extrabold tracking-tight text-[#171B3B] dark:text-[#EEF0FA] sm:text-5xl">
              Publish Android Apps Directly. Always Free to Start.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#747B96] dark:text-[#9CA3C4] sm:text-lg">
              Distribute independent Android APK builds without registration fees, mandatory subscriptions, or revenue lock-in. Manage releases, inspect downloads, and respond to real user reviews from one focused console.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={() => navigate({ page: 'dashboard', tab: 'upload' })}>
                <Upload className="h-4 w-4" />
                Start Publishing – Free
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() =>
                  currentUser
                    ? navigate({ page: 'dashboard', tab: 'overview' })
                    : navigate({ page: 'auth', mode: 'login' })
                }
              >
                Open Developer Console
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Workflow */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-[var(--font-display)] text-2xl font-bold tracking-tight text-[#171B3B] dark:text-[#EEF0FA] sm:text-3xl">
            Four steps from APK to public listing
          </h2>
          <p className="mt-2 text-sm text-[#747B96] dark:text-[#9CA3C4]">
            A transparent publishing workflow built for solo indie builders and small software teams.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <div key={s.num} className="rounded-xl border border-[#E5E8F2] bg-white p-5 dark:border-[#24294A] dark:bg-[#141830]">
              <span className="font-[var(--font-mono)] text-xs font-semibold text-[#3949AB] dark:text-[#98A4FF]">{s.num}</span>
              <h3 className="mt-2 font-[var(--font-display)] text-base font-bold text-[#171B3B] dark:text-[#EEF0FA]">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#747B96] dark:text-[#9CA3C4]">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Platform Guarantees */}
      <section className="border-y border-[#E5E8F2] bg-white dark:border-[#24294A] dark:bg-[#12162B]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="flex flex-col gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F5F6FC] text-[#3949AB] dark:bg-[#1A2040] dark:text-[#98A4FF]">
                <FileCode2 className="h-5 w-5" />
              </div>
              <h3 className="font-[var(--font-display)] text-lg font-bold text-[#171B3B] dark:text-[#EEF0FA]">
                Direct APK Distribution
              </h3>
              <p className="text-sm leading-relaxed text-[#747B96] dark:text-[#9CA3C4]">
                Every app listing surfaces package ID, version code, file size, minimum Android target, and SHA-256 verification digest clearly before download.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F5F6FC] text-[#3949AB] dark:bg-[#1A2040] dark:text-[#98A4FF]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="font-[var(--font-display)] text-lg font-bold text-[#171B3B] dark:text-[#EEF0FA]">
                Clear Moderation Feedback
              </h3>
              <p className="text-sm leading-relaxed text-[#747B96] dark:text-[#9CA3C4]">
                Applications enter a structured review queue. If an update needs changes, moderators share explicit written reasons directly in your dashboard.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F5F6FC] text-[#3949AB] dark:bg-[#1A2040] dark:text-[#98A4FF]">
                <BarChart3 className="h-5 w-5" />
              </div>
              <h3 className="font-[var(--font-display)] text-lg font-bold text-[#171B3B] dark:text-[#EEF0FA]">
                Free First Business Model
              </h3>
              <p className="text-sm leading-relaxed text-[#747B96] dark:text-[#9CA3C4]">
                Account registration, APK hosting, publishing, and user downloads remain free at launch. Future optional promotion tools will stay strictly opt-in.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Technical Specifications */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-[#E5E8F2] bg-white p-6 sm:p-8 dark:border-[#24294A] dark:bg-[#141830]">
          <h2 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B] dark:text-[#EEF0FA]">
            Submission requirements
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              'Signed Android APK format (.apk)',
              'Maximum binary file size: 150 MB per release',
              'Valid reverse-domain package name (e.g. com.studio.app)',
              'Minimum Android version target declared (Android 9+)',
              'Accurate permission disclosures matching manifest',
              'Confirmed original ownership or redistribution rights',
            ].map((req) => (
              <div key={req} className="flex items-start gap-2.5 text-sm text-[#171B3B] dark:text-[#EEF0FA]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A] dark:text-[#4ADE80]" />
                <span>{req}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
