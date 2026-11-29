import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBuggyRide } from './context/BuggyRideContext';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/ToastAndModals';
import { BuggyPreloader } from './components/BuggyPreloader';

// Pages
import { LandingPage } from './pages/LandingPage';
import { FindAndOfferRides } from './pages/FindAndOfferRides';
import { GatePassPage } from './pages/GatePassPage';
import { GuardPortal } from './pages/GuardPortal';
import { RideBuddies } from './pages/RideBuddies';
import { LiveTrackerSafety } from './pages/LiveTrackerSafety';
import { StudentProfile } from './pages/StudentProfile';
import { AuthPage } from './pages/AuthPage';
import { DemoControlsDrawer } from './components/DemoControlsDrawer';

export const AppContent: React.FC = () => {
  const { activeTab } = useBuggyRide();

  // 3D Campus Preloader (shows once per session, or on Replay Intro)
  const [showLoading, setShowLoading] = useState<boolean>(() => {
    return !sessionStorage.getItem('buggyride_intro_seen');
  });

  useEffect(() => {
    const handleReplay = () => setShowLoading(true);
    window.addEventListener('buggyride:replay-intro', handleReplay);
    return () => window.removeEventListener('buggyride:replay-intro', handleReplay);
  }, []);

  const handleLoadingComplete = () => {
    sessionStorage.setItem('buggyride_intro_seen', 'true');
    setShowLoading(false);
  };

  return (
    <>
      {/* 1. 3D Interactive Campus Preloader */}
      {showLoading && <BuggyPreloader onComplete={handleLoadingComplete} />}

      {/* 2. Ambient Background Mesh Gradient & Floating Orbs */}
      <div 
        className="fixed inset-0 pointer-events-none -z-10 overflow-hidden bg-dot-matrix"
        style={{
          background: 'radial-gradient(ellipse 80% 50% at 20% 10%, rgba(16,185,129,0.08) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 90%, rgba(245,158,11,0.05) 0%, transparent 60%)',
        }}
      >
        {/* Orb 1: 400px circle in Emerald */}
        <div 
          className="fixed top-[10%] left-[15%] w-[400px] h-[400px] rounded-full pointer-events-none filter blur-[80px] animate-orbit-1 -z-10"
          style={{ backgroundColor: 'rgba(16, 185, 129, 0.06)' }}
        />
        {/* Orb 2: 300px circle in Warm Amber */}
        <div 
          className="fixed bottom-[20%] right-[10%] w-[300px] h-[300px] rounded-full pointer-events-none filter blur-[80px] animate-orbit-2 -z-10"
          style={{ backgroundColor: 'rgba(245, 158, 11, 0.04)' }}
        />
      </div>

      {/* Full-viewport AuthPage if selected */}
      {activeTab === 'auth' ? (
        <>
          <AuthPage />
          <ToastContainer />
          <DemoControlsDrawer />
        </>
      ) : (
        <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-[#F8FAFC]/60 dark:bg-[#090D16]/80 text-[#0F172A] dark:text-[#F8FAFC] transition-colors duration-150">
          
          {/* Sticky Global Glassmorphic Top Navbar */}
          <Navbar />

          {/* Main Page Body Container with Framer Motion AnimatePresence */}
          <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.99 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeTab === 'home' && <LandingPage />}
                {activeTab === 'find-rides' && <FindAndOfferRides />}
                {activeTab === 'gate-pass' && <GatePassPage />}
                {activeTab === 'guard-portal' && <GuardPortal />}
                {activeTab === 'ride-buddies' && <RideBuddies />}
                {activeTab === 'live-tracker' && <LiveTrackerSafety />}
                {activeTab === 'profile' && <StudentProfile />}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* Global Toast Container */}
          <ToastContainer />

          {/* Floating "Viva / Evaluator Demo Controls" Drawer */}
          <DemoControlsDrawer />

          {/* Human-built Trust Signals Minimal Footer */}
          <footer className="border-t border-[#E2E8F0] dark:border-[#1F2937] py-6 bg-white/80 dark:bg-[#111827]/80 backdrop-blur-md mt-auto">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">🏍️ BuggyRide v1.0.0</span>
                <span>•</span>
                <span>Amrapali University, Haldwani</span>
              </div>

              <div className="text-center font-medium text-[11px] text-gray-500 dark:text-gray-400">
                Built with care by Kunal, Rakesh, Gaurav, Mayank &amp; Abishek · CSE '26
              </div>

              <div className="flex items-center gap-3 text-[11px]">
                <span>Powered by OSM</span>
                <span>•</span>
                <span>React 19</span>
                <span>•</span>
                <span>Vercel</span>
              </div>
            </div>
          </footer>

        </div>
      )}
    </>
  );
};

export default function App() {
  return <AppContent />;
}
