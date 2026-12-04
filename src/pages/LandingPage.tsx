import React, { useState, useEffect } from 'react';
import { useBuggyRide } from '../context/BuggyRideContext';
import { ScrollStreetCanvas } from '../components/ScrollStreetCanvas';
import { CommuteSceneCards } from '../components/CommuteSceneCards';
import { FannedCardDeck } from '../components/FannedCardDeck';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { Exploded3DShowcase } from '../components/Exploded3DShowcase';
import { 
  ArrowRight, 
  Car, 
  Clock, 
  ShieldCheck, 
  MapPin, 
  ChevronRight,
  LocateFixed,
  Route,
  QrCode,
  LockKeyhole,
} from 'lucide-react';

const stops = [
  'Amrapali University',
  'MBPG College, Haldwani',
  'Graphic Era, Haldwani',
  'Haldwani Bus Stand',
  'Kathgodam Station',
];

const SearchCard: React.FC<{
  onFind: (from: string, to: string, vehicle: string, leaveBy: string) => void;
  onWomenCircle: () => void;
}> = ({ onFind, onWomenCircle }) => {
  const [from, setFrom] = useState('Amrapali University');
  const [to, setTo] = useState('');
  const [leaveBy, setLeaveBy] = useState('');
  const [vehicle, setVehicle] = useState('All');
  const [gpsMessage, setGpsMessage] = useState('');

  const useLiveGps = () => {
    if (!navigator.geolocation) {
      setGpsMessage('Location is not available in this browser.');
      return;
    }
    setGpsMessage('Finding your location…');
    navigator.geolocation.getCurrentPosition(
      () => {
        setFrom('Current location');
        setGpsMessage('Pickup set to your current location.');
      },
      () => setGpsMessage('Could not access location. Check browser permission and try again.'),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 },
    );
  };

  return (
    <form
      className="search-card rounded-[1.75rem] border border-white/75 bg-white/95 p-5 shadow-[0_26px_75px_rgba(47,54,39,.2)] backdrop-blur-xl dark:border-white/10 dark:bg-[#111827]/95 sm:p-6"
      onSubmit={event => {
        event.preventDefault();
        onFind(from === 'Current location' ? '' : from, to, vehicle, leaveBy);
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="editorial-kicker">Make the road yours</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Find your ride.</h2>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"><Route className="h-5 w-5" /></span>
      </div>

      <label className="mt-5 block">
        <span className="mb-1.5 block text-[9px] font-black uppercase tracking-[.18em] text-slate-500 dark:text-slate-400">From</span>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 dark:border-white/10 dark:bg-[#090D16]">
          <MapPin className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <input value={from} onChange={event => setFrom(event.target.value)} placeholder="Pickup point" className="min-w-0 flex-1 bg-transparent py-3 text-sm font-semibold text-slate-800 outline-none placeholder:font-normal placeholder:text-slate-400 dark:text-white" />
          <button type="button" onClick={useLiveGps} aria-label="Use live GPS" className="flex shrink-0 items-center gap-1 rounded-lg bg-emerald-100 px-2 py-1.5 text-[10px] font-bold text-emerald-800 transition hover:bg-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25">
            <LocateFixed className="h-3 w-3" /> GPS
          </button>
        </div>
      </label>

      <label className="mt-3 block">
        <span className="mb-1.5 block text-[9px] font-black uppercase tracking-[.18em] text-slate-500 dark:text-slate-400">To</span>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 dark:border-white/10 dark:bg-[#090D16]">
          <MapPin className="h-4 w-4 shrink-0 text-[#D6634A]" />
          <input value={to} onChange={event => setTo(event.target.value)} placeholder="Where are you headed?" className="min-w-0 flex-1 bg-transparent py-3 text-sm font-semibold text-slate-800 outline-none placeholder:font-normal placeholder:text-slate-400 dark:text-white" />
        </div>
      </label>

      <div className="mt-3 flex items-end gap-3">
        <label className="min-w-0 flex-1">
          <span className="mb-1.5 block text-[9px] font-black uppercase tracking-[.18em] text-slate-500 dark:text-slate-400">Leave by</span>
          <input type="time" value={leaveBy} onChange={event => setLeaveBy(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-3 text-sm font-semibold text-slate-800 outline-none dark:border-white/10 dark:bg-[#090D16] dark:text-white" />
        </label>
        <button type="submit" className="btn-haptic btn-shimmer flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#E3A33B] px-4 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-900/10 transition hover:bg-[#F0B84D]">
          Find rides <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4">
        <p className="mb-2 text-[9px] font-black uppercase tracking-[.18em] text-slate-500 dark:text-slate-400">Popular stops</p>
        <div className="flex flex-wrap gap-1.5">
          {stops.map(stop => (
            <button key={stop} type="button" onClick={() => setFrom(stop)} className="rounded-full border border-slate-200 px-2.5 py-1.5 text-[9px] font-semibold text-slate-600 transition hover:border-emerald-500/50 hover:bg-emerald-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-emerald-500/10">
              {stop}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-white/10">
        {['All', 'bike', '4-wheeler'].map((type, index) => {
          const label = ['Any ride', '2-Wheeler', '4-Wheeler'][index];
          return (
            <button key={type} type="button" onClick={() => setVehicle(type)} className={`rounded-full px-3 py-1.5 text-[10px] font-bold transition ${vehicle === type ? 'bg-slate-900 text-white dark:bg-emerald-500 dark:text-slate-950' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10'}`}>
              {label}
            </button>
          );
        })}
        <button type="button" onClick={onWomenCircle} className="rounded-full bg-rose-50 px-3 py-1.5 text-[10px] font-bold text-rose-700 transition hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20">
          Women-only circle
        </button>
      </div>
      <p className="mt-2 min-h-4 text-[10px] text-slate-500 dark:text-slate-400" aria-live="polite">{gpsMessage}</p>
    </form>
  );
};

export const LandingPage: React.FC = () => {
  const { 
    setActiveTab, 
    isCloudLive,
    pulseMetrics, 
    activeBooking, 
    activeGatePass 
  } = useBuggyRide();
  const handleFindRides = (from: string, to: string, vehicle: string, leaveBy: string) => {
    try {
      window.sessionStorage.setItem('buggyride_quick_search', JSON.stringify({ from, to, vehicle, leaveBy }));
    } catch (error) {
      console.warn('Unable to preserve quick ride search preferences.', error);
    }
    setActiveTab('find-rides');
  };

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
    <div className="relative isolate pb-16">
      <ScrollStreetCanvas />
      <div className="relative z-10 space-y-10">
        <section className="grid min-h-[min(760px,calc(100svh-8rem))] items-center gap-8 py-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-700/15 bg-[#FDFBF5]/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.14em] text-emerald-800 shadow-sm backdrop-blur dark:border-emerald-300/20 dark:bg-[#111827]/80 dark:text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,.12)]" />
              Haldwani · Cost share &amp; campus gate pass
            </div>
            <p className="editorial-kicker">00 — The morning commute</p>
            <h1 className="mt-4 max-w-3xl font-display text-[clamp(3.2rem,8vw,7.1rem)] font-extrabold leading-[.91] tracking-[-.075em] text-[#17211D] dark:text-[#F8FAFC]">
              Going the<br className="hidden sm:block" /> same way?
              <span className="block text-[#D6634A]">Share the ride.</span>
            </h1>
            <p className="mt-5 font-display text-xl font-bold tracking-tight text-emerald-800 dark:text-emerald-300 sm:text-2xl">सीट खाली है? साथ चलो।</p>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
              The campus commute, made a little more human. Find your people, split the fuel, and reach the gate with one less thing to worry about.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Verified campus community</span>
              <span className="inline-flex items-center gap-1.5"><Route className="h-4 w-4 text-[#D6634A]" /> Haldwani routes</span>
            </div>
          </div>
          <div className="lg:col-span-5">
            <SearchCard onFind={handleFindRides} onWomenCircle={() => setActiveTab('ride-buddies')} />
          </div>
        </section>

        <section id="how-it-works" className="rounded-[2rem] border border-slate-200/70 bg-[#FAF7F0]/95 p-6 shadow-[0_20px_55px_rgba(70,54,30,.08)] backdrop-blur dark:border-white/10 dark:bg-[#111827]/95 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <p className="editorial-kicker">01 — How it works</p>
              <h2 className="mt-3 max-w-xl font-display text-3xl font-extrabold leading-tight tracking-[-.05em] text-slate-900 dark:text-white sm:text-5xl">Post it. Match it.<br /><span className="text-emerald-700 dark:text-emerald-400">Share the fuel.</span></h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-6">
              {[
                ['COST', 'Fuel share', 'Fair split. No profit.'],
                ['WHO', 'Your community', 'Campus-connected people.'],
                ['PICKUP', '4-digit OTP', 'Meet up with confidence.'],
              ].map(([label, title, copy]) => (
                <div key={label} className="border-l-2 border-amber-400 pl-3">
                  <p className="font-mono text-[9px] font-bold tracking-[.18em] text-slate-400">{label}</p>
                  <p className="mt-1 font-display text-base font-extrabold text-slate-900 dark:text-white">{title}</p>
                  <p className="mt-1 text-[10px] leading-relaxed text-slate-500 dark:text-slate-400">{copy}</p>
                </div>
              ))}
            </div>
          </div>
          <button type="button" onClick={() => setActiveTab('gate-pass')} className="group mt-8 flex w-full flex-col gap-3 rounded-2xl border border-amber-300/60 bg-amber-50/85 p-4 text-left transition hover:border-amber-400 hover:shadow-lg dark:border-amber-500/20 dark:bg-amber-500/5 sm:flex-row sm:items-center sm:px-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-slate-950"><QrCode className="h-5 w-5" /></span>
            <span className="flex-1"><span className="block font-display text-base font-extrabold text-slate-900 dark:text-white">15-minute Geo-Fenced Gate Pass</span><span className="mt-1 block text-xs text-slate-600 dark:text-slate-300">A quick exit pass for your parked ride, verified at Gate 1.</span></span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 group-hover:translate-x-1 dark:text-amber-300">Open Gate Pass <ArrowRight className="h-4 w-4" /></span>
          </button>
        </section>

        <section id="scenes" className="space-y-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div><p className="editorial-kicker">02 — Scenes from the commute</p><h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-.05em] text-slate-900 dark:text-white sm:text-5xl">Six scenes from the road.</h2></div>
            <p className="max-w-xs text-xs leading-relaxed text-slate-600 dark:text-slate-400">Little moments that make a shared ride feel like the right way to go.</p>
          </div>
          <CommuteSceneCards />
        </section>

        <FannedCardDeck />

        <section id="communities" className="grid gap-6 rounded-[2rem] border border-slate-200/70 bg-[#F8F3E9]/95 p-6 dark:border-white/10 dark:bg-[#111827]/90 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="editorial-kicker">03 — Why we built it</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-[-.05em] text-slate-900 dark:text-white sm:text-5xl">Empty seats.<br /><span className="text-[#D6634A]">Same road.</span></h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">A campus is already a community. BuggyRide helps it find the shared route between home, class, work, and everything in between.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
            {[
              { title: 'College', text: 'Verified with college email or roll number.', icon: ShieldCheck },
              { title: 'Workplace', text: 'A familiar network for staff and exam runs.', icon: LockKeyhole },
              { title: 'Area', text: 'Phone OTP and campus proximity.', icon: MapPin },
            ].map(({ title, text, icon: Icon }) => (
              <article key={title} className="rounded-2xl border border-white bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-white/5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"><Icon className="h-5 w-5" /></span>
                <h3 className="mt-4 font-display text-lg font-extrabold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="safety" className="grid gap-6 rounded-[2rem] bg-[#182B2A] p-6 text-white shadow-xl sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-emerald-300">Safety built into every trip.</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-.05em] sm:text-5xl">A little more sure.<br />Every step of the way.</h2>
            <p className="mt-3 font-display text-lg font-bold text-emerald-200">सुरक्षित और भरोसेमंद सफर।</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                '4-digit PIN & QR verification',
                'Women-only ride circles',
                '15-Min Gate Pass & 1-Tap SOS',
              ].map((text, index) => (
                <div key={text} className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/5 p-3 text-xs font-semibold leading-relaxed text-white/85">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 font-mono text-[9px] text-emerald-200">0{index + 1}</span>{text}
                </div>
              ))}
            </div>
          </div>
          <button type="button" onClick={() => setActiveTab('find-rides')} className="group rounded-[1.5rem] border border-white/15 bg-[#FAF7F0] p-5 text-left text-slate-900 shadow-[0_18px_50px_rgba(0,0,0,.2)] transition hover:-translate-y-1 lg:col-span-5">
            <span className="inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-[.18em] text-emerald-800"><ShieldCheck className="h-4 w-4" /> How pickup works</span>
            <span className="mt-4 flex gap-2" aria-label="Pickup PIN">
              {(activeBooking?.startOtp || '4829').split('').map((digit, index) => <span key={`${digit}-${index}`} className="flex h-12 flex-1 items-center justify-center rounded-xl border border-emerald-700/15 bg-white font-mono text-xl font-extrabold text-emerald-800 shadow-inner">{digit}</span>)}
            </span>
            <span className="mt-3 flex items-center justify-between text-[10px] font-semibold text-slate-500"><span>{activeBooking ? 'Your active pickup PIN' : 'Example pickup PIN'}</span><span className="inline-flex items-center gap-1 text-emerald-800 group-hover:translate-x-1">Find a ride <ArrowRight className="h-3 w-3" /></span></span>
          </button>
        </section>

        {/* Live Campus Quick-Status Widgets Grid */}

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
    </div>
  );
};
