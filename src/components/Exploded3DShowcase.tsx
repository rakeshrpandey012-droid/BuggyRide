import React, { useEffect, useRef, useState } from 'react';
import { Layers, MapPin, ShieldCheck, QrCode } from 'lucide-react';
import { ThreeDBuggyStage } from './ThreeDBuggyStage';

export const Exploded3DShowcase: React.FC = () => {
  const [isExploded, setIsExploded] = useState(false);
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
      { threshold: 0.45 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const layers = [
    {
      id: '01',
      title: '01 Live Haldwani Map',
      desc: 'Keyless OSM corridors connecting Amrapali Gate 1, Lamachaur, Kusumkhera & Kathgodam.',
      icon: MapPin,
      accent: 'emerald',
      zBase: 14,
      zExploded: 22,
      yExploded: 6,
    },
    {
      id: '02',
      title: '02 Verified Seat Booking & Secure UPI/Razorpay',
      desc: 'Verified student drivers, mandatory pillion helmet checks & instant Razorpay/UPI settlements.',
      icon: ShieldCheck,
      accent: 'amber',
      zBase: 28,
      zExploded: 56,
      yExploded: 0,
    },
    {
      id: '03',
      title: '03 15-Min Geo-Fenced QR Gate Pass',
      desc: 'Haversine 120m perimeter check synced live via BroadcastChannel with Gate 1 Guard Portal.',
      icon: QrCode,
      accent: 'emerald',
      zBase: 42,
      zExploded: 92,
      yExploded: -6,
    },
  ];

  return (
    <section className="rounded-3xl p-6 sm:p-8 bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md border border-[#E2E8F0] dark:border-slate-800 border-t-white/80 dark:border-t-white/15 shadow-sm">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Interactive Exploded 3D Card Stack */}
        <div
          ref={stackRef}
          onMouseEnter={() => setIsExploded(true)}
          onMouseLeave={() => setIsExploded(false)}
          onClick={() => setIsExploded((prev) => !prev)}
          className="lg:col-span-7 flex flex-col items-center justify-center py-6 cursor-pointer select-none"
          style={{ perspective: '1200px' }}
        >
          <div className="w-full max-w-md space-y-3" style={{ transformStyle: 'preserve-3d' }}>
            {layers.map((layer) => {
              const Icon = layer.icon;
              const z = isExploded ? layer.zExploded : layer.zBase;
              const y = isExploded ? layer.yExploded : 0;
              return (
                <div
                  key={layer.id}
                  style={{
                    transform: `translateZ(${z}px) translateY(${y}px) ${isExploded ? 'rotateX(6deg) rotateY(-6deg)' : 'rotateX(0deg) rotateY(0deg)'}`,
                    transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease',
                  }}
                  className={`p-4 rounded-2xl border border-t-white/80 dark:border-t-white/20 backdrop-blur-md flex items-start gap-3.5 ${
                    layer.accent === 'amber'
                      ? `bg-amber-50/90 dark:bg-amber-950/45 border-amber-300/70 dark:border-amber-600/50 ${
                          isExploded ? 'shadow-[0_14px_34px_rgba(245,158,11,0.25)] ring-1 ring-amber-400/50' : 'shadow-lg'
                        }`
                      : `bg-emerald-50/90 dark:bg-emerald-950/45 border-emerald-300/70 dark:border-emerald-600/50 ${
                          isExploded ? 'shadow-[0_14px_34px_rgba(16,185,129,0.28)] ring-1 ring-emerald-400/50' : 'shadow-lg'
                        }`
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      layer.accent === 'amber'
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'bg-emerald-600 text-white shadow-sm'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-gray-900 dark:text-white">
                      {layer.title}
                    </h4>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5 leading-relaxed">
                      {layer.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-mono text-gray-400">
            <Layers className="w-3.5 h-3.5 text-emerald-500" />
            {isExploded ? '3D Exploded Z-Axis Stack Active' : 'Hover, scroll or tap stack to explode 3D layers'}
          </span>
        </div>

        {/* Right: Studio Visual Gallery from /photos */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="font-display font-extrabold text-xl sm:text-2xl text-[#0F172A] dark:text-[#F8FAFC]">
            Built for Real Campus Transit
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
            Every layer works together seamlessly—from instant student ride matching to real-time Guard Portal QR verification.
          </p>

          <div className="pt-1">
            <ThreeDBuggyStage />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-2xl overflow-hidden border border-[#E2E8F0] dark:border-slate-800 h-28 shadow-xs">
              <img
                src="/photos/woman-using-taxi-app-smartphone-vector-illustration-holding-open-interface-shows-map-car-location-icons-445318165.webp"
                alt="Student booking campus ride"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="rounded-2xl overflow-hidden border border-[#E2E8F0] dark:border-slate-800 h-28 shadow-xs">
              <img
                src="/photos/original-58b34ddfc9c5e86c2bdb29113f979c04.webp"
                alt="BuggyRide mobile showcase"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
