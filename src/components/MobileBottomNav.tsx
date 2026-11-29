import React from 'react';
import { Compass, Car, Clock, Navigation, ShieldCheck } from 'lucide-react';
import { useBuggyRide } from '../context/BuggyRideContext';

export const MobileBottomNav: React.FC = () => {
  const { activeTab, setActiveTab, activeGatePass, isSosActive } = useBuggyRide();

  const items = [
    { id: 'home', label: 'Home', icon: Compass },
    { id: 'find-rides', label: 'Rides', icon: Car },
    { id: 'gate-pass', label: 'Gate Pass', icon: Clock, badge: !!activeGatePass },
    { id: 'live-tracker', label: 'Live Map', icon: Navigation, alert: isSosActive },
    { id: 'guard-portal', label: 'Guard', icon: ShieldCheck },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 inset-x-0 z-40 xl:hidden bg-white/90 dark:bg-[#111827]/95 backdrop-blur-lg border-t border-[#E2E8F0] dark:border-slate-800 px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(0,0,0,0.08)]"
    >
      <div className="max-w-md mx-auto grid grid-cols-5 gap-1">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl transition-all active:scale-95 cursor-pointer ${
                isActive
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50/80 dark:bg-emerald-950/50'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                {item.badge && (
                  <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                )}
                {item.alert && (
                  <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-red-500 animate-ping" />
                )}
              </div>
              <span className="text-[10px] font-bold mt-0.5 leading-none">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
