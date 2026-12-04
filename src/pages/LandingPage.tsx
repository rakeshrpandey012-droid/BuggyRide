import React, { useState, useEffect } from 'react';
import { useBuggyRide } from '../context/BuggyRideContext';
import { Floating3DHero } from '../components/Floating3DHero';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { Exploded3DShowcase } from '../components/Exploded3DShowcase';
import { 
  ArrowRight, 
  Car, 
  Clock, 
  ShieldCheck, 
  MapPin, 
  ChevronRight,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { 
    setActiveTab, 
    isCloudLive,
    pulseMetrics, 
    activeBooking, 
    activeGatePass 
  } = useBuggyRide();

  // Floating pass preview timer
  const [secondsRemaining, setSecondsRemaining] = useState<number>(() => {
    if (activeGatePass) {
      return Math.max(0, Math.floor((activeGatePass.expiresAt - Date.now()) / 1000));
    }
    return 900;
  });

  useEffect(() => {
    if (!activeGatePass) return;
    const interval = setInterval(() => {
      setSecondsRemaining(Math.max(0, Math.floor((activeGatePass.expiresAt - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(interval);
  }, [activeGatePass]);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-10 pb-16">
      
      {/* 3D Floating Interactive Hero Section */}
      <Floating3DHero />

      {/* Live Campus Quick-Status Widgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Live Ticking Gate Pass Card with 3D Tilt & Alert Micro-animations */}
        <Tilt3DCard
          onClick={() => setActiveTab('gate-pass')}
          className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] shadow-sm hover:shadow-xl transition-shadow duration-200 cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping"></span>
              <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                {isCloudLive && activeGatePass ? 'Active Campus Gate Pass' : 'Sample Gate Pass Preview'}
              </span>
            </div>
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
              {activeGatePass?.id || 'GP-8492'}
            </span>
          </div>

          <div className="py-3 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Time to Return Inside Gate</p>
              <p className={`text-3xl font-mono font-extrabold tracking-wider ${
                secondsRemaining < 30 ? 'text-red-500 animate-alert-shake' : secondsRemaining < 180 ? 'text-amber-500' : 'text-[#0F172A] dark:text-[#F8FAFC]'
              }`}>
                {formatTimer(secondsRemaining)}
              </p>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-1">
                ✓ Outer Two-Wheeler Lot (Gate 1)
              </p>
            </div>

            <div className="text-right">
              <span className="btn-haptic inline-flex items-center px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-bold transition-colors">
                View Pass QR →
              </span>
            </div>
          </div>
        </Tilt3DCard>

        {/* Live Active Ride Card with 3D Tilt */}
        <Tilt3DCard
          onClick={() => setActiveTab('find-rides')}
          className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] shadow-sm hover:shadow-xl transition-shadow duration-200 cursor-pointer"
        >
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                {activeBooking ? 'Your Active Ride' : 'Sample Ride Offer'}
              </span>
            </div>
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
              {activeBooking ? `OTP: ${activeBooking.startOtp}` : 'SAMPLE'}
            </span>
          </div>

          <div className="pt-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
              <Car className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                {activeBooking ? activeBooking.driverName : 'Rohan Mehra (Royal Enfield 350)'}
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                {activeBooking ? `${activeBooking.from} → ${activeBooking.to}` : 'Hostel Block C → Tikonia Chouraha / City Center'}
              </p>
            </div>
            <span className="btn-haptic px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-100">
              Track
            </span>
          </div>
        </Tilt3DCard>

      </div>

      {/* Live Campus Pulse Strip */}
      <section className="stagger-item bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md rounded-2xl border border-[#E2E8F0] dark:border-slate-800 border-t-white/80 dark:border-t-white/10 p-5 sm:p-6 shadow-sm" style={{ '--stagger-index': 1 } as React.CSSProperties}>
        <div className="flex items-center gap-2 mb-4">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          <h3 className="font-display font-bold text-xs sm:text-sm uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Campus Mobility Pulse
          </h3>
          <span className="ml-auto rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
            {isCloudLive ? 'LIVE' : 'PREVIEW'}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <div className="space-y-1">
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Active Campus Rides</p>
            <p className="text-2xl sm:text-3xl font-mono font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              {pulseMetrics.activeRides} <span className="text-xs font-sans font-normal text-emerald-600">cars &amp; bikes</span>
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Spare Helmets Ready</p>
            <p className="text-2xl sm:text-3xl font-mono font-extrabold text-[#10B981]">
              {pulseMetrics.spareHelmetsReady} <span className="text-xs font-sans font-normal text-gray-500">certified</span>
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Avg Gate Turnaround</p>
            <p className="text-2xl sm:text-3xl font-mono font-extrabold text-[#F59E0B]">
              {pulseMetrics.avgGateTurnaroundMins} <span className="text-xs font-sans font-normal text-gray-500">minutes</span>
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total CO2 Saved</p>
            <p className="text-2xl sm:text-3xl font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
              {pulseMetrics.totalCo2SavedKg} <span className="text-xs font-sans font-normal text-gray-500">kg CO₂</span>
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
            Your next trip, made simple
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
            Three steps from here to there
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { title: 'Choose your ride', detail: 'Find a verified campus ride and a seat that fits your route.', icon: Car, tab: 'find-rides' },
            { title: 'Meet with confidence', detail: 'Use your pickup OTP and check the vehicle details before you go.', icon: ShieldCheck, tab: 'find-rides' },
            { title: 'Keep your pass handy', detail: 'Need your parking lot? Generate a timed Gate 1 quick-exit pass.', icon: Clock, tab: 'gate-pass' },
          ].map(({ title, detail, icon: Icon, tab }, index) => (
            <button
              key={title}
              type="button"
              onClick={() => setActiveTab(tab)}
              className="stagger-item group flex min-h-32 items-start gap-4 rounded-2xl border border-slate-200/80 border-t-white/90 bg-white/80 p-4 text-left shadow-sm backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-lg active:scale-[0.98] dark:border-slate-800 dark:border-t-white/10 dark:bg-[#111827]/85"
              style={{ '--stagger': index } as React.CSSProperties}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-transform group-hover:scale-105 dark:bg-emerald-950/60 dark:text-emerald-400">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-sm font-bold text-slate-900 dark:text-white">{title}</span>
                <span className="mt-1 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">{detail}</span>
              </span>
              <ArrowRight className="ml-auto mt-1 h-4 w-4 shrink-0 text-emerald-600 transition-transform group-hover:translate-x-1 dark:text-emerald-400" />
            </button>
          ))}
        </div>
      </section>

      {/* 4-Card Bento Feature Showcase */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0F172A] dark:text-[#F8FAFC]">
              Campus Transit Modules
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Select a module to experience zero-friction campus travel and security
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          
          {/* Card 1: Find & Offer Rides */}
          <div 
            onClick={() => setActiveTab('find-rides')}
            style={{ '--stagger-index': 2 } as React.CSSProperties}
            className="stagger-item group p-6 rounded-2xl bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md border border-[#E2E8F0] dark:border-slate-800 border-t-white/80 dark:border-t-white/10 hover:border-emerald-500 dark:hover:border-emerald-500 transition-all cursor-pointer shadow-xs hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98] flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                <Car className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white">
                Find &amp; Offer Rides
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                Filter by pickup gate, EV campus buggies, bikes, and ₹30–₹60 fair UPI fuel splits with guaranteed spare helmets.
              </p>
            </div>
            <div className="pt-4 flex items-center text-xs font-bold text-emerald-600 group-hover:translate-x-1 transition-transform">
              Explore Rides <ChevronRight className="w-4 h-4 ml-1" />
            </div>
          </div>

          {/* Card 2: 15-Minute Gate Pass */}
          <div 
            onClick={() => setActiveTab('gate-pass')}
            style={{ '--stagger-index': 3 } as React.CSSProperties}
            className="stagger-item group p-6 rounded-2xl bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md border border-[#E2E8F0] dark:border-slate-800 border-t-white/80 dark:border-t-white/10 hover:border-amber-500 dark:hover:border-amber-500 transition-all cursor-pointer shadow-xs hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98] flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 group-hover:scale-110 transition-transform">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white">
                15-Min Gate Pass
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                Forgot your helmet on your bike? Generate a 15-minute quick-exit QR pass with geo-fence verification.
              </p>
            </div>
            <div className="pt-4 flex items-center text-xs font-bold text-amber-600 group-hover:translate-x-1 transition-transform">
              Generate QR Pass <ChevronRight className="w-4 h-4 ml-1" />
            </div>
          </div>

          {/* Card 3: Gate Guard Portal */}
          <div 
            onClick={() => setActiveTab('guard-portal')}
            style={{ '--stagger-index': 4 } as React.CSSProperties}
            className="stagger-item group p-6 rounded-2xl bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md border border-[#E2E8F0] dark:border-slate-800 border-t-white/80 dark:border-t-white/10 hover:border-indigo-500 dark:hover:border-indigo-500 transition-all cursor-pointer shadow-xs hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98] flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white">
                Security Guard Portal
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                Optical camera QR scanner simulation and live dashboard tracking students currently outside the campus gate.
              </p>
            </div>
            <div className="pt-4 flex items-center text-xs font-bold text-indigo-600 group-hover:translate-x-1 transition-transform">
              Open Guard View <ChevronRight className="w-4 h-4 ml-1" />
            </div>
          </div>

          {/* Card 4: Live Tracker & Fuel Split */}
          <div 
            onClick={() => setActiveTab('live-tracker')}
            style={{ '--stagger-index': 5 } as React.CSSProperties}
            className="stagger-item group p-6 rounded-2xl bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md border border-[#E2E8F0] dark:border-slate-800 border-t-white/80 dark:border-t-white/10 hover:border-emerald-500 dark:hover:border-emerald-500 transition-all cursor-pointer shadow-xs hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98] flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white">
                GPS &amp; UPI Fuel Split
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                Simulate trip progress along the campus route, calculate fair UPI splits, and trigger 1-tap emergency SOS.
              </p>
            </div>
            <div className="pt-4 flex items-center text-xs font-bold text-emerald-600 group-hover:translate-x-1 transition-transform">
              Launch Tracker <ChevronRight className="w-4 h-4 ml-1" />
            </div>
          </div>

        </div>
      </section>

      {/* Exploded 3D Layer Architecture & Visual Showcase */}
      <Exploded3DShowcase />

    </div>
  );
};
