import React, { useEffect, useState } from 'react';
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
  icon: typeof Compass;
  anchor?: string;
  badge?: string | null;
  alert?: boolean;
}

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

  const isHi = language === 'hi';

  const navItems: NavItem[] = [
    { id: 'home', label: isHi ? 'होम' : 'Home', icon: Compass },
    { id: 'find-rides', label: isHi ? 'राइड्स' : 'Rides', icon: Car },
    {
      id: 'gate-pass',
      label: isHi ? 'गेट पास' : 'Gate Pass',
      icon: Clock,
      badge: activeGatePass ? (isHi ? 'सक्रिय' : 'Active') : null,
    },
    { id: 'ride-buddies', label: isHi ? 'साथी' : 'Buddies', icon: Users },
    {
      id: 'live-tracker',
      label: isHi ? 'लाइव मैप' : 'Live Tracker',
      icon: Navigation,
      alert: isSosActive,
    },
    { id: 'guard-portal', label: isHi ? 'गार्ड पोर्टल' : 'Guard Portal', icon: ShieldCheck },
  ];

  const chapterItems: NavItem[] = [
    { id: 'how-it-works', label: 'How it works', icon: Compass, anchor: 'how-it-works' },
    { id: 'scenes', label: 'Scenes', icon: MapPin, anchor: 'scenes' },
    { id: 'communities', label: 'Communities', icon: Users, anchor: 'communities' },
    { id: 'safety', label: 'Safety', icon: ShieldCheck, anchor: 'safety' },
    { id: 'find-rides', label: 'Rides', icon: Car },
    { id: 'gate-pass', label: '15-Min Pass', icon: Clock },
    { id: 'guard-portal', label: 'Guard Portal', icon: ShieldCheck },
    { id: 'live-tracker', label: 'Live Map', icon: Navigation },
  ];

  const mobileNavItems: NavItem[] = [
    ...navItems,
    { id: 'profile', label: 'Profile & Gear', icon: User },
  ];
  const desktopNavItems = activeTab === 'home' ? chapterItems : navItems;
  const menuItems: NavItem[] = activeTab === 'home'
    ? [{ id: 'home', label: isHi ? 'होम' : 'Home', icon: Compass }, ...chapterItems, { id: 'profile', label: 'Profile & Gear', icon: User }]
    : mobileNavItems;

  useEffect(() => {
    if (activeTab !== 'home' || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      entries => entries.forEach(entry => {
        if (entry.isIntersecting) setActiveChapter(entry.target.id);
      }),
      { rootMargin: '-20% 0px -65% 0px', threshold: 0 },
    );
    ['how-it-works', 'scenes', 'communities', 'safety'].forEach(id => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, [activeTab]);

  return (
    <>
      {/* SOS Top Emergency Banner if Active */}
      {isSosActive && (
        <div className="bg-red-600 text-white px-3 sm:px-5 py-2 text-xs sm:text-sm font-semibold sticky top-0 z-50 animate-pulse shadow-md">
          <div className="max-w-[1440px] mx-auto w-full flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5 text-white animate-bounce shrink-0" />
              <span className="truncate">
                <strong>CAMPUS SOS ACTIVE:</strong> Live GPS distress beacon
                broadcasting to Gate 1 Patrol!
              </span>
            </div>
            <button
              type="button"
              onClick={cancelSos}
              className="bg-white text-red-600 px-3 py-1 rounded-full text-xs font-bold hover:bg-red-50 transition-all shadow shrink-0 cursor-pointer"
            >
              Cancel SOS
            </button>
          </div>
        </div>
      )}

      {/* Main Sticky Glassmorphic Navbar */}
      <header className="sticky top-0 z-40 w-full bg-[#FFFFFF]/95 dark:bg-[#111827]/95 backdrop-blur-md border-b border-[#E2E8F0] dark:border-[#1F2937] transition-colors duration-150">
        <div className="max-w-[1440px] w-full mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2">
          {/* ZONE 1 (LEFT): Brand Logo */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2 group text-left cursor-pointer"
            >
              <span className="w-9 h-9 rounded-full bg-[#0F172A] dark:bg-[#1E293B] flex items-center justify-center border border-[#E2E8F0] dark:border-[#334155] shadow-xs group-hover:scale-105 transition-transform shrink-0">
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
                  <circle cx="8" cy="20" r="1.8" stroke="#FFFFFF" strokeWidth="1.6" />
                  <circle cx="16" cy="20" r="1.8" stroke="#FFFFFF" strokeWidth="1.6" />
                </svg>
              </span>
              <div className="flex flex-col whitespace-nowrap leading-tight">
                <span className="font-display font-bold text-base sm:text-lg text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
                  Buggy<span className="text-[#10B981]">Ride</span>
                </span>
                <span className="hidden lg:block text-[10px] text-gray-500 dark:text-gray-400 font-medium">
                  seat khali hai?{' '}
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    × {CAMPUS_CONFIG.universityShortName}
                  </span>
                </span>
              </div>
            </button>
          </div>

          {/* ZONE 2 (CENTER): Compact Desktop Nav Pill */}
          <nav
            aria-label="Primary Navigation"
            className="hidden xl:flex items-center gap-0.5 bg-[#F1F5F9] dark:bg-[#090D16] p-1 rounded-full border border-[#E2E8F0] dark:border-[#1F2937] shrink-0"
          >
            {desktopNavItems.map((item) => {
              const isActive = item.anchor ? activeChapter === item.anchor : activeTab === item.id;
              const Icon = item.icon;
              const activeTone = item.anchor === 'how-it-works'
                ? { text: 'text-amber-700 dark:text-amber-300', icon: 'text-amber-500', pill: 'bg-amber-100 dark:bg-amber-400/15' }
                : item.anchor === 'communities'
                  ? { text: 'text-rose-700 dark:text-rose-300', icon: 'text-rose-500', pill: 'bg-rose-100 dark:bg-rose-400/15' }
                  : { text: 'text-emerald-700 dark:text-emerald-300', icon: 'text-emerald-500', pill: 'bg-emerald-100 dark:bg-emerald-400/15' };
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.anchor) {
                      document.getElementById(item.anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      setActiveChapter(item.anchor);
                    } else {
                      setActiveTab(item.id);
                    }
                  }}
                  className={`relative px-2 py-1 rounded-full text-[10px] font-semibold transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer select-none 2xl:px-2.5 2xl:text-[11px] ${
                    isActive
                      ? `${activeTone.text}`
                      : 'text-gray-600 dark:text-gray-400 hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                  }`}
                >
                  {isActive && (
                    <span className={`absolute inset-0 rounded-full ${activeTone.pill} shadow-xs transition-all duration-200`} />
                  )}
                  <Icon
                    className={`relative z-10 w-3.5 h-3.5 shrink-0 ${
                      isActive ? activeTone.icon : ''
                    }`}
                  />
                  <span className="relative z-10">{item.label}</span>
                  {item.badge && (
                    <span className="relative z-10 px-1.5 py-0.5 rounded-full text-[9px] leading-none font-bold bg-amber-500 text-white animate-pulse">
                      {item.badge}
                    </span>
                  )}
                  {item.alert && (
                    <span className="relative z-10 w-2 h-2 rounded-full bg-red-500 animate-ping" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* ZONE 3 (RIGHT): Theme Switcher + Quick Exit Pass + User/Auth */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Bilingual EN | हिंदी Toggle */}
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              title={isHi ? 'Switch to English' : 'हिंदी में बदलें'}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#E2E8F0] dark:border-[#1F2937] bg-[#F1F5F9] dark:bg-[#090D16] text-[11px] font-bold text-[#0F172A] dark:text-[#F8FAFC] hover:border-emerald-500 transition-all cursor-pointer shrink-0"
            >
              <span className={language === 'en' ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'}>EN</span>
              <span className="text-gray-300 dark:text-gray-700">|</span>
              <span className={language === 'hi' ? 'text-amber-500' : 'text-gray-400'}>हिंदी</span>
            </button>

            {/* 3-Segment Theme Switcher */}
            <div
              role="group"
              aria-label="Theme switcher"
              className="inline-flex items-center rounded-full p-0.5 border border-[#E2E8F0] dark:border-[#1F2937] bg-[#F1F5F9] dark:bg-[#090D16] shrink-0"
            >
              <button
                type="button"
                onClick={() => setThemeMode('light')}
                title="Theme: Light"
                className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  themeMode === 'light'
                    ? 'bg-[#FFFFFF] text-amber-500 shadow-xs'
                    : 'text-gray-500 dark:text-gray-400 hover:text-[#0F172A] dark:hover:text-gray-200'
                }`}
              >
                <Sun className="w-3.5 h-3.5 shrink-0" />
                <span className="sr-only">Light</span>
              </button>

              <button
                type="button"
                onClick={() => setThemeMode('dark')}
                title="Theme: Dark"
                className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  themeMode === 'dark'
                    ? 'bg-[#1E293B] text-indigo-400 shadow-xs'
                    : 'text-gray-500 dark:text-gray-400 hover:text-[#0F172A] dark:hover:text-gray-200'
                }`}
              >
                <Moon className="w-3.5 h-3.5 shrink-0" />
                <span className="sr-only">Dark</span>
              </button>

              <button
                type="button"
                onClick={() => setThemeMode('system')}
                title={`Theme: System (Auto: ${systemDark ? 'Dark' : 'Light'})`}
                className={`relative w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  themeMode === 'system'
                    ? 'bg-[#FFFFFF] dark:bg-[#1E293B] text-emerald-500 shadow-xs ring-1 ring-emerald-500/30'
                    : 'text-gray-500 dark:text-gray-400 hover:text-[#0F172A] dark:hover:text-gray-200'
                }`}
              >
                <Monitor className="w-3.5 h-3.5 shrink-0" />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#10B981] absolute top-1 right-1"
                  aria-hidden="true"
                />
                <span className="sr-only">System</span>
              </button>
            </div>

            {/* Primary ride-search CTA */}
            <button
              type="button"
              onClick={() => setActiveTab('find-rides')}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold text-xs whitespace-nowrap transition-all shadow-xs active:scale-95 cursor-pointer shrink-0"
            >
              <Car className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{isHi ? 'राइड खोजें' : 'Find a ride'}</span>
              <span className="sm:hidden">{isHi ? 'राइड' : 'Rides'}</span>
            </button>

            {/* Auth / User Pill */}
            {!currentUser ? (
              <button
                type="button"
                onClick={() => setActiveTab('auth')}
                aria-label="Login"
                className="px-2 sm:px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold whitespace-nowrap shadow-xs transition-all cursor-pointer shrink-0"
              >
                <span className="hidden sm:inline">Login</span>
                <User className="h-4 w-4 sm:hidden" />
              </button>
            ) : (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  title={`Profile & Gear (${currentUser.name})`}
                  className={`flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full border transition-all bg-[#FFFFFF] dark:bg-[#111827] cursor-pointer shrink-0 ${
                    activeTab === 'profile'
                      ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                      : 'border-[#E2E8F0] dark:border-[#1F2937] hover:border-emerald-500'
                  }`}
                >
                  <img
                    src={currentUser.avatar || user.avatar}
                    alt={currentUser.name}
                    className="w-7 h-7 rounded-full object-cover ring-1 ring-emerald-500 shrink-0"
                  />
                  <div className="hidden 2xl:flex flex-col text-left leading-none pr-0.5">
                    <span className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] whitespace-nowrap">
                      {currentUser.name.split(' ')[0]}
                    </span>
                    <span className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5 whitespace-nowrap">
                      {currentUser.roll}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={logoutUser}
                  title="Sign Out"
                  className="p-1.5 rounded-full border border-[#E2E8F0] dark:border-[#1F2937] text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span className="sr-only">Sign Out</span>
                </button>
              </div>
            )}

            {/* Mobile / Tablet Drawer Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 xl:hidden cursor-pointer shrink-0"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden px-4 pt-3 pb-5 border-t border-[#E2E8F0] dark:border-[#1F2937] bg-[#FFFFFF] dark:bg-[#111827] shadow-xl">
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="mb-3 inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] px-3 py-1.5 text-xs font-bold text-slate-700 dark:border-[#1F2937] dark:text-slate-200 sm:hidden"
            >
              {language === 'en' ? 'EN | हिंदी' : 'हिंदी | EN'}
            </button>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {menuItems.map((item) => {
                const isActive = item.anchor ? activeChapter === item.anchor : activeTab === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.anchor) {
                        document.getElementById(item.anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        setActiveChapter(item.anchor);
                      } else {
                        setActiveTab(item.id);
                      }
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold text-left transition-all cursor-pointer ${
                      isActive
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-gray-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                    {item.badge && (
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] leading-none font-bold bg-amber-500 text-white ml-auto">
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