import React, { useEffect, useState } from 'react';
import { safeExternalUrl } from '../../lib/firebase';
import { AppItem, AppScreenshotSpec } from '../../types/store';

export function ScreenshotPreview({
  spec,
  app,
  className = '',
}: {
  spec: AppScreenshotSpec;
  app: Pick<AppItem, 'name' | 'versionName' | 'category'>;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeImageUrl = safeExternalUrl(spec.imageUrl);

  useEffect(() => {
    setImgFailed(false);
  }, [spec.imageUrl]);

  const palettes = {
    light: { bg: 'bg-[#F8FAFC]', surface: 'bg-white', text: 'text-[#171B3B]', muted: 'text-[#747B96]', accent: 'bg-[#3949AB]', border: 'border-[#E5E8F2]' },
    dark: { bg: 'bg-[#11131A]', surface: 'bg-[#1C1F2A]', text: 'text-white', muted: 'text-[#94A3B8]', accent: 'bg-[#6C7CFF]', border: 'border-white/10' },
    indigo: { bg: 'bg-[#171B3B]', surface: 'bg-[#222752]', text: 'text-white', muted: 'text-[#B7BBD8]', accent: 'bg-[#6C7CFF]', border: 'border-white/10' },
    emerald: { bg: 'bg-[#0F2A2E]', surface: 'bg-[#173B40]', text: 'text-white', muted: 'text-[#99D5C9]', accent: 'bg-[#34D399]', border: 'border-white/10' },
    amber: { bg: 'bg-[#1C1917]', surface: 'bg-[#292524]', text: 'text-white', muted: 'text-[#D6D3D1]', accent: 'bg-[#F59E0B]', border: 'border-white/10' },
    slate: { bg: 'bg-[#1E293B]', surface: 'bg-[#283548]', text: 'text-white', muted: 'text-[#CBD5E1]', accent: 'bg-[#6C7CFF]', border: 'border-white/10' },
  };
  const p = palettes[spec.theme] || palettes.light;

  if (safeImageUrl && !imgFailed) {
    return (
      <div
        className={`relative aspect-[10/16] w-full overflow-hidden rounded-xl border ${p.border} ${p.bg} select-none ${className}`}
      >
        <img
          src={safeImageUrl}
          alt={`${app.name} — ${spec.title}`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex aspect-[10/16] w-full flex-col overflow-hidden rounded-xl border ${p.border} ${p.bg} p-3.5 select-none ${className}`}
    >
      {/* Simulated phone status bar */}
      <div className={`flex items-center justify-between text-[10px] font-[var(--font-mono)] ${p.muted} mb-3`}>
        <span>9:41</span>
        <div className="h-1 w-8 rounded-full bg-current opacity-30" />
        <span>100%</span>
      </div>

      {/* App header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className={`text-[11px] font-semibold ${p.text}`}>{app.name}</p>
          <p className={`text-[9px] ${p.muted}`}>{spec.title}</p>
        </div>
        <div className={`h-5 w-5 rounded-md ${p.accent} opacity-90`} />
      </div>

      {/* Layout mockup */}
      <div className="flex-1 flex flex-col gap-2">
        {spec.layout === 'camera' && (
          <>
            <div className="relative flex-1 rounded-lg border border-white/15 bg-black/50 overflow-hidden flex items-center justify-center">
              <div className="h-20 w-20 rounded-full border border-white/30 flex items-center justify-center">
                <div className="h-12 w-12 rounded-full border border-[#6C7CFF]/70" />
              </div>
              <div className="absolute top-2 left-2 right-2 flex justify-between text-[8px] font-[var(--font-mono)] text-white/70">
                <span>DNG 12-bit</span>
                <span>f/1.8</span>
              </div>
              <div className="absolute bottom-2 left-2 right-2 grid grid-cols-3 gap-1 text-[8px] font-[var(--font-mono)] text-white/80">
                <span className="rounded bg-white/10 px-1 py-0.5 text-center">ISO 200</span>
                <span className="rounded bg-white/10 px-1 py-0.5 text-center">1/250s</span>
                <span className="rounded bg-white/10 px-1 py-0.5 text-center">5200K</span>
              </div>
            </div>
            <div className="flex items-center justify-around py-2">
              <div className="h-5 w-5 rounded-md bg-white/15" />
              <div className="h-9 w-9 rounded-full border-2 border-white flex items-center justify-center">
                <div className="h-6 w-6 rounded-full bg-white" />
              </div>
              <div className="h-5 w-5 rounded-full bg-white/15" />
            </div>
          </>
        )}

        {spec.layout === 'audio' && (
          <>
            <div className={`rounded-lg border ${p.border} ${p.surface} p-3 flex flex-col items-center gap-2`}>
              <div className="h-16 w-16 rounded-lg bg-gradient-to-br from-[#3949AB] to-[#171B3B] border border-white/10" />
              <div className={`h-2 w-24 rounded-full bg-current opacity-80 ${p.text}`} />
              <div className={`h-1.5 w-16 rounded-full bg-current opacity-30 ${p.muted}`} />
            </div>
            <div className="flex items-end justify-center gap-1 h-12 px-2">
              {[35, 65, 90, 50, 75, 40, 85, 60, 45, 70, 95, 55, 40, 68].map((h, i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-full ${i < 7 ? p.accent : 'bg-white/20'}`}
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
            <div className={`rounded-lg border ${p.border} ${p.surface} p-2.5 space-y-1.5`}>
              <div className={`h-1.5 w-full rounded ${p.muted} bg-current opacity-20`} />
              <div className={`h-1.5 w-4/5 rounded ${p.muted} bg-current opacity-20`} />
            </div>
          </>
        )}

        {spec.layout === 'code' && (
          <div className={`flex-1 rounded-lg border ${p.border} ${p.surface} p-2.5 font-[var(--font-mono)] text-[8px] space-y-1.5`}>
            <div className="flex gap-1.5"><span className="text-[#747B96]">01</span><span className="text-[#6C7CFF]">const</span><span className="text-white">client = init()</span></div>
            <div className="flex gap-1.5"><span className="text-[#747B96]">02</span><span className="text-[#34D399]">await</span><span className="text-white">client.sync()</span></div>
            <div className="flex gap-1.5"><span className="text-[#747B96]">03</span><span className="text-[#94A3B8]">// Local diff ready</span></div>
            <div className="flex gap-1.5"><span className="text-[#747B96]">04</span><span className="text-[#F59E0B]">export</span><span className="text-white">default App</span></div>
            <div className="mt-4 pt-2 border-t border-white/10 space-y-1">
              <div className="h-1.5 w-2/3 rounded bg-[#34D399]/35" />
              <div className="h-1.5 w-1/2 rounded bg-[#6C7CFF]/35" />
              <div className="h-1.5 w-4/5 rounded bg-white/15" />
            </div>
          </div>
        )}

        {spec.layout === 'map' && (
          <div className={`relative flex-1 rounded-lg border ${p.border} ${p.surface} overflow-hidden p-3`}>
            <svg viewBox="0 0 120 140" className="absolute inset-0 h-full w-full opacity-35" fill="none">
              <path d="M-10 30 Q30 15 70 40 T130 20" stroke="#34D399" strokeWidth="1" />
              <path d="M-10 60 Q40 45 80 70 T130 55" stroke="#34D399" strokeWidth="1" />
              <path d="M-10 95 Q35 80 75 105 T130 90" stroke="#34D399" strokeWidth="1" />
            </svg>
            <svg viewBox="0 0 120 140" className="relative h-full w-full" fill="none">
              <path d="M20 115 C35 90 40 65 65 55 C85 45 92 25 100 18" stroke="#34D399" strokeWidth="3" strokeLinecap="round" />
              <circle cx="20" cy="115" r="4" fill="#FFFFFF" />
              <circle cx="100" cy="18" r="4.5" fill="#FBBF24" />
            </svg>
            <div className="absolute bottom-2 left-2 right-2 rounded-md bg-black/50 px-2 py-1.5 text-[8px] font-[var(--font-mono)] text-white flex justify-between">
              <span>14.2 km</span>
              <span>+340m</span>
            </div>
          </div>
        )}

        {spec.layout === 'ledger' && (
          <>
            <div className={`rounded-lg border ${p.border} ${p.surface} p-2.5`}>
              <div className={`text-[8px] ${p.muted}`}>Balance overview</div>
              <div className={`text-sm font-bold tabular-nums ${p.text}`}>+18.4%</div>
              <div className="mt-2 flex items-end gap-1 h-10">
                {[40, 58, 48, 72, 65, 88, 76].map((h, i) => (
                  <div key={i} className={`flex-1 rounded-sm ${p.accent}`} style={{ height: `${h}%`, opacity: 0.45 + i * 0.08 }} />
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              {[72, 54, 86, 44].map((w, i) => (
                <div key={i} className={`rounded-md border ${p.border} ${p.surface} px-2.5 py-2 flex items-center justify-between`}>
                  <div className="h-1.5 rounded bg-current opacity-30" style={{ width: `${w}%` }} />
                  <div className={`h-1.5 w-6 rounded ${p.accent} opacity-80`} />
                </div>
              ))}
            </div>
          </>
        )}

        {(spec.layout === 'dashboard' || spec.layout === 'list') && (
          <>
            {spec.layout === 'dashboard' && (
              <div className="grid grid-cols-2 gap-1.5">
                <div className={`rounded-lg border ${p.border} ${p.surface} p-2`}>
                  <div className={`h-1.5 w-8 rounded ${p.muted} bg-current opacity-25`} />
                  <div className={`mt-2 h-3 w-12 rounded ${p.accent}`} />
                </div>
                <div className={`rounded-lg border ${p.border} ${p.surface} p-2`}>
                  <div className={`h-1.5 w-8 rounded ${p.muted} bg-current opacity-25`} />
                  <div className={`mt-2 h-3 w-10 rounded ${p.text} bg-current opacity-70`} />
                </div>
              </div>
            )}
            <div className="space-y-1.5 flex-1">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className={`rounded-lg border ${p.border} ${p.surface} p-2.5 flex items-center gap-2`}>
                  <div className={`h-6 w-6 rounded-md ${p.accent} opacity-80 shrink-0`} />
                  <div className="flex-1 space-y-1">
                    <div className={`h-1.5 rounded ${p.text} bg-current opacity-60`} style={{ width: `${55 + n * 8}%` }} />
                    <div className={`h-1 rounded ${p.muted} bg-current opacity-25 w-2/3`} />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Bottom bar indicator */}
      <div className="mt-3 flex justify-center">
        <div className={`h-1 w-14 rounded-full ${p.text} bg-current opacity-25`} />
      </div>
    </div>
  );
}
