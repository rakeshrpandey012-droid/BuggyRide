import React, { useEffect, useRef, useState } from 'react';
import { Layers, MapPin, ShieldCheck, QrCode } from 'lucide-react';
import { ThreeDBuggyStage } from './ThreeDBuggyStage';

interface GalleryItem {
  id: string;
  src: string;
  fallback: string;
  alt: string;
  caption: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gate',
    src: '/photos/serene-landscape-featuring-open-gates-sunset-with-mountains-river_1294240-32057.webp',
    fallback: '/photos/stylized-gate-opens-serene-landscape-sunset_1294240-57777.webp',
    alt: 'Student verifying campus gate pass and live ride route',
    caption: 'Gate 1 & Stop ETA',
  },
  {
    id: 'carpool',
    src: '/photos/friends-traveling-cabriolet-sea-background-with-men-women_1284-9146.webp',
    fallback: '/photos/ride-sharing-car-hailing-mobile-app-concept-orange-vehicle-city-background-smartphone-navigation-448162230.webp',
    alt: 'Shared campus carpool and mobile booking showcase',
    caption: 'Shared Ride & OTP',
  },
];

export const Exploded3DShowcase: React.FC = () => {
  const [isExploded, setIsExploded] = useState(false);
  const [scrollSpread, setScrollSpread] = useState(0);
  const [imgSrcs, setImgSrcs] = useState<string[]>(() =>
    GALLERY_ITEMS.map((item) => item.src)
  );
  const stackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = stackRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsExploded(true);
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frameId = 0;

    const updateScrollSpread = () => {
      frameId = 0;
      const el = stackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const raw = 1 - Math.abs(rect.top + rect.height * 0.5 - vh * 0.5) / (vh * 0.75);
      const clamped = Math.max(0, Math.min(1, raw));
      setScrollSpread((prev) => (Math.abs(prev - clamped) < 0.02 ? prev : clamped));
    };

    const onScrollOrResize = () => {
      if (!frameId) {
        frameId = window.requestAnimationFrame(updateScrollSpread);
      }
    };

    updateScrollSpread();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  const layers = [
    {
      id: '01',
      title: '01 Live Haldwani Map',
      desc: 'Keyless OSM corridors connecting Amrapali Gate 1, Lamachaur, Kusumkhera & Kathgodam.',
      icon: MapPin,
      accent: 'emerald' as const,
      zBase: 14,
      zExploded: 24,
      yExploded: 8,
    },
    {
      id: '02',
      title: '02 Verified Seat Booking & Secure UPI/Razorpay',
      desc: 'Verified student drivers, mandatory pillion helmet checks & instant Razorpay/UPI settlements.',
      icon: ShieldCheck,
      accent: 'amber' as const,
      zBase: 28,
      zExploded: 60,
      yExploded: 0,
    },
    {
      id: '03',
      title: '03 15-Min Geo-Fenced QR Gate Pass',
      desc: 'Haversine 120m perimeter check synced live via BroadcastChannel with Gate 1 Guard Portal.',
      icon: QrCode,
      accent: 'emerald' as const,
      zBase: 42,
      zExploded: 96,
      yExploded: -8,
    },
  ];

  const activeSpread = isExploded || scrollSpread > 0.35;

  return (
    <section className="rounded-3xl border border-[#E2E8F0] border-t-white/80 bg-white/90 p-6 shadow-sm backdrop-blur-md dark:border-slate-800 dark:border-t-white/15 dark:bg-[#111827]/90 sm:p-8">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Left: Interactive Exploded 3D Card Stack */}
        <div
          ref={stackRef}
          onMouseEnter={() => setIsExploded(true)}
          onMouseLeave={() => setIsExploded(false)}
          onClick={() => setIsExploded((prev) => !prev)}
          className="flex cursor-pointer select-none flex-col items-center justify-center py-6 lg:col-span-7"
          style={{ perspective: '1200px' }}
        >
          <div
            className="w-full max-w-md space-y-3"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {layers.map((layer) => {
              const Icon = layer.icon;
              const z = activeSpread
                ? layer.zBase + (layer.zExploded - layer.zBase) * Math.max(isExploded ? 1 : 0, scrollSpread)
                : layer.zBase;
              const y = activeSpread
                ? layer.yExploded * Math.max(isExploded ? 1 : 0, scrollSpread)
                : 0;
              const rotX = activeSpread ? 6 * Math.max(isExploded ? 0.7 : 0, scrollSpread) : 0;
              const rotY = activeSpread ? -6 * Math.max(isExploded ? 0.7 : 0, scrollSpread) : 0;

              return (
                <div
                  key={layer.id}
                  style={{
                    transform: `translate3d(0, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg)`,
                    transition:
                      'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease',
                  }}
                  className={`flex items-start gap-3.5 rounded-2xl border border-t-white/80 p-4 backdrop-blur-md dark:border-t-white/20 ${
                    layer.accent === 'amber'
                      ? `border-amber-300/70 bg-amber-50/95 dark:border-amber-600/50 dark:bg-amber-950/50 ${
                          activeSpread
                            ? 'shadow-[0_14px_34px_rgba(245,158,11,0.25)] ring-1 ring-amber-400/50'
                            : 'shadow-lg'
                        }`
                      : `border-emerald-300/70 bg-emerald-50/95 dark:border-emerald-600/50 dark:bg-emerald-950/50 ${
                          activeSpread
                            ? 'shadow-[0_14px_34px_rgba(16,185,129,0.28)] ring-1 ring-emerald-400/50'
                            : 'shadow-lg'
                        }`
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      layer.accent === 'amber'
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'bg-emerald-600 text-white shadow-sm'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h4
                      className="font-display text-sm font-bold text-gray-900 dark:text-white"
                      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                    >
                      {layer.title}
                    </h4>
                    <p className="mt-0.5 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
                      {layer.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 tabular-telemetry text-[11px] text-emerald-700 dark:text-emerald-300">
            <Layers className="h-3.5 w-3.5 text-emerald-500" />
            {activeSpread
              ? '3D Z-AXIS STACK EXPLODED · CLICK TO ASSEMBLE'
              : 'HOVER, SCROLL OR TAP TO EXPLODE 3D LAYERS'}
          </span>
        </div>

        {/* Right: Studio Visual Gallery */}
        <div className="space-y-4 lg:col-span-5">
          <h3
            className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-2xl"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Built for Real Campus{' '}
            <span className="font-editorial-serif font-medium italic text-emerald-600 dark:text-emerald-400">
              Transit.
            </span>
          </h3>
          <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400 sm:text-sm">
            Every layer works together seamlessly—from instant student ride matching to real-time Guard Portal QR verification.
          </p>

          <div className="pt-1">
            <ThreeDBuggyStage />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            {GALLERY_ITEMS.map((item, idx) => (
              <div
                key={item.id}
                className="group relative h-28 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-slate-100 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <img
                  src={imgSrcs[idx]}
                  alt={item.alt}
                  loading="eager"
                  decoding="async"
                  onError={() => {
                    setImgSrcs((prev) => {
                      if (prev[idx] === item.fallback) return prev;
                      const next = [...prev];
                      next[idx] = item.fallback;
                      return next;
                    });
                  }}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="pointer-events-none absolute inset-x-2 bottom-2 rounded-lg bg-slate-950/70 px-2 py-0.5 font-mono text-[10px] font-semibold text-white backdrop-blur-xs">
                  {item.caption}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};