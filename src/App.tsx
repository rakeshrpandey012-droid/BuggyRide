import React from 'react';
import { useBuggyRide } from './context/BuggyRideContext';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/ToastAndModals';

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
  const { activeTab, setActiveTab } = useBuggyRide();

  // If activeTab is 'auth', render full-viewport AuthPage without global header/footer
  if (activeTab === 'auth') {
    return (
      <>
        <AuthPage />
        <ToastContainer />
        <DemoControlsDrawer />
      </>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-[#F8FAFC] dark:bg-[#090D16] text-[#0F172A] dark:text-[#F8FAFC] transition-colors duration-150">
      
      {/* Sticky Global Glassmorphic Top Navbar */}
      <Navbar />

      {/* Main Page Body Container */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {activeTab === 'home' && <LandingPage />}
        {activeTab === 'find-rides' && <FindAndOfferRides />}
        {activeTab === 'gate-pass' && <GatePassPage />}
        {activeTab === 'guard-portal' && <GuardPortal />}
        {activeTab === 'ride-buddies' && <RideBuddies />}
        {activeTab === 'live-tracker' && <LiveTrackerSafety />}
        {activeTab === 'profile' && <StudentProfile />}
      </main>

      {/* Global Toast Container */}
      <ToastContainer />

      {/* MODULE 7: Floating "Viva / Evaluator Demo Controls" Drawer */}
      <DemoControlsDrawer />

      {/* Footer */}
      <footer className="border-t border-[#E2E8F0] dark:border-[#1F2937] py-6 bg-white dark:bg-[#111827] mt-auto">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">BuggyRide Campus Mobility</span>
            <span>&bull;</span>
            <span>Zero-Hassle College Transit &amp; 15-Minute Gate Security</span>
          </div>

          <div className="flex items-center gap-4">
            <button onClick={() => setActiveTab('gate-pass')} className="hover:text-emerald-500 transition-colors cursor-pointer">
              Gate Pass
            </button>
            <button onClick={() => setActiveTab('guard-portal')} className="hover:text-emerald-500 transition-colors cursor-pointer">
              Security Portal
            </button>
            <button onClick={() => setActiveTab('live-tracker')} className="hover:text-emerald-500 transition-colors cursor-pointer">
              Campus SOS
            </button>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default function App() {
  return <AppContent />;
}
