import React, { useState } from 'react';
import { Layers, MapPin, ShieldCheck, QrCode } from 'lucide-react';

export const Exploded3DShowcase: React.FC = () => {
  const [isExploded, setIsExploded] = useState(false);

  const layers = [
    {
      id: 1,
      title: 'Layer 1: Live Haldwani OpenStreetMap',
      desc: 'Keyless OSM corridors connecting Amrapali Gate 1, Lamachaur, Kusumkhera & Kathgodam.',
      icon: MapPin,
      accent: 'emerald',
      zBase: 15,
      zExploded: 20,
    },
    {
      id: 2,
      title: 'Layer 2: Spare-Helmet & 4-Digit OTP Engine',
      desc: 'Verified student drivers, mandatory pillion helmet checks & instant UPI fuel splitting.',
      icon: ShieldCheck,
      accent: 'amber',
      zBase: 30,
      zExploded: 55,
    },
    {
      id: 3,
      title: 'Layer 3: 15-Min Geo-Fenced QR Gate Pass',
      desc: 'Haversine 120m perimeter check synced live via BroadcastChannel with Gate 1 Guard Portal.',
      icon: QrCode,
      accent: 'emerald',
      zBase: 45,
      zExploded: 90,
    },
  ];

  return (
    <section className="rounded-3xl p-6 sm:p-8 bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md border border-[#E2E8F0] dark:border-slate-800 border-t-white/80 dark:border-t-white/15 shadow-sm">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Interactive Exploded 3D Card Stack */}
        <div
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
              return (
                <div
                  key={layer.id}
                  style={{
                    transform: `translateZ(${z}px) ${isExploded ? 'rotateX(4deg) rotateY(-4deg)' : 'rotateX(0deg) rotateY(0deg)'}`,
                    transition: 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                  className={`p-4 rounded-2xl border backdrop-blur-md shadow-lg flex items-start gap-3.5 ${
                    layer.accent === 'amber'
                      ? 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-300/60 dark:border-amber-700/50'
                      : 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-300/60 dark:border-emerald-700/50'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      layer.accent === 'amber'
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-emerald-600 text-white'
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
            {isExploded ? '3D Exploded Stack Active' : 'Hover or tap stack to explode 3D layers'}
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
