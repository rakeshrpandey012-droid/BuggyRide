import React, { useRef, useState, useEffect } from 'react';
import { ArrowRight, Car, Clock, Sparkles, CheckCircle2, ShieldCheck, MapPin, Navigation, QrCode } from 'lucide-react';
import { useBuggyRide } from '../context/BuggyRideContext';
import { CAMPUS_CONFIG } from '../config/campusConfig';

export const Floating3DHero: React.FC = () => {
  const { setActiveTab, activeGatePass, isCloudLive, language } = useBuggyRide();
  const isHi = language === 'hi';
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const [tilt, setTilt] = useState({ rx: 5, ry: -12, hovered: false });
  const [isMobile, setIsMobile] = useState(false);
  const [passSecondsRemaining, setPassSecondsRemaining] = useState(() => (
    activeGatePass ? Math.max(0, Math.floor((activeGatePass.expiresAt - Date.now()) / 1000)) : 900
  ));

  useEffect(() => {
    if (!activeGatePass) return;
    const timer = window.setInterval(() => {
      setPassSecondsRemaining(Math.max(0, Math.floor((activeGatePass.expiresAt - Date.now()) / 1000)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeGatePass]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(
        window.innerWidth < 768 ||
          'ontouchstart' in window ||
          navigator.maxTouchPoints > 0
      );
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMobile || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rx = 5 + (0.5 - py) * 9;
    const ry = -12 + (px - 0.5) * 11;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      setTilt({ rx, ry, hovered: true });
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setTilt({ rx: 5, ry: -12, hovered: false });
  };

  const formatPassTime = (seconds: number) => (
    `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`
  );

  return (
    <section
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden rounded-3xl p-6 sm:p-10 lg:p-12 border border-[#E2E8F0] dark:border-slate-800 border-t-white/80 dark:border-t-white/15 bg-white/85 dark:bg-[#111827]/85 backdrop-blur-xl shadow-2xl"
    >
      {/* Ambient Studio Lighting */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-amber-500/12 rounded-full blur-3xl pointer-events-none" />

      {/* Sweeping Curved Emerald & Amber Speed Ribbons */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-45 dark:opacity-55"
        viewBox="0 0 1200 520"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M-40 420 C 260 360, 480 140, 1240 90"
          stroke="url(#emeraldRibbon)"
          strokeWidth="3"
          strokeDasharray="10 8"
        />
        <path
          d="M-40 460 C 310 390, 560 220, 1240 160"
          stroke="url(#amberRibbon)"
          strokeWidth="2"
        />
        <defs>
          <linearGradient id="emeraldRibbon" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#10B981" stopOpacity="0" />
            <stop offset="0.5" stopColor="#10B981" stopOpacity="0.9" />
            <stop offset="1" stopColor="#10B981" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="amberRibbon" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F59E0B" stopOpacity="0" />
            <stop offset="0.5" stopColor="#F59E0B" stopOpacity="0.8" />
            <stop offset="1" stopColor="#F59E0B" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center relative z-10">
        {/* Left Editorial Pitch */}
        <div className="lg:col-span-6 space-y-5">
          <p className="hero-typewriter font-mono text-[10px] font-semibold uppercase tracking-[0.04em] text-emerald-700 dark:text-emerald-300 sm:text-[11px] sm:tracking-[0.16em]">
            {isHi ? 'आपका कैंपस। आपकी राइड। आपका समय।' : 'Your campus. Your ride. Your time.'}
          </p>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-emerald-500" />
            <span>{CAMPUS_CONFIG.universityShortName} &bull; {isHi ? 'सीट खाली है? साथ चलो!' : 'Seat khali hai? Saath chalo.'}</span>
          </div>

          <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-[52px] text-[#0F172A] dark:text-[#F8FAFC] tracking-tight leading-[1.08]">
            <span className="relative inline-block">
              {isHi ? 'तेज़ सफ़र,' : 'fast ride,'}
              <svg
                aria-hidden="true"
                className="absolute -bottom-1.5 left-0 w-full h-3 text-emerald-500"
                viewBox="0 0 200 12"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  d="M2 9 C 55 2, 145 2, 198 8"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>{' '}
            <span className="relative inline-block text-emerald-600 dark:text-emerald-400">
              {isHi ? 'सुरक्षित सफ़र।' : 'safe ride.'}
              <svg
                aria-hidden="true"
                className="absolute -bottom-1.5 left-0 w-full h-3 text-amber-500"
                viewBox="0 0 200 12"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  d="M2 8 C 65 11, 135 2, 198 6"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 max-w-xl leading-relaxed">
            {isHi
              ? 'अम्रपाली छात्रों के लिए सुरक्षित कारपूल, स्पेयर हेलमेट और 15-मिनट जियो-फेंस्ड QR गेट पास — सीधे गेट 1 सिक्योरिटी से जुड़ा।'
              : 'Zero-hassle student carpools, verified spare helmets for pillion riders, and 15-minute geo-fenced QR gate passes synced live with Amrapali Gate 1 security.'}
          </p>

          {/* Dual Tactile CTAs */}
          <div className="flex flex-wrap gap-3.5 pt-1">
            <button
              onClick={() => setActiveTab('find-rides')}
              className="btn-haptic btn-shimmer px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-emerald-600/25 hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <Car className="w-4 h-4" />
              <span>{isHi ? 'कैंपस राइड बुक करें' : 'Book a Campus Ride'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab('gate-pass')}
              className="btn-haptic btn-shimmer px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-sm flex items-center gap-2 shadow-lg shadow-amber-500/20 hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <Clock className="w-4 h-4 text-slate-900" />
              <span>{isHi ? '15-मिनट गेट पास बनाएं' : 'Generate 15-Min Gate Pass'}</span>
            </button>
          </div>

          {/* Trust Points */}
          <div className="pt-2 flex flex-wrap items-center gap-5 text-xs text-gray-500 dark:text-gray-400 font-medium">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Verified College Rolls
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Mandatory Spare Helmets
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" /> Real-time Guard Sync
            </span>
          </div>
        </div>

        {/* Right 3D Isometric Device Stage */}
        <div className="lg:col-span-6 flex items-center justify-center relative min-h-[340px] sm:min-h-[380px]">
          {/* Floating Live 15-Min Gate Pass Holographic Mini-Card */}
          <button
            type="button"
            onClick={() => setActiveTab('gate-pass')}
            className="hidden sm:flex flex-col gap-1.5 w-52 p-3.5 rounded-2xl bg-[#090D16]/90 backdrop-blur-xl border border-emerald-400/35 shadow-[0_16px_40px_rgba(16,185,129,0.28)] absolute left-0 xl:left-2 top-3 z-20 text-left hover:scale-105 transition-transform cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-amber-300">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                {isCloudLive && activeGatePass ? activeGatePass.id : activeGatePass ? 'SAMPLE PASS' : 'PASS READY'}
              </span>
              <QrCode className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="font-mono font-extrabold text-xl text-white tracking-wider">
              {formatPassTime(passSecondsRemaining)} <span className="text-[10px] font-sans font-semibold text-emerald-400">{activeGatePass ? isCloudLive ? 'ACTIVE' : 'SAMPLE' : 'READY'}</span>
            </div>
            <div className="text-[10px] text-gray-300 flex items-center justify-between border-t border-white/10 pt-1.5">
              <span>{activeGatePass && isCloudLive ? 'Gate 1 • 120m Fence' : '15-minute quick-exit'}</span>
              <span className="text-emerald-400 font-bold">{activeGatePass && isCloudLive ? '✓ Saved' : '✓ Ready'}</span>
            </div>
          </button>

          {/* Studio Illustration Backdrop Card */}
          <div className="hidden sm:block absolute right-0 bottom-2 w-56 h-40 rounded-2xl overflow-hidden border border-white/20 shadow-2xl opacity-90 rotate-3 pointer-events-none">
            <img
              src="/photos/ride-sharing-car-hailing-mobile-app-concept-orange-vehicle-city-background-smartphone-navigation-448162230.webp"
              alt="Campus ride-sharing illustration"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090D16]/80 via-transparent to-transparent" />
          </div>

          {/* 3D-Tilted Frameless Smartphone Mockup */}
          <div
            style={{
              perspective: '1200px',
              transformStyle: 'preserve-3d',
            }}
            className="relative z-10"
          >
            <div
              style={{
                transform: isMobile
                  ? 'none'
                  : `rotateY(${tilt.ry.toFixed(2)}deg) rotateX(${tilt.rx.toFixed(2)}deg)`,
                transition: tilt.hovered ? 'transform 0.08s ease-out' : 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
                transformStyle: 'preserve-3d',
              }}
              className="w-[270px] sm:w-[295px] rounded-[28px] bg-[#090D16] text-white p-3.5 border border-white/20 shadow-[0_25px_60px_rgba(0,0,0,0.45),0_0_40px_rgba(16,185,129,0.2)]"
            >
              {/* Phone Top Notch / Status */}
              <div className="flex items-center justify-between px-2 pb-2.5 text-[10px] font-mono text-gray-400">
                <span>09:41 AM</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold">
                  {isCloudLive ? 'LIVE GPS' : 'ROUTE PREVIEW'}
                </span>
              </div>

              {/* Animated Mini-Map of Amrapali University -> Kathgodam */}
              <div className="relative h-40 rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden p-3 flex flex-col justify-between">
                <div className="bg-dot-matrix absolute inset-0 opacity-40" />

                {/* Route SVG with Animated Moving Vehicle Marker */}
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 260 150" fill="none">
                  <path
                    id="heroRoutePath"
                    d="M30 120 Q 110 105, 145 70 T 230 30"
                    stroke="#10B981"
                    strokeWidth="3"
                    strokeDasharray="420"
                    strokeDashoffset="420"
                    className="hero-route-line"
                  />
                  <circle cx="30" cy="120" r="6" fill="#10B981" />
                  <circle cx="230" cy="30" r="6" fill="#F59E0B" />
                  <g>
                    <circle r="8" fill="none" stroke="#10B981" strokeWidth="1.5" opacity="0.7">
                      <animate attributeName="r" values="6;12;6" dur="1.8s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.75;0.05;0.75" dur="1.8s" repeatCount="indefinite" />
                      <animateMotion dur="3.8s" repeatCount="indefinite" path="M30 120 Q 110 105, 145 70 T 230 30" />
                    </circle>
                    <circle r="7" fill="#10B981" opacity="0.28">
                      <animateMotion dur="3.8s" repeatCount="indefinite" path="M30 120 Q 110 105, 145 70 T 230 30" />
                    </circle>
                    <circle r="4" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5">
                      <animateMotion dur="3.8s" repeatCount="indefinite" path="M30 120 Q 110 105, 145 70 T 230 30" />
                    </circle>
                  </g>
                </svg>

                {/* Moving Vehicle Marker */}
                <div className="relative z-10 flex items-center justify-between">
                  <span className="px-2 py-1 rounded-lg bg-[#111827]/90 border border-emerald-500/30 text-[10px] font-semibold flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-emerald-400" />
                    From Amrapali Gate 1
                  </span>
                </div>

                <div className="relative z-10 flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 font-mono font-extrabold text-[10px] shadow">
                    🏍️ UK-04-AZ-1082
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-mono text-[10px] flex items-center gap-1">
                    <Navigation className="w-2.5 h-2.5" /> Kathgodam
                  </span>
                </div>
              </div>

              {/* Floating Nearby Destination Fare / Seat Pills */}
              <div className="mt-3 space-y-1.5">
                {[
                  { stop: 'Lamachaur', eta: '5m', fare: '₹30' },
                  { stop: 'Kusumkhera', eta: '9m', fare: '₹40' },
                  { stop: 'Kathgodam', eta: '18m', fare: '₹60' },
                ].map((item) => (
                  <div
                    key={item.stop}
                    onClick={() => setActiveTab('find-rides')}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 hover:bg-emerald-500/15 border border-white/10 transition-colors cursor-pointer text-[11px]"
                  >
                    <span className="font-semibold text-gray-200">{item.stop} &bull; {item.eta}</span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono font-bold">
                      {item.fare}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
