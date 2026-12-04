import React, { useState } from 'react';
import { useBuggyRide } from '../context/BuggyRideContext';
import { 
  GraduationCap, 
  FastForward, 
  CloudRain, 
  MapPin, 
  RotateCcw, 
  X, 
  Sparkles,
  Cloud,
  HardDrive
} from 'lucide-react';

export const DemoControlsDrawer: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { 
    campusCondition, 
    setCampusCondition, 
    fastForwardGatePassTo10s, 
    simulateGateProximityDemo, 
    resetAllDemoData,
    isCloudLive,
    activeGatePass,
    setActiveTab,
    addToast
  } = useBuggyRide();

  return (
    <div className="fixed bottom-20 right-3 xl:bottom-4 xl:right-4 z-40">
      {/* Floating Pill Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0F172A] dark:bg-[#1E293B] text-white border border-emerald-500/50 shadow-lg hover:shadow-2xl hover:scale-105 active:scale-95 transition-all text-xs font-bold cursor-pointer"
        title="Viva / Evaluator Demo Controls"
      >
        <span className={`w-2 h-2 rounded-full ${isCloudLive ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'}`}></span>
        <GraduationCap className="w-4 h-4 text-emerald-400" />
        <span>🎓 Demo Controls</span>
        <span className={`ml-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] ${isCloudLive ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300' : 'border-amber-400/30 bg-amber-500/10 text-amber-200'}`}>
          {isCloudLive ? <Cloud className="h-3 w-3" /> : <HardDrive className="h-3 w-3" />}
          {isCloudLive ? 'Cloud DB Live' : 'Offline Demo Mode'}
        </span>
      </button>

      {/* Popover Card */}
      {isOpen && (
        <div className="absolute bottom-11 right-0 w-[calc(100vw-1.5rem)] max-w-80 rounded-2xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] shadow-2xl p-4 space-y-3.5 animate-in slide-in-from-bottom-2 duration-150">
          
          <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900 dark:text-white">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Evaluator Demo Shortcuts</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-tight">
            Trigger institutional edge cases instantly during live presentation without waiting 15 minutes:
          </p>

          <div className="space-y-2 text-xs">
            
            {/* 1. Fast Forward Gate Pass */}
            <button
              onClick={() => {
                if (!activeGatePass) {
                  setActiveTab('gate-pass');
                  addToast('Navigated to Gate Pass. Create pass first to test countdown fast-forward.', 'info');
                } else {
                  fastForwardGatePassTo10s();
                  setActiveTab('gate-pass');
                }
                setIsOpen(false);
              }}
              className="w-full p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/60 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 font-bold flex items-center justify-between transition-colors text-left cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <FastForward className="w-4 h-4 text-amber-600" />
                <span>⏱️ Fast-Forward Pass to 00:10</span>
              </span>
              <span className="text-[10px] bg-amber-200/60 dark:bg-amber-800 px-1.5 py-0.5 rounded">
                Overdue Test
              </span>
            </button>

            {/* 2. Toggle Rain Mode */}
            <button
              onClick={() => {
                const nextMode = campusCondition === 'rain' ? 'clear' : 'rain';
                setCampusCondition(nextMode);
                addToast(nextMode === 'rain' ? '🌧️ Monsoon Rain Mode activated! E-buggies and covered cars reprioritized.' : '☀️ Clear campus weather restored.', 'info');
                setIsOpen(false);
              }}
              className="w-full p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 font-bold flex items-center justify-between transition-colors text-left cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <CloudRain className="w-4 h-4 text-blue-600" />
                <span>🌧️ Toggle Monsoon Rain Alert</span>
              </span>
              <span className="text-[10px] bg-blue-200/60 dark:bg-blue-800 px-1.5 py-0.5 rounded">
                {campusCondition === 'rain' ? 'Active' : 'Off'}
              </span>
            </button>

            {/* 3. Simulate Proximity */}
            <button
              onClick={() => {
                simulateGateProximityDemo();
                setActiveTab('gate-pass');
                setIsOpen(false);
              }}
              className="w-full p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 font-bold flex items-center justify-between transition-colors text-left cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600" />
                <span>📍 Simulate At Gate 1 (30m)</span>
              </span>
              <span className="text-[10px] bg-emerald-200/60 dark:bg-emerald-800 px-1.5 py-0.5 rounded">
                Indoor Viva
              </span>
            </button>

            {/* 4. Replay 3D Preloader Intro */}
            <button
              onClick={() => {
                window.dispatchEvent(new CustomEvent('buggyride:replay-intro'));
                setIsOpen(false);
              }}
              className="w-full p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 dark:hover:bg-purple-900/60 border border-purple-200 dark:border-purple-800 text-purple-900 dark:text-purple-200 font-bold flex items-center justify-between transition-colors text-left cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>🎬 Replay 3D Campus Intro</span>
              </span>
              <span className="text-[10px] bg-purple-200/60 dark:bg-purple-800 px-1.5 py-0.5 rounded">
                3D Stage
              </span>
            </button>

            {/* 5. Reset All Data */}
            <button
              onClick={() => {
                resetAllDemoData();
                setIsOpen(false);
              }}
              className="w-full p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-bold flex items-center justify-between transition-colors text-left cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-gray-500" />
                <span>🔄 Reset All Campus Demo Data</span>
              </span>
            </button>

          </div>

        </div>
      )}
    </div>
  );
};
