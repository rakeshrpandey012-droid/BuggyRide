import React, { useRef, useState, useEffect } from 'react';
import { ArrowRight, Car, Clock, Sparkles, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useBuggyRide } from '../context/BuggyRideContext';
import { CAMPUS_CONFIG } from '../config/campusConfig';

export const Floating3DHero: React.FC = () => {
  const { setActiveTab } = useBuggyRide();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMobile || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Map cursor position to ±12deg rotation on X and Y axes
    const rotX = -((y - centerY) / centerY) * 12;
    const rotY = ((x - centerX) / centerX) * 12;

    setRotate({ x: rotX, y: rotY });
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  return (
    <div className="relative perspective-[1000px]">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="relative overflow-hidden rounded-3xl p-6 sm:p-10 lg:p-12 transition-transform duration-100 ease-out border backdrop-blur-md"
        style={{
          transform: !isMobile && isHovered
            ? `perspective(800px) rotateX(${rotate.x.toFixed(2)}deg) rotateY(${rotate.y.toFixed(2)}deg)`
            : 'perspective(800px) rotateX(0deg) rotateY(0deg)',
          backgroundColor: 'rgba(16, 185, 129, 0.05)',
          borderColor: 'rgba(16, 185, 129, 0.22)',
          boxShadow: isHovered
            ? '0 0 60px rgba(16, 185, 129, 0.18), 0 20px 40px rgba(0, 0, 0, 0.35)'
            : '0 0 40px rgba(16, 185, 129, 0.1), 0 12px 30px rgba(0, 0, 0, 0.2)',
          willChange: 'transform',
        }}
      >
        {/* Subtle interior glow gradients */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center relative z-10">
          
          {/* Left Pitch & Wordmark */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold backdrop-blur-sm">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              <span>{CAMPUS_CONFIG.universityShortName} Mobility Engine</span>
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#0F172A] dark:text-[#F8FAFC] tracking-tight leading-tight">
              Fast College Rides. <br />
              <span className="text-emerald-600 dark:text-emerald-400">Zero-Hassle Quick-Exit</span> Gate Passes.
            </h1>

            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 max-w-xl leading-relaxed">
              Find safe student carpools, borrow verified spare helmets for pillion rides, or step out to your parking lot for 15 minutes with a digital gate pass scanned instantly by security guards.
            </p>

            {/* CTAs with Haptic Feedback */}
            <div className="flex flex-wrap gap-3.5 pt-2">
              <button
                onClick={() => setActiveTab('find-rides')}
                className="btn-haptic px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-emerald-600/25 cursor-pointer"
              >
                <Car className="w-4 h-4" />
                <span>Book a Campus Ride</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setActiveTab('gate-pass')}
                className="btn-haptic px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-sm flex items-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer"
              >
                <Clock className="w-4 h-4 text-slate-900" />
                <span>Generate 15-Min Gate Pass</span>
              </button>
            </div>

            {/* Human-built Trust Points */}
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

          {/* Right Pure-CSS 3D-ish Scooter Illustration */}
          <div className="lg:col-span-5 flex items-center justify-center py-4 lg:py-0">
            <div className="animate-scooter-float relative w-64 h-52 flex items-center justify-center select-none pointer-events-none">
              
              {/* Ground Shadow */}
              <div className="absolute -bottom-2 w-48 h-4 bg-emerald-500/20 dark:bg-black/50 rounded-full blur-md" />

              {/* Scooter Wrapper */}
              <div className="relative w-56 h-40">
                {/* Back Wheel */}
                <div className="absolute bottom-2 left-3 w-14 h-14 rounded-full border-4 border-slate-700 bg-slate-900 dark:bg-slate-800 shadow-md flex items-center justify-center">
                  <div className="w-6 h-6 rounded-full border-2 border-slate-500 bg-emerald-500/80" />
                </div>

                {/* Front Wheel */}
                <div className="absolute bottom-2 right-4 w-14 h-14 rounded-full border-4 border-slate-700 bg-slate-900 dark:bg-slate-800 shadow-md flex items-center justify-center">
                  <div className="w-6 h-6 rounded-full border-2 border-slate-500 bg-emerald-500/80" />
                </div>

                {/* Chassis / Deck */}
                <div className="absolute bottom-6 left-12 w-28 h-4 bg-slate-800 dark:bg-slate-700 rounded-lg shadow-sm border border-slate-600" />

                {/* Scooter Main Body Curved Shield */}
                <div className="absolute bottom-7 left-8 w-22 h-14 bg-emerald-600 rounded-2xl -rotate-12 shadow-lg border border-emerald-400/40">
                  {/* University Badge on scooter */}
                  <div className="absolute top-2 left-3 px-1.5 py-0.5 rounded bg-emerald-950/70 text-[9px] font-mono text-emerald-300 font-bold">
                    UK-04
                  </div>
                </div>

                {/* Seat */}
                <div className="absolute top-14 left-7 w-20 h-5 bg-slate-900 rounded-t-xl rounded-b-md shadow-md border-t border-slate-600" />

                {/* Steering Column */}
                <div className="absolute bottom-8 right-12 w-3 h-24 bg-slate-400 dark:bg-slate-500 rounded-full -rotate-14" />

                {/* Handlebar */}
                <div className="absolute top-7 right-8 w-12 h-3 bg-slate-800 rounded-full shadow" />

                {/* Headlight (Electric Glow) */}
                <div className="absolute top-10 right-7 w-5 h-5 rounded-full bg-amber-300 shadow-[0_0_16px_#fde047] border border-amber-200" />

                {/* Front Helmet Badge */}
                <div className="absolute -top-3 left-16 px-2.5 py-1 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-extrabold shadow-lg flex items-center gap-1 border border-white/20 animate-bounce">
                  <span>🪖 Spare Ready</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
