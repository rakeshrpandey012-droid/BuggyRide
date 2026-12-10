import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useBuggyRide } from './context/useBuggyRide';
import { Navbar } from './components/Navbar';
import { ScrollProgress } from './components/ScrollProgress';
import { ToastContainer } from './components/ToastAndModals';
import { BuggyPreloader } from './components/BuggyPreloader';
import { MobileBottomNav } from './components/MobileBottomNav';
import { DemoControlsDrawer } from './components/DemoControlsDrawer';
import { PageSkeleton } from './components/PageSkeleton';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LegalSupportModal, type LegalModalType } from './components/LegalSupportModals';
import { isDemoModeEnabled } from './utils/demoMode';
import { Download, ShieldCheck, Sparkles, WifiOff, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const LandingPage = lazy(() =>
  import('./pages/LandingPage').then((module) => ({ default: module.LandingPage }))
);
const FindAndOfferRides = lazy(() =>
  import('./pages/FindAndOfferRides').then((module) => ({
    default: module.FindAndOfferRides,
  }))
);
const GatePassPage = lazy(() =>
  import('./pages/GatePassPage').then((module) => ({ default: module.GatePassPage }))
);
const GuardPortal = lazy(() =>
  import('./pages/GuardPortal').then((module) => ({ default: module.GuardPortal }))
);
const RideBuddies = lazy(() =>
  import('./pages/RideBuddies').then((module) => ({ default: module.RideBuddies }))
);
const LiveTrackerSafety = lazy(() =>
  import('./pages/LiveTrackerSafety').then((module) => ({
    default: module.LiveTrackerSafety,
  }))
);
const StudentProfile = lazy(() =>
  import('./pages/StudentProfile').then((module) => ({
    default: module.StudentProfile,
  }))
);
const AuthPage = lazy(() =>
  import('./pages/AuthPage').then((module) => ({ default: module.AuthPage }))
);
const ResetPasswordPage = lazy(() =>
  import('./pages/ResetPasswordPage').then((module) => ({
    default: module.ResetPasswordPage,
  }))
);

/** Pages that need a signed-in campus account. */
const PROTECTED_TABS = new Set([
  'find-rides',
  'gate-pass',
  'guard-portal',
  'ride-buddies',
  'live-tracker',
  'profile',
]);

export const AppContent: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    isHydrating,
    addToast,
    isAuthenticated,
    isAuthReady,
    currentUser,
  } = useBuggyRide();
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);
  const demoEnabled = isDemoModeEnabled();
  const [isOnline, setIsOnline] = useState(
    () => typeof navigator === 'undefined' || navigator.onLine
  );
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(
    null
  );
  const [sessionCount] = useState(() => {
    try {
      const previousCount = Number(
        window.localStorage.getItem('buggyride_session_count') || '0'
      );
      return Number.isFinite(previousCount) ? previousCount + 1 : 1;
    } catch {
      return 1;
    }
  });
  const [installBannerDismissed, setInstallBannerDismissed] = useState(() => {
    try {
      return (
        window.localStorage.getItem('buggyride_install_banner_dismissed') === 'true'
      );
    } catch {
      return false;
    }
  });
  const [isInstalled, setIsInstalled] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(display-mode: standalone)').matches
  );
  const sessionCounted = useRef(false);
  const touchStartY = useRef<number | null>(null);

  const [showLoading, setShowLoading] = useState<boolean>(() => {
    try {
      return !window.sessionStorage.getItem('buggyride_intro_seen');
    } catch {
      return false;
    }
  });

  // Send signed-out visitors to the sign-in screen, and signed-in visitors
  // away from it. This runs after the stored session has been checked once.
  useEffect(() => {
    if (!isAuthReady) return;
    if (!isAuthenticated && PROTECTED_TABS.has(activeTab)) {
      addToast('Please sign in to open that page.', 'info');
      setActiveTab('auth');
      return;
    }
    if (isAuthenticated && activeTab === 'auth') {
      setActiveTab(currentUser?.role === 'guard' ? 'guard-portal' : 'find-rides');
    }
  }, [activeTab, isAuthenticated, isAuthReady, currentUser?.role, setActiveTab, addToast]);

  useEffect(() => {
    const handleReplay = () => setShowLoading(true);
    window.addEventListener('buggyride:replay-intro', handleReplay);
    return () => window.removeEventListener('buggyride:replay-intro', handleReplay);
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);
    if (!sessionCounted.current) {
      sessionCounted.current = true;
      try {
        window.localStorage.setItem('buggyride_session_count', String(sessionCount));
      } catch (error) {
        console.warn('Unable to save BuggyRide install prompt preferences.', error);
      }
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, [sessionCount]);

  const dismissInstallBanner = () => {
    setInstallBannerDismissed(true);
    try {
      window.localStorage.setItem('buggyride_install_banner_dismissed', 'true');
    } catch (error) {
      console.warn('Unable to save BuggyRide install prompt preferences.', error);
    }
  };

  const handleInstall = async () => {
    if (!installPrompt) {
      dismissInstallBanner();
      return;
    }

    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      setInstallPrompt(null);
      if (choice.outcome === 'accepted') dismissInstallBanner();
    } catch (error) {
      console.error('Unable to open the BuggyRide install prompt.', error);
      addToast(
        'Use your browser menu to add BuggyRide to your home screen.',
        'warning'
      );
    }
  };

  const handleLoadingComplete = useCallback(() => {
    try {
      window.sessionStorage.setItem('buggyride_intro_seen', 'true');
    } catch {
      // The intro is optional when storage is disabled.
    }
    setShowLoading(false);
  }, []);

  const handleRecoverTab = useCallback(() => {
    setActiveTab('home');
  }, [setActiveTab]);

  return (
    <>
      {showLoading && <BuggyPreloader onComplete={handleLoadingComplete} />}

      {/* Offline & PWA Install Floating Cards */}
      <div
        className="pointer-events-none fixed inset-x-3 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-[70] flex flex-col gap-2 sm:inset-x-auto sm:right-6 sm:w-96 lg:bottom-6"
        aria-live="polite"
      >
        {!isOnline && (
          <div className="animate-banner-enter pointer-events-auto flex items-center gap-3 rounded-2xl border border-amber-400/30 bg-[#0B1120]/95 px-4 py-3 text-white shadow-2xl backdrop-blur-xl">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
              <WifiOff className="h-4 w-4" />
            </span>
            <span className="min-w-0 text-xs leading-relaxed">
              <strong className="block text-sm text-amber-200">
                You&apos;re offline
              </strong>
              Your passes and ride details stay saved on this device.
            </span>
          </div>
        )}
        {sessionCount >= 2 &&
          !installBannerDismissed &&
          !isInstalled &&
          activeTab !== 'auth' &&
          activeTab !== 'reset-password' && (
          <div
            className="animate-banner-enter pointer-events-auto flex items-center gap-3 rounded-2xl border border-emerald-400/30 bg-[#0B1120]/95 px-4 py-3 text-white shadow-2xl backdrop-blur-xl"
            onTouchStart={(event) => {
              touchStartY.current = event.touches[0]?.clientY ?? null;
            }}
            onTouchEnd={(event) => {
              const startY = touchStartY.current;
              const endY = event.changedTouches[0]?.clientY;
              touchStartY.current = null;
              if (startY !== null && endY !== undefined && endY - startY > 50) {
                dismissInstallBanner();
              }
            }}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
              <Download className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1 text-xs leading-relaxed">
              <strong className="block text-sm text-emerald-200">
                Take BuggyRide with you
              </strong>
              {installPrompt
                ? 'Add it to your home screen for instant gate passes.'
                : 'Use your browser menu to add it to your home screen.'}
            </span>
            <button
              type="button"
              onClick={handleInstall}
              className="btn-shimmer shrink-0 cursor-pointer rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              {installPrompt ? 'Install' : 'Got it'}
            </button>
            <button
              type="button"
              onClick={dismissInstallBanner}
              aria-label="Dismiss install prompt"
              className="shrink-0 cursor-pointer rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Quiet ruled paper backdrop */}
      <div className="bg-paper-grain pointer-events-none fixed inset-0 -z-10" aria-hidden="true" />

      {activeTab === 'auth' || activeTab === 'reset-password' ? (
        <>
          <ErrorBoundary onReset={handleRecoverTab}>
            <Suspense fallback={<PageSkeleton />}>
              <div className="animate-page-enter pb-24 lg:pb-0">
                {activeTab === 'reset-password' ? <ResetPasswordPage /> : <AuthPage />}
              </div>
            </Suspense>
          </ErrorBoundary>
          <MobileBottomNav />
          <ToastContainer />
          {demoEnabled && <DemoControlsDrawer />}
        </>
      ) : (
        <div className="theme-surface-transition flex min-h-screen w-full flex-col overflow-x-clip bg-[#FAF7F0]/85 text-[#111827] dark:bg-[#090D16]/90 dark:text-[#F8FAFC]">
          <ScrollProgress />
          <Navbar />

          <main className="mx-auto w-full max-w-[1440px] flex-1 px-3.5 pb-24 pt-5 sm:px-6 sm:pt-8 lg:pb-12">
            <ErrorBoundary key={activeTab} onReset={handleRecoverTab}>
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
            </ErrorBoundary>
          </main>

          <MobileBottomNav />
          <ToastContainer />
          {demoEnabled && <DemoControlsDrawer />}
          <LegalSupportModal type={legalModal} onClose={() => setLegalModal(null)} />

          {/* Editorial Colophon Footer */}
          <footer className="mt-auto border-t border-slate-200/80 bg-white/80 py-7 backdrop-blur-xl dark:border-white/10 dark:bg-[#0B1120]/90">
            <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="inline-flex items-center gap-1.5 font-display font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                  BuggyRide v1.0.0
                </span>
                <span>•</span>
                <span>Amrapali University, Haldwani</span>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(new CustomEvent('buggyride:replay-intro'))
                  }
                  className="ml-1 cursor-pointer rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
                >
                  Replay Intro
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-medium">
                <button
                  type="button"
                  onClick={() => setLegalModal('terms')}
                  className="cursor-pointer transition-colors hover:text-emerald-600 dark:hover:text-emerald-400"
                >
                  Terms of Service
                </button>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => setLegalModal('privacy')}
                  className="cursor-pointer transition-colors hover:text-emerald-600 dark:hover:text-emerald-400"
                >
                  Privacy Policy
                </button>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => setLegalModal('refund')}
                  className="cursor-pointer transition-colors hover:text-emerald-600 dark:hover:text-emerald-400"
                >
                  Cancellation &amp; Refund
                </button>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => setLegalModal('support')}
                  className="inline-flex cursor-pointer items-center gap-1 font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  24/7 Safety Support
                </button>
              </div>

              <div className="flex items-center gap-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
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