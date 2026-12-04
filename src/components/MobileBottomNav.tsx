import React from 'react';
import { Car, Clock, Navigation, ShieldCheck, Users, User, LogIn } from 'lucide-react';
import { useBuggyRide } from '../context/useBuggyRide';
import { getTranslations } from '../utils/i18n';

export const MobileBottomNav: React.FC = () => {
  const { activeTab, setActiveTab, activeGatePass, isSosActive, language } = useBuggyRide();
  const t = getTranslations(language);

  const items = [
    { id: 'find-rides', label: t.nav.rides, icon: Car },
    { id: 'gate-pass', label: t.nav.gatePass, icon: Clock, badge: !!activeGatePass },
    { id: 'guard-portal', label: t.nav.guardPortal.split(' ')[0], icon: ShieldCheck },
    { id: 'ride-buddies', label: t.nav.buddies, icon: Users },
    { id: 'live-tracker', label: t.nav.liveMap, icon: Navigation, alert: isSosActive },
    { id: 'profile', label: t.nav.profile.split(' ')[0], icon: User },
    { id: 'auth', label: t.nav.auth, icon: LogIn },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/90 dark:bg-[#111827]/95 backdrop-blur-lg border-t border-[#E2E8F0] dark:border-slate-800 px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(0,0,0,0.08)]"
    >
      <div className="mx-auto grid max-w-xl grid-cols-7 gap-0.5">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative flex min-w-0 flex-col items-center justify-center rounded-xl py-1.5 transition-all active:scale-95 cursor-pointer ${
                isActive
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50/80 dark:bg-emerald-950/50'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              <div className="relative">
                <Icon className={`h-4 w-4 sm:h-5 sm:w-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                {item.badge && (
                  <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                )}
                {item.alert && (
                  <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-red-500 animate-ping" />
                )}
              </div>
              <span className="mt-0.5 text-[8px] font-bold leading-none sm:text-[10px]">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
