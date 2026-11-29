import React, { useState, useEffect } from 'react';
import { useBuggyRide } from '../context/BuggyRideContext';
import { CAMPUS_CONFIG } from '../config/campusConfig';
import { QRCodeSVG } from 'qrcode.react';
import { 
  Navigation, 
  Play, 
  Pause, 
  RotateCcw, 
  ShieldAlert, 
  IndianRupee, 
  Fuel, 
  Radio,
  Sparkles,
  TrendingUp,
  Clock,
  MapPin
} from 'lucide-react';
import { SosEmergencyModal } from '../components/ToastAndModals';

import { HaldwaniCampusMap } from '../components/HaldwaniCampusMap';

export const LiveTrackerSafety: React.FC = () => {
  const { isSosActive } = useBuggyRide();

  // SOS Modal
  const [isSosModalOpen, setIsSosModalOpen] = useState<boolean>(false);

  // Live Trip Simulation State
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [tripProgress, setTripProgress] = useState<number>(35);
  const [etaMinutes, setEtaMinutes] = useState<number>(14);
  const [distanceRemainingKm, setDistanceRemainingKm] = useState<number>(6.2);

  // Fuel Cost Splitter Inputs
  const [distanceKm, setDistanceKm] = useState<number>(12);
  const [mileageKmPerL, setMileageKmPerL] = useState<number>(45);
  const [fuelPriceInr, setFuelPriceInr] = useState<number>(95);
  const [coRidersCount, setCoRidersCount] = useState<number>(2);

  // Active AI Insight Tab ('forecast' vs 'routes')
  const [activeInsightTab, setActiveInsightTab] = useState<'forecast' | 'routes'>('forecast');

  // Trip simulation step timer
  useEffect(() => {
    let interval: any = null;
    if (isSimulating) {
      interval = setInterval(() => {
        setTripProgress(prev => {
          if (prev >= 98) {
            setIsSimulating(false);
            return 100;
          }
          const next = prev + 1.5;
          const totalDistance = 12;
          const rem = Math.max(0.1, Number((totalDistance * (1 - next / 100)).toFixed(1)));
          setDistanceRemainingKm(rem);
          setEtaMinutes(Math.max(1, Math.round(rem * 2.2)));
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isSimulating]);

  // Fuel calculation
  const totalLiters = distanceKm / Math.max(1, mileageKmPerL);
  const totalFuelCost = Math.round(totalLiters * fuelPriceInr);
  const perPersonSplit = Math.max(10, Math.round(totalFuelCost / Math.max(1, coRidersCount)));
  const co2Saved = Number(((distanceKm * 0.12) * (coRidersCount - 1)).toFixed(1));

  const upiPayUri = `upi://pay?pa=buggyride@upi&pn=BuggyRideSplit&am=${perPersonSplit}&cu=INR&tn=CampusRideFuelSplit`;

  const checkpoints = [
    { name: 'Main Gate 1', pct: 0, passed: tripProgress >= 0 },
    { name: 'Gate 2 Labs', pct: 33, passed: tripProgress >= 33 },
    { name: 'Kaladhungi Road', pct: 66, passed: tripProgress >= 66 },
    { name: 'Tikonia City Center', pct: 100, passed: tripProgress >= 98 },
  ];

  // MODULE 5: Gate Rush-Hour Demand Forecast Data
  const rushHourData = [
    { hour: '07:30 AM', congestionPct: 22, level: 'Low', recommendation: 'Free flow' },
    { hour: '08:00 AM', congestionPct: 88, level: 'Peak', recommendation: 'Morning arrival rush! Use Gate 2' },
    { hour: '09:00 AM', congestionPct: 94, level: 'Critical', recommendation: 'Exam slot peak! Leave 15m early' },
    { hour: '11:30 AM', congestionPct: 35, level: 'Normal', recommendation: 'Smooth transit' },
    { hour: '01:15 PM', congestionPct: 76, level: 'High', recommendation: 'Lunch dispersal at Gate 1' },
    { hour: '03:30 PM', congestionPct: 40, level: 'Normal', recommendation: 'Lab break window' },
    { hour: '04:45 PM', congestionPct: 92, level: 'Peak', recommendation: 'Evening rush! E-Buggies prioritized' },
    { hour: '06:00 PM', congestionPct: 65, level: 'Moderate', recommendation: 'Hostel gate traffic' },
  ];

  return (
    <div className="space-y-8 pb-16">
      
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0F172A] dark:text-[#F8FAFC]">
            Live GPS Route Tracker &amp; AI Commute Insights
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            Real-time route telemetry, AI gate congestion forecasts, and automatic fair UPI fuel splits.
          </p>
        </div>

        <button
          onClick={() => setIsSosModalOpen(true)}
          className={`btn-haptic relative px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer ${
            isSosActive
              ? 'bg-red-600 text-white animate-pulse shadow-red-600/40'
              : 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/20'
          }`}
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
          </span>
          <ShieldAlert className="w-4 h-4 text-white" />
          <span>{isSosActive ? 'SOS ALERT ACTIVE (VIEW)' : '1-Tap Campus SOS'}</span>
        </button>
      </div>

      {/* MODULE 5: AI Peak-Hour Congestion & Smart Commute Predictor Strip */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md border border-[#E2E8F0] dark:border-slate-800 border-t-white/80 dark:border-t-white/10 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display font-bold text-base text-gray-900 dark:text-white">
                AI Campus Gate Rush-Hour Congestion Predictor
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Predictive load modeling across {CAMPUS_CONFIG.universityShortName} gates based on class schedules &amp; parking telemetry.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold">
              💡 Smart Tip: Leave 12m early via Gate 2 to avoid 78% traffic
            </span>
          </div>
        </div>

        {/* Visual Bar Chart of Congestion Across Hours */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-gray-500">
            <span>Gate Congestion Index Throughout the Day</span>
            <span>Current Forecast: High Demand at 09:00 AM Exam Slots</span>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 pt-2">
            {rushHourData.map((slot, idx) => {
              let barColor = 'bg-emerald-500';
              if (slot.congestionPct > 80) barColor = 'bg-red-500';
              else if (slot.congestionPct > 60) barColor = 'bg-amber-500';

              return (
                <div key={idx} className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
                  <span className="text-[10px] font-mono text-gray-400">{slot.hour}</span>
                  
                  {/* Vertical bar */}
                  <div className="w-full h-20 bg-gray-200 dark:bg-gray-700 rounded-lg flex flex-col justify-end p-0.5 overflow-hidden">
                    <div 
                      className={`w-full rounded-md transition-all duration-500 ${barColor}`} 
                      style={{ height: `${slot.congestionPct}%` }}
                    />
                  </div>

                  <span className="font-display font-extrabold text-xs text-gray-900 dark:text-white">
                    {slot.congestionPct}%
                  </span>
                  <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full ${
                    slot.level === 'Critical' || slot.level === 'Peak' ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300' :
                    slot.level === 'High' ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300' :
                    'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                  }`}>
                    {slot.level}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Real Leaflet Haldwani & Amrapali Campus Map */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <Navigation className="w-5 h-5 text-emerald-600" />
                <h2 className="font-display font-bold text-base text-gray-900 dark:text-white">
                  Interactive Haldwani &amp; Amrapali University Map
                </h2>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60">
                UK-04 Haldwani Express
              </span>
            </div>

            {/* Real Interactive Leaflet Map Component with Light/Dark Tile Switching */}
            <HaldwaniCampusMap initialMode="city" height="420px" showSimControls={true} />
          </div>

          {/* Official Buggy Shuttle Route Info */}
          <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-xs text-emerald-950 dark:text-emerald-200 flex items-center gap-2">
                <span>⚡ {CAMPUS_CONFIG.universityShortName} Official Buggy Routes</span>
              </h4>
              <span className="text-[10px] text-emerald-700 font-mono">₹10–₹15 Fixed Fare</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {CAMPUS_CONFIG.officialBuggyRoutes.map(b => (
                <div key={b.id} className="p-2.5 rounded-xl bg-white dark:bg-gray-900 border border-emerald-100 dark:border-emerald-800/40 text-[11px] space-y-1">
                  <span className="font-bold text-gray-900 dark:text-white block">{b.name}</span>
                  <span className="text-gray-500 dark:text-gray-400 block text-[10px]">Freq: Every {b.frequencyMinutes}m</span>
                  <span className="text-emerald-600 font-bold block">₹{b.fareInr}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Working Automatic UPI Fuel Cost Splitter */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <Fuel className="w-5 h-5 text-emerald-600" />
                <h2 className="font-display font-bold text-base text-gray-900 dark:text-white">
                  Automatic UPI Fuel Splitter
                </h2>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                Fair Fare Engine
              </span>
            </div>

            <div className="space-y-4 text-xs">
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Trip Distance (km)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={distanceKm}
                    onChange={e => setDistanceKm(Number(e.target.value))}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Mileage (km / Liter)
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="80"
                    value={mileageKmPerL}
                    onChange={e => setMileageKmPerL(Number(e.target.value))}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Fuel Price (₹ / Liter)
                  </label>
                  <input
                    type="number"
                    min="70"
                    max="150"
                    value={fuelPriceInr}
                    onChange={e => setFuelPriceInr(Number(e.target.value))}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Co-Riders (1–4 People)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="4"
                    value={coRidersCount}
                    onChange={e => setCoRidersCount(Number(e.target.value))}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white font-mono font-bold"
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Total Fuel Consumed:</span>
                  <span className="font-mono font-bold text-gray-900 dark:text-white">{totalLiters.toFixed(2)} Liters</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Total Fuel Cost:</span>
                  <span className="font-mono font-bold text-gray-900 dark:text-white">₹{totalFuelCost}</span>
                </div>
                <div className="flex justify-between items-center text-emerald-700 dark:text-emerald-300 font-semibold">
                  <span>Carbon Saved (pooling):</span>
                  <span>🌿 {co2Saved} kg CO₂</span>
                </div>
                <div className="pt-2 border-t border-emerald-200 dark:border-emerald-800/80 flex justify-between items-center">
                  <span className="font-bold text-sm text-gray-900 dark:text-white">Per-Person Fair Split:</span>
                  <span className="font-display font-extrabold text-2xl text-emerald-600 dark:text-emerald-400">
                    ₹{perPersonSplit}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex flex-col items-center justify-center space-y-2 text-center">
                <span className="font-bold text-[11px] text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                  Instant UPI Split Payment Code
                </span>

                <div className="bg-[#FFFFFF] p-3 rounded-xl border border-gray-200 shadow-xs">
                  <QRCodeSVG
                    value={upiPayUri}
                    size={140}
                    level="M"
                    bgColor="#FFFFFF"
                    fgColor="#0F172A"
                  />
                </div>

                <p className="text-[10px] text-gray-500 font-mono">
                  Scan via GPay, PhonePe, Paytm or Cred (₹{perPersonSplit})
                </p>
              </div>

            </div>
          </div>
        </div>

      </div>

      {/* SOS Modal */}
      <SosEmergencyModal
        isOpen={isSosModalOpen}
        onClose={() => setIsSosModalOpen(false)}
      />

    </div>
  );
};
