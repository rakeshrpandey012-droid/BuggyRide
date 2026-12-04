import React, { useState } from 'react';
import { useBuggyRide } from '../context/BuggyRideContext';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { 
  ShieldCheck, 
  Award, 
  Leaf, 
  Bike, 
  Trophy, 
  Star
} from 'lucide-react';

export const StudentProfile: React.FC = () => {
  const { 
    user, 
    updateUserProfile, 
    leaderboard
  } = useBuggyRide();

  // Settings form states
  const [vehicleModel, setVehicleModel] = useState<string>(user.vehicleModel);
  const [vehiclePlate, setVehiclePlate] = useState<string>(user.vehiclePlate);
  const [defaultParkingZone, setDefaultParkingZone] = useState<string>(user.defaultParkingZone);
  const [hasExtraHelmet, setHasExtraHelmet] = useState<boolean>(user.hasExtraHelmet);
  const [upiId, setUpiId] = useState<string>(user.upiId);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      vehicleModel,
      vehiclePlate,
      defaultParkingZone,
      hasExtraHelmet,
      upiId,
    });
  };

  return (
    <div className="space-y-8 pb-16">
      
      {/* Page Title */}
      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0F172A] dark:text-[#F8FAFC]">
          Student Mobility Profile &amp; Eco-Leaderboard
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
          Manage your verified campus credentials, helmet gear vault settings, and view Green Karma eco-points.
        </p>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Verified Student Card & Helmet Gear Vault Settings */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Verified Student Digital Mobility ID Card (3D Tilt) */}
          <Tilt3DCard className="p-6 rounded-2xl bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md border border-[#E2E8F0] dark:border-slate-800 shadow-lg space-y-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-16 h-16 rounded-2xl object-cover ring-2 ring-emerald-500 shadow-md"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display font-bold text-xl text-gray-900 dark:text-white">
                      {user.name}
                    </h2>
                    <span title="University Verified">
                      <ShieldCheck className="w-5 h-5 text-emerald-500" />
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                    Roll: <strong>{user.roll}</strong> &bull; {user.department}
                  </p>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    {user.email} &bull; {user.phone}
                  </p>
                </div>
              </div>

              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                Verified Student
              </span>
            </div>

            {/* Trust Metrics Strip */}
            <div className="grid grid-cols-3 gap-3 p-4 bg-gray-50 dark:bg-gray-800/40 rounded-xl text-center">
              <div>
                <span className="text-[10px] text-gray-400 uppercase font-bold block">Trust Rating</span>
                <span className="font-display font-extrabold text-lg text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-1">
                  <Star className="w-4 h-4 fill-emerald-500 text-emerald-500" />
                  {user.trustRating}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-gray-400 uppercase font-bold block">Rides Pooled</span>
                <span className="font-display font-extrabold text-lg text-[#0F172A] dark:text-[#F8FAFC]">
                  {user.completedRides}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-gray-400 uppercase font-bold block">On-Time Gate %</span>
                <span className="font-display font-extrabold text-lg text-amber-500">
                  {user.onTimeGatePercent}%
                </span>
              </div>
            </div>

            {/* Interactive Gear Status Bar (Plate & Spare Helmet) */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 font-mono font-bold text-gray-800 dark:text-gray-200">
                🏍️ {vehiclePlate || user.vehiclePlate}
              </span>

              <button
                type="button"
                onClick={() => {
                  const next = !hasExtraHelmet;
                  setHasExtraHelmet(next);
                  updateUserProfile({ hasExtraHelmet: next });
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold transition-all active:scale-95 cursor-pointer ${
                  hasExtraHelmet
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                    : 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400'
                }`}
              >
                <span>🪖 Spare Helmet: {hasExtraHelmet ? '1 Ready ✓' : '0 (Off)'}</span>
              </button>
            </div>
          </Tilt3DCard>

          {/* Working "My Vehicle & Helmet Gear" Settings Form */}
          <div className="p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
              <h3 className="font-display font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
                <Bike className="w-5 h-5 text-emerald-600" />
                My Vehicle &amp; Helmet Gear Vault
              </h3>
              <span className="text-[10px] text-gray-400">
                Auto-fills on ride offer &amp; gate pass
              </span>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Vehicle Model
                  </label>
                  <input
                    type="text"
                    value={vehicleModel}
                    onChange={e => setVehicleModel(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Registered Plate Number
                  </label>
                  <input
                    type="text"
                    value={vehiclePlate}
                    onChange={e => setVehiclePlate(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white font-mono uppercase font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Default Campus Parking Zone
                </label>
                <select
                  value={defaultParkingZone}
                  onChange={e => setDefaultParkingZone(e.target.value)}
                  className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white font-medium"
                >
                  <option value="Outer Two-Wheeler Lot - Gate 1">Outer Two-Wheeler Lot - Gate 1</option>
                  <option value="North Gate Car Parking">North Gate Car Parking</option>
                  <option value="Hostel Block C Covered Shed">Hostel Block C Covered Shed</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                  UPI Payment ID (for Fuel Splits)
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={e => setUpiId(e.target.value)}
                  placeholder="name@okaxis"
                  className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white font-mono"
                />
              </div>

              {/* Toggle "I carry an extra helmet for pillion riders" */}
              <label className="flex items-start gap-3 p-3.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasExtraHelmet}
                  onChange={e => setHasExtraHelmet(e.target.checked)}
                  className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <div className="space-y-0.5">
                  <span className="font-bold text-emerald-950 dark:text-emerald-200 block">
                    🪖 I carry an extra certified helmet for pillion riders
                  </span>
                  <span className="text-[11px] text-emerald-800/80 dark:text-emerald-300/80 leading-relaxed block">
                    Automatically flags your offered rides with the green "Spare Helmet Included" badge, helping peers without helmets commute legally.
                  </span>
                </div>
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                Save Vehicle &amp; Helmet Settings
              </button>
            </form>
          </div>

        </div>

        {/* Right Column: Dynamic Campus Green Karma Leaderboard */}
        <div className="lg:col-span-6 space-y-6">
          <div className="p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <h3 className="font-display font-bold text-base text-gray-900 dark:text-white">
                  Campus Green Karma Leaderboard
                </h3>
              </div>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <Leaf className="w-3.5 h-3.5" /> Eco-Points
              </span>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              Points awarded for carpooling, providing spare helmets, and returning 15-min gate passes on time.
            </p>

            {/* Leaderboard Table / Cards */}
            <div className="space-y-3">
              {leaderboard.map(lb => {
                const isFirst = lb.rank === 1;
                return (
                  <div
                    key={lb.rank}
                    className={`stagger-item p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                      isFirst
                        ? 'border-amber-300 dark:border-amber-700/60 bg-amber-50/50 dark:bg-amber-950/20 shadow-sm'
                        : 'border-gray-100 dark:border-gray-800 bg-gray-50/40 dark:bg-gray-800/20'
                    }`}
                    style={{ '--stagger': lb.rank - 1 } as React.CSSProperties}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
                        lb.rank === 1 ? 'bg-amber-500 text-slate-900' :
                        lb.rank === 2 ? 'bg-slate-300 text-slate-800' :
                        lb.rank === 3 ? 'bg-amber-700 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600'
                      }`}>
                        #{lb.rank}
                      </div>

                      <img
                        src={lb.avatar}
                        alt={lb.name}
                        className="w-10 h-10 rounded-full object-cover border border-emerald-500"
                      />

                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-gray-900 dark:text-white">
                            {lb.name}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-400">
                          {lb.department} &bull; {lb.badge}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-display font-extrabold text-sm text-emerald-600 dark:text-emerald-400 block">
                        {lb.ecoPoints} pts
                      </span>
                      <span className="text-[10px] text-gray-400 block">
                        🌿 {lb.co2SavedKg} kg CO₂ saved
                      </span>
                    </div>

                  </div>
                );
              })}
            </div>

            {/* Badge Rewards Info */}
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 text-xs space-y-1">
              <span className="font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-emerald-600" /> Top 3 Student Rewards
              </span>
              <p className="text-[11px] text-emerald-800/80 dark:text-emerald-300/80 leading-relaxed">
                Top 3 commuters each semester receive priority campus parking permits and subsidized cafeteria meal vouchers from the Student Mobility Council.
              </p>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
