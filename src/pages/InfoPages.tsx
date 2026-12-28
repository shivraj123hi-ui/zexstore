import React, { useState } from 'react';
import { CheckCircle2, Mail, MessageSquare, Shield } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Button, Input, Textarea } from '../components/ui/Primitives';

export function InfoPage({ section }: { section: 'about' | 'help' | 'contact' | 'terms' | 'privacy' }) {
  const { navigate, notify } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleContact = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    notify('success', 'Message received', 'Our team will follow up via email.');
  };

  const tabs: { id: typeof section; label: string }[] = [
    { id: 'about', label: 'About Zex Store' },
    { id: 'help', label: 'Help Center' },
    { id: 'contact', label: 'Contact' },
    { id: 'terms', label: 'Terms of Service' },
    { id: 'privacy', label: 'Privacy Policy' },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap gap-1.5 border-b border-[#E5E8F2] pb-4 mb-8 dark:border-[#24294A]">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => navigate({ page: 'info', section: t.id })}
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
              section === t.id
                ? 'bg-[#171B3B] text-white dark:bg-[#6C7CFF] dark:text-[#0D1022]'
                : 'text-[#747B96] hover:bg-white hover:text-[#171B3B] dark:text-[#9CA3C4] dark:hover:bg-white/10 dark:hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <article className="rounded-xl border border-[#E5E8F2] bg-white p-6 sm:p-10 dark:border-[#24294A] dark:bg-[#141830]">
        {section === 'about' && (
          <div className="space-y-4">
            <h1 className="font-[var(--font-display)] text-3xl font-extrabold text-[#171B3B] dark:text-[#EEF0FA]">
              About Zex Store
            </h1>
            <p className="text-sm leading-relaxed text-[#747B96] dark:text-[#9CA3C4]">
              Zex Store is an independent Android application marketplace engineered to give software creators a calm, reliable home for publishing APK builds directly to users without gatekeeping or platform bloat.
            </p>
            <p className="text-sm leading-relaxed text-[#747B96] dark:text-[#9CA3C4]">
              We operate on a Free First, Monetize Later model. Developer accounts, app hosting, publishing, and public APK downloads remain completely free. Any future optional promotion offerings will never restrict core publishing.
            </p>
          </div>
        )}

        {section === 'help' && (
          <div className="space-y-6">
            <h1 className="font-[var(--font-display)] text-3xl font-extrabold text-[#171B3B] dark:text-[#EEF0FA]">
              Help Center
            </h1>
            {[
              {
                q: 'How do I install an APK downloaded from Zex Store?',
                a: 'Download the APK file on your Android device, tap the finished file, and confirm permission to install apps from your browser when prompted by Android.',
              },
              {
                q: 'Does publishing an app cost anything?',
                a: 'No. Registration, uploading APKs, managing updates, and distributing apps are completely free under our Free First model.',
              },
              {
                q: 'What file formats and limits apply?',
                a: 'Zex Store accepts signed Android .apk packages up to 150 MB per release. Include accurate permissions, a reverse-domain package name, and release notes.',
              },
              {
                q: 'How can I verify APK safety?',
                a: 'Every download screen presents the SHA-256 checksum, package name, version code, file size, and declared Android permissions prior to download.',
              },
            ].map((item) => (
              <div key={item.q} className="border-t border-[#E5E8F2] pt-4 first:border-t-0 first:pt-0 dark:border-[#24294A]">
                <h2 className="text-base font-bold text-[#171B3B] dark:text-[#EEF0FA]">{item.q}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#747B96] dark:text-[#9CA3C4]">{item.a}</p>
              </div>
            ))}
          </div>
        )}

        {section === 'contact' && (
          <div>
            <h1 className="font-[var(--font-display)] text-3xl font-extrabold text-[#171B3B] dark:text-[#EEF0FA]">
              Contact Zex Store
            </h1>
            <p className="mt-2 text-sm text-[#747B96] dark:text-[#9CA3C4]">
              Reach out for developer verification assistance, takedown notices, or marketplace inquiries.
            </p>

            {sent ? (
              <div className="mt-8 rounded-xl border border-[#BBF7D0] bg-[#ECFDF5] p-6 text-center dark:border-[#166534] dark:bg-[#052E16]/50">
                <CheckCircle2 className="mx-auto h-8 w-8 text-[#16A34A] dark:text-[#4ADE80]" />
                <h2 className="mt-3 text-base font-bold text-[#171B3B] dark:text-[#EEF0FA]">Message submitted</h2>
                <p className="mt-1 text-sm text-[#747B96] dark:text-[#9CA3C4]">
                  Thank you for contacting us. We received your inquiry from {email}.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => {
                    setSent(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                  }}
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleContact} className="mt-6 max-w-xl space-y-4">
                <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
                <Input label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                <Textarea label="Message" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} required />
                <Button type="submit">
                  <MessageSquare className="h-4 w-4" />
                  Send Message
                </Button>
              </form>
            )}

            <div className="mt-8 flex flex-wrap gap-6 border-t border-[#E5E8F2] pt-6 text-xs text-[#747B96] dark:border-[#24294A] dark:text-[#9CA3C4]">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-[#3949AB] dark:text-[#98A4FF]" /> support@zexstore.app
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-[#3949AB] dark:text-[#98A4FF]" /> security@zexstore.app
              </span>
            </div>
          </div>
        )}

        {section === 'terms' && (
          <div className="space-y-4">
            <h1 className="font-[var(--font-display)] text-3xl font-extrabold text-[#171B3B] dark:text-[#EEF0FA]">
              Terms of Service
            </h1>
            <p className="text-xs text-[#747B96] dark:text-[#9CA3C4]">Effective December 2026</p>
            <p className="text-sm leading-relaxed text-[#747B96] dark:text-[#9CA3C4]">
              Developers publishing on Zex Store confirm they own or hold valid distribution rights for every uploaded APK, icon, screenshot, and trademark. Malware, deceptive permissions, pirated software, and unauthorized repackaging are strictly prohibited and subject to immediate suspension.
            </p>
            <p className="text-sm leading-relaxed text-[#747B96] dark:text-[#9CA3C4]">
              Core developer onboarding and public downloads remain free. Optional future commercial tools, if introduced, will be governed by separate opt-in agreements.
            </p>
          </div>
        )}

        {section === 'privacy' && (
          <div className="space-y-4">
            <h1 className="font-[var(--font-display)] text-3xl font-extrabold text-[#171B3B] dark:text-[#EEF0FA]">
              Privacy Policy
            </h1>
            <p className="text-xs text-[#747B96] dark:text-[#9CA3C4]">Effective December 2026</p>
            <p className="text-sm leading-relaxed text-[#747B96] dark:text-[#9CA3C4]">
              Zex Store collects only the account and submission details required to operate developer publishing, moderation reviews, and optional user feedback. We do not sell personal email addresses to third-party brokers.
            </p>
            <p className="text-sm leading-relaxed text-[#747B96] dark:text-[#9CA3C4]">
              Public catalog listings, developer accounts, and download counters are stored securely in Cloud Firestore with role-based access rules separating public listings from private account records.
            </p>
          </div>
        )}
      </article>
    </div>
  );
}
