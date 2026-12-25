import React from 'react';
import { motion } from 'framer-motion';
import { Car, Clock, Navigation, ShieldCheck, Users, User, LogIn } from 'lucide-react';
import { useBuggyRide } from '../context/useBuggyRide';
import { getTranslations } from '../utils/i18n';

export const MobileBottomNav: React.FC = () => {
  const { activeTab, setActiveTab, activeGatePass, isSosActive, language } = useBuggyRide();
  const t = getTranslations(language);

  const items = [
    { id: 'find-rides', chapter: '01', label: t.nav.rides, icon: Car },
    { id: 'gate-pass', chapter: '02', label: t.nav.gatePass, icon: Clock, badge: !!activeGatePass },
    { id: 'ride-buddies', chapter: '03', label: t.nav.buddies, icon: Users },
    { id: 'live-tracker', chapter: '04', label: t.nav.liveMap, icon: Navigation, alert: isSosActive },
    { id: 'guard-portal', chapter: '05', label: t.nav.guardPortal.split(' ')[0], icon: ShieldCheck },
    { id: 'profile', chapter: '06', label: t.nav.profile.split(' ')[0], icon: User },
    { id: 'auth', chapter: '00', label: t.nav.auth, icon: LogIn },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-[#FAF7F0]/90 px-2 pb-[max(0.45rem,env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-10px_30px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-[#0B1120]/95 lg:hidden"
    >
      <div className="mx-auto grid max-w-xl grid-cols-7 gap-0.5">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex min-w-0 cursor-pointer flex-col items-center justify-center rounded-xl py-1.5 transition-colors ${
                isActive
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-emerald-500/15 ring-1 ring-emerald-500/30 dark:bg-emerald-500/15"
                />
              )}
              <div className="relative">
                <Icon className={`h-4 w-4 sm:h-5 sm:w-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                {item.badge && (
                  <span className="absolute -right-1 -top-0.5 h-2 w-2 animate-ping rounded-full bg-amber-500" />
                )}
                {item.alert && (
                  <span className="absolute -right-1 -top-0.5 h-2 w-2 animate-ping rounded-full bg-red-500" />
                )}
              </div>
              <span className="relative z-10 mt-0.5 truncate text-[8px] font-bold leading-none sm:text-[10px]">
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
};