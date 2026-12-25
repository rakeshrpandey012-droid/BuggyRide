import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useBuggyRide } from '../context/useBuggyRide';
import {
  Sun,
  Moon,
  Monitor,
  ShieldAlert,
  User,
  Menu,
  X,
  Compass,
  Car,
  Clock,
  Users,
  Navigation,
  ShieldCheck,
  LogOut,
  MapPin,
} from 'lucide-react';
import { CAMPUS_CONFIG } from '../config/campusConfig';

interface NavItem {
  id: string;
  label: string;
  shortLabel?: string;
  chapter?: string;
  icon: typeof Compass;
  anchor?: string;
  badge?: string | null;
  alert?: boolean;
}

const DEFAULT_AVATAR =
  '/photos/woman-using-taxi-app-smartphone-vector-illustration-holding-open-interface-shows-map-car-location-icons-445318165.webp';

export const Navbar: React.FC = () => {
  const {
    themeMode,
    systemDark,
    setThemeMode,
    language,
    setLanguage,
    activeTab,
    setActiveTab,
    user,
    currentUser,
    logoutUser,
    activeGatePass,
    isSosActive,
    cancelSos,
  } = useBuggyRide();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeChapter, setActiveChapter] = useState('how-it-works');
  const pendingAnchor = useRef<string | null>(null);
  const [avatarBroken, setAvatarBroken] = useState(false);

  const isHi = language === 'hi';

  const navItems: NavItem[] = [
    { id: 'home', label: isHi ? 'होम' : 'Home', icon: Compass },
    { id: 'find-rides', chapter: '01', label: isHi ? 'राइड्स' : 'Rides', icon: Car },
    {
      id: 'gate-pass',
      chapter: '02',
      label: isHi ? 'गेट पास' : 'Gate Pass',
      icon: Clock,
      badge: activeGatePass ? (isHi ? 'सक्रिय' : 'Active') : null,
    },
    { id: 'ride-buddies', chapter: '03', label: isHi ? 'साथी' : 'Buddies', icon: Users },
    {
      id: 'live-tracker',
      chapter: '04',
      label: isHi ? 'लाइव मैप' : 'Live Map',
      icon: Navigation,
      alert: isSosActive,
    },
    {
      id: 'guard-portal',
      chapter: '05',
      label: isHi ? 'गार्ड पोर्टल' : 'Guard Portal',
      icon: ShieldCheck,
    },
  ];

  const chapterItems: NavItem[] = [
    {
      id: 'how-it-works',
      label: isHi ? 'कैसे काम करता है' : 'How it works',
      shortLabel: isHi ? 'कैसे' : 'Guide',
      icon: Compass,
      anchor: 'how-it-works',
    },
    {
      id: 'scenes',
      label: isHi ? 'दृश्य' : 'Scenes',
      icon: MapPin,
      anchor: 'scenes',
    },
    {
      id: 'communities',
      label: isHi ? 'समुदाय' : 'Communities',
      shortLabel: isHi ? 'समुदाय' : 'Circles',
      icon: Users,
      anchor: 'communities',
    },
    {
      id: 'safety',
      label: isHi ? 'सुरक्षा' : 'Safety',
      icon: ShieldCheck,
      anchor: 'safety',
    },
    { id: 'find-rides', chapter: '01', label: isHi ? 'राइड्स' : 'Rides', icon: Car },
    {
      id: 'gate-pass',
      chapter: '02',
      label: isHi ? '15-मिनट पास' : '15-Min Pass',
      shortLabel: isHi ? 'पास' : 'Pass',
      icon: Clock,
    },
    {
      id: 'guard-portal',
      chapter: '05',
      label: isHi ? 'गार्ड पोर्टल' : 'Guard Portal',
      shortLabel: isHi ? 'गार्ड' : 'Guard',
      icon: ShieldCheck,
    },
    {
      id: 'live-tracker',
      chapter: '04',
      label: isHi ? 'लाइव मैप' : 'Live Map',
      shortLabel: isHi ? 'मैप' : 'Map',
      icon: Navigation,
    },
  ];

  const mobileNavItems: NavItem[] = [
    ...navItems,
    { id: 'profile', chapter: '06', label: isHi ? 'प्रोफ़ाइल और गियर' : 'Profile & Gear', icon: User },
  ];
  const desktopNavItems = activeTab === 'home' ? chapterItems : navItems;
  const menuItems: NavItem[] =
    activeTab === 'home'
      ? [
          { id: 'home', label: isHi ? 'होम' : 'Home', icon: Compass },
          ...chapterItems,
          { id: 'profile', chapter: '06', label: isHi ? 'प्रोफ़ाइल और गियर' : 'Profile & Gear', icon: User },
        ]
      : mobileNavItems;

  const navigateToAnchor = (anchorId: string) => {
    setActiveChapter(anchorId);
    if (activeTab !== 'home') {
      pendingAnchor.current = anchorId;
      setActiveTab('home');
      return;
    }
    document
      .getElementById(anchorId)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    if (activeTab !== 'home' || !pendingAnchor.current) return;
    const targetId = pendingAnchor.current;
    pendingAnchor.current = null;
    const frame = window.requestAnimationFrame(() => {
      document
        .getElementById(targetId)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== 'home' || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveChapter(entry.target.id);
        }),
      { rootMargin: '-20% 0px -65% 0px', threshold: 0 }
    );
    ['how-it-works', 'scenes', 'communities', 'safety'].forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, [activeTab]);

  const resolvedAvatar = avatarBroken
    ? DEFAULT_AVATAR
    : currentUser?.avatar || user.avatar || DEFAULT_AVATAR;

  return (
    <>
      {isSosActive && (
        <div className="sticky top-0 z-50 animate-pulse bg-red-600 px-3 py-2 text-xs font-semibold text-white shadow-md sm:px-5 sm:text-sm">
          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 animate-bounce text-white sm:h-5 sm:w-5" />
              <span className="truncate">
                <strong className="font-mono uppercase tracking-wider">CAMPUS SOS ACTIVE:</strong>{' '}
                Live GPS distress beacon broadcasting to Gate 1 Patrol!
              </span>
            </div>
            <button
              type="button"
              onClick={cancelSos}
              className="shrink-0 cursor-pointer rounded-full bg-white px-3.5 py-1 text-xs font-bold text-red-600 shadow transition-colors hover:bg-red-50"
            >
              Cancel SOS
            </button>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-[#FAF7F0]/95 backdrop-blur-xl transition-colors duration-150 dark:border-white/10 dark:bg-[#090D16]/95">
        <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-5">
          {/* ZONE 1 (LEFT): Brand Logo */}
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="group flex cursor-pointer items-center gap-2 text-left"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-[#0F172A] shadow-sm transition-transform group-hover:-rotate-6 group-active:scale-95 dark:border-emerald-400/20 dark:bg-[#111827]">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M12 2C8.69 2 6 4.69 6 8C6 12.5 12 19 12 19C12 19 18 12.5 18 8C18 4.69 15.31 2 12 2Z"
                    stroke="#10B981"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="12" cy="8" r="2.2" fill="#10B981" />
                  <circle
                    cx="8"
                    cy="20"
                    r="1.8"
                    stroke="#FFFFFF"
                    strokeWidth="1.6"
                  />
                  <circle
                    cx="16"
                    cy="20"
                    r="1.8"
                    stroke="#FFFFFF"
                    strokeWidth="1.6"
                  />
                </svg>
              </span>
              <div className="flex flex-col whitespace-nowrap leading-tight">
                <span className="font-display text-base font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                  Buggy<span className="text-[#10B981]">Ride</span>
                </span>
                <span className="hidden text-[9.5px] font-medium text-slate-500 dark:text-slate-400 2xl:block">
                  seat khali hai?{' '}
                  <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                    × {CAMPUS_CONFIG.universityShortName}
                  </span>
                </span>
              </div>
            </button>
          </div>

          {/* ZONE 2 (CENTER): Editorial Chapter Nav Pill (Fully Visible on Desktop) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden min-w-0 items-center gap-0.5 rounded-full border border-slate-200/80 bg-white/90 p-1 shadow-xs backdrop-blur-md dark:border-white/10 dark:bg-[#111827]/95 lg:flex"
          >
            {desktopNavItems.map((item) => {
              const isActive = item.anchor
                ? activeChapter === item.anchor
                : activeTab === item.id;
              const Icon = item.icon;
              const activeTone =
                item.anchor === 'how-it-works'
                  ? {
                      text: 'text-amber-800 dark:text-amber-300',
                      icon: 'text-amber-500',
                      pill: 'bg-amber-100/90 dark:bg-amber-400/15 ring-1 ring-amber-500/20',
                    }
                  : item.anchor === 'communities'
                    ? {
                        text: 'text-rose-800 dark:text-rose-300',
                        icon: 'text-rose-500',
                        pill: 'bg-rose-100/90 dark:bg-rose-400/15 ring-1 ring-rose-500/20',
                      }
                    : {
                        text: 'text-emerald-800 dark:text-emerald-300',
                        icon: 'text-emerald-500',
                        pill: 'bg-emerald-100/90 dark:bg-emerald-400/15 ring-1 ring-emerald-500/25',
                      };
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    if (item.anchor) {
                      navigateToAnchor(item.anchor);
                    } else {
                      setActiveTab(item.id);
                    }
                  }}
                  className={`relative flex cursor-pointer select-none items-center gap-1 whitespace-nowrap rounded-full px-2 py-1.5 text-[11px] font-semibold transition-colors xl:px-2.5 ${
                    isActive
                      ? activeTone.text
                      : 'text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-[#F8FAFC]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className={`absolute inset-0 rounded-full ${activeTone.pill}`}
                    />
                  )}
                  {item.chapter && (
                    <span
                      className={`relative z-10 hidden font-mono text-[9px] font-bold tracking-wider 2xl:inline ${
                        isActive
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {item.chapter}
                    </span>
                  )}
                  <Icon
                    className={`relative z-10 h-3.5 w-3.5 shrink-0 ${
                      isActive ? activeTone.icon : ''
                    }`}
                  />
                  <span className="relative z-10 hidden xl:inline">{item.label}</span>
                  <span className="relative z-10 xl:hidden">{item.shortLabel || item.label}</span>
                  {item.badge && (
                    <span className="relative z-10 animate-pulse rounded-full bg-amber-500 px-1.5 py-0.5 text-[9px] font-bold leading-none text-slate-950">
                      {item.badge}
                    </span>
                  )}
                  {item.alert && (
                    <span className="relative z-10 h-2 w-2 animate-ping rounded-full bg-red-500" />
                  )}
                </motion.button>
              );
            })}
          </nav>

          {/* ZONE 3 (RIGHT): Language + Theme Switcher + Ride CTA + User/Auth */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              title={isHi ? 'Switch to English' : 'हिंदी में बदलें'}
              className="hidden shrink-0 cursor-pointer items-center gap-1 rounded-full border border-slate-200/80 bg-white/90 px-2 py-1 text-[10.5px] font-bold text-[#0F172A] transition-colors hover:border-emerald-500 dark:border-white/10 dark:bg-[#111827] dark:text-[#F8FAFC] sm:inline-flex"
            >
              <span
                className={
                  language === 'en'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-400'
                }
              >
                EN
              </span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span
                className={
                  language === 'hi' ? 'text-amber-500' : 'text-slate-400'
                }
              >
                हिंदी
              </span>
            </button>

            <div
              role="group"
              aria-label="Theme switcher"
              className="inline-flex shrink-0 items-center rounded-full border border-slate-200/80 bg-white/90 p-0.5 dark:border-white/10 dark:bg-[#111827]"
            >
              <button
                type="button"
                onClick={() => setThemeMode('light')}
                title="Theme: Light"
                className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-full transition-all ${
                  themeMode === 'light'
                    ? 'bg-slate-900 text-amber-400 shadow-xs'
                    : 'text-slate-500 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Sun className="h-3.5 w-3.5 shrink-0" />
                <span className="sr-only">Light</span>
              </button>

              <button
                type="button"
                onClick={() => setThemeMode('dark')}
                title="Theme: Dark"
                className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-full transition-all ${
                  themeMode === 'dark'
                    ? 'bg-[#1E293B] text-indigo-400 shadow-xs'
                    : 'text-slate-500 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Moon className="h-3.5 w-3.5 shrink-0" />
                <span className="sr-only">Dark</span>
              </button>

              <button
                type="button"
                onClick={() => setThemeMode('system')}
                title={`Theme: System (Auto: ${systemDark ? 'Dark' : 'Light'})`}
                className={`relative flex h-6 w-6 cursor-pointer items-center justify-center rounded-full transition-all ${
                  themeMode === 'system'
                    ? 'bg-slate-900 text-emerald-400 shadow-xs ring-1 ring-emerald-500/30 dark:bg-[#1E293B]'
                    : 'text-slate-500 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Monitor className="h-3.5 w-3.5 shrink-0" />
                <span
                  className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#10B981]"
                  aria-hidden="true"
                />
                <span className="sr-only">System</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('find-rides')}
              className="btn-shimmer hidden shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 shadow-sm shadow-emerald-500/20 transition-all hover:bg-emerald-400 active:scale-95 sm:inline-flex"
            >
              <Car className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden md:inline">{isHi ? 'राइड खोजें' : 'Ride'}</span>
            </button>

            {!currentUser ? (
              <button
                type="button"
                onClick={() => setActiveTab('auth')}
                aria-label="Login"
                className="shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0F172A] shadow-xs transition-all hover:border-emerald-500 hover:text-emerald-600 dark:border-white/10 dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:border-emerald-400 dark:hover:text-emerald-400"
              >
                <span className="hidden sm:inline">Sign In</span>
                <User className="h-4 w-4 sm:hidden" />
              </button>
            ) : (
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  title={`Profile & Gear (${currentUser.name})`}
                  className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border bg-white p-0.5 transition-all dark:bg-[#111827] ${
                    activeTab === 'profile'
                      ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 hover:border-emerald-500 dark:border-white/10'
                  }`}
                >
                  <img
                    src={resolvedAvatar}
                    alt={currentUser.name}
                    onError={() => setAvatarBroken(true)}
                    className="h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-emerald-500"
                  />
                </button>

                <button
                  type="button"
                  onClick={logoutUser}
                  title="Sign Out"
                  className="shrink-0 cursor-pointer rounded-full border border-slate-200 p-1.5 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:border-white/10 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                >
                  <LogOut className="h-3.5 w-3.5 shrink-0" />
                  <span className="sr-only">Sign Out</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="shrink-0 cursor-pointer rounded-xl p-1.5 text-slate-600 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-white/10 lg:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Editorial Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200/80 bg-[#FAF7F0]/95 px-4 pb-5 pt-3 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-[#090D16]/95 lg:hidden">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-600 dark:text-emerald-400">
                Campus Mobility Chapters
              </span>
              <button
                type="button"
                onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700 dark:border-white/10 dark:bg-[#111827] dark:text-slate-200 sm:hidden"
              >
                {language === 'en' ? 'EN | हिंदी' : 'हिंदी | EN'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {menuItems.map((item) => {
                const isActive = item.anchor
                  ? activeChapter === item.anchor
                  : activeTab === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.anchor) {
                        navigateToAnchor(item.anchor);
                      } else {
                        setActiveTab(item.id);
                      }
                      setMobileMenuOpen(false);
                    }}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border p-2.5 text-left text-xs font-semibold transition-all ${
                      isActive
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                        : 'border-slate-200/70 bg-white/70 text-slate-700 hover:border-emerald-500/30 dark:border-white/10 dark:bg-[#111827]/70 dark:text-slate-300'
                    }`}
                  >
                    {item.chapter && (
                      <span className="font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        {item.chapter}
                      </span>
                    )}
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                    {item.badge && (
                      <span className="ml-auto rounded-full bg-amber-500 px-1.5 py-0.5 text-[9px] font-bold leading-none text-slate-950">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>
    </>
  );
};