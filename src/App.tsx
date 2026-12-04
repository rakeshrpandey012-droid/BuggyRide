import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { useBuggyRide } from './context/BuggyRideContext';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/ToastAndModals';
import { BuggyPreloader } from './components/BuggyPreloader';
import { MobileBottomNav } from './components/MobileBottomNav';
import { DemoControlsDrawer } from './components/DemoControlsDrawer';
import { PageSkeleton } from './components/PageSkeleton';
import { LegalSupportModal, type LegalModalType } from './components/LegalSupportModals';
import { isDemoModeEnabled } from './utils/demoMode';

const LandingPage = lazy(() => import('./pages/LandingPage').then(module => ({ default: module.LandingPage })));
const FindAndOfferRides = lazy(() => import('./pages/FindAndOfferRides').then(module => ({ default: module.FindAndOfferRides })));
const GatePassPage = lazy(() => import('./pages/GatePassPage').then(module => ({ default: module.GatePassPage })));
const GuardPortal = lazy(() => import('./pages/GuardPortal').then(module => ({ default: module.GuardPortal })));
const RideBuddies = lazy(() => import('./pages/RideBuddies').then(module => ({ default: module.RideBuddies })));
const LiveTrackerSafety = lazy(() => import('./pages/LiveTrackerSafety').then(module => ({ default: module.LiveTrackerSafety })));
const StudentProfile = lazy(() => import('./pages/StudentProfile').then(module => ({ default: module.StudentProfile })));
const AuthPage = lazy(() => import('./pages/AuthPage').then(module => ({ default: module.AuthPage })));

export const AppContent: React.FC = () => {
  const { activeTab, isHydrating } = useBuggyRide();
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);
  const demoEnabled = isDemoModeEnabled();

  // 3D Campus Preloader (shows once per session, or on Replay Intro)
  const [showLoading, setShowLoading] = useState<boolean>(() => {
    try {
      return !window.sessionStorage.getItem('buggyride_intro_seen');
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handleReplay = () => setShowLoading(true);
    window.addEventListener('buggyride:replay-intro', handleReplay);
    return () => window.removeEventListener('buggyride:replay-intro', handleReplay);
  }, []);

  const handleLoadingComplete = useCallback(() => {
    try {
      window.sessionStorage.setItem('buggyride_intro_seen', 'true');
    } catch {
      // The intro is optional when storage is disabled.
    }
    setShowLoading(false);
  }, []);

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
          <Suspense fallback={<PageSkeleton />}>
            <div className="animate-page-enter">
              <AuthPage />
            </div>
          </Suspense>
          <ToastContainer />
          {demoEnabled && <DemoControlsDrawer />}
        </>
      ) : (
        <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-[#F8FAFC]/60 dark:bg-[#090D16]/80 text-[#0F172A] dark:text-[#F8FAFC] transition-colors duration-150">
          
          {/* Sticky Global Glassmorphic Top Navbar */}
          <Navbar />

          {/* Main Page Body Container with Crisp 320ms Page Enter & Mobile Bottom Clearance */}
          <main className="flex-1 max-w-[1440px] w-full mx-auto px-3.5 sm:px-6 pt-5 sm:pt-8 pb-24 xl:pb-10">
            <Suspense fallback={<PageSkeleton />}>
              {isHydrating ? (
                <PageSkeleton />
              ) : (
                <div key={activeTab} className="animate-page-enter">
                  {activeTab === 'home' && <LandingPage />}
                  {activeTab === 'find-rides' && <FindAndOfferRides />}
                  {activeTab === 'gate-pass' && <GatePassPage />}
                  {activeTab === 'guard-portal' && <GuardPortal />}
                  {activeTab === 'ride-buddies' && <RideBuddies />}
                  {activeTab === 'live-tracker' && <LiveTrackerSafety />}
                  {activeTab === 'profile' && <StudentProfile />}
                </div>
              )}
            </Suspense>
          </main>

          {/* Mobile Glassmorphic Bottom Navigation Bar */}
          <MobileBottomNav />

          {/* Global Toast Container */}
          <ToastContainer />

          {/* Floating "Viva / Evaluator Demo Controls" Drawer (gated by demo flag) */}
          {demoEnabled && <DemoControlsDrawer />}

          <LegalSupportModal type={legalModal} onClose={() => setLegalModal(null)} />

          {/* Human-built Trust Signals & Legal Footer */}
          <footer className="border-t border-[#E2E8F0] dark:border-[#1F2937] py-6 bg-white/80 dark:bg-[#111827]/80 backdrop-blur-md mt-auto">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">🏍️ BuggyRide v1.0.0</span>
                <span>•</span>
                <span>Amrapali University, Haldwani</span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-medium">
                <button type="button" onClick={() => setLegalModal('terms')} className="hover:text-emerald-600 cursor-pointer">
                  Terms of Service
                </button>
                <span>•</span>
                <button type="button" onClick={() => setLegalModal('privacy')} className="hover:text-emerald-600 cursor-pointer">
                  Privacy Policy
                </button>
                <span>•</span>
                <button type="button" onClick={() => setLegalModal('refund')} className="hover:text-emerald-600 cursor-pointer">
                  Cancellation &amp; Refund
                </button>
                <span>•</span>
                <button type="button" onClick={() => setLegalModal('support')} className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline cursor-pointer">
                  24/7 Safety Support
                </button>
              </div>

              <div className="flex items-center gap-3 text-[11px]">
                <span>OSM</span>
                <span>•</span>
                <span>Supabase</span>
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
