import React, { useState } from 'react';
import { useBuggyRide } from '../context/BuggyRideContext';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { 
  ShieldCheck, 
  Award, 
  Leaf, 
  Bike, 
  Trophy, 
  Star,
  IndianRupee,
  CheckCircle2,
  Wallet
} from 'lucide-react';

export const StudentProfile: React.FC = () => {
  const { 
    user, 
    updateUserProfile, 
    leaderboard,
    rides,
    driverBookings,
    approveDriverPayment
  } = useBuggyRide();

  const [profileTab, setProfileTab] = useState<'profile' | 'fleet'>('profile');

  // Settings form states
  const [fullName, setFullName] = useState<string>(user.name);
  const [phone, setPhone] = useState<string>(user.phone);
  const [emergencyPhone, setEmergencyPhone] = useState<string>(user.emergencyContact.phone);
  const [department, setDepartment] = useState<string>(user.department);
  const [vehicleModel, setVehicleModel] = useState<string>(user.vehicleModel);
  const [vehiclePlate, setVehiclePlate] = useState<string>(user.vehiclePlate);
  const [licenseNo, setLicenseNo] = useState<string>(user.licenseNo || '');
  const [defaultParkingZone, setDefaultParkingZone] = useState<string>(user.defaultParkingZone);
  const [hasExtraHelmet, setHasExtraHelmet] = useState<boolean>(user.hasExtraHelmet);
  const [spareHelmetsCount, setSpareHelmetsCount] = useState<number>(user.spareHelmetsCount ?? (user.hasExtraHelmet ? 1 : 0));
  const [upiId, setUpiId] = useState<string>(user.upiId);

  const isPartnerVerified = Boolean(phone.trim() && vehiclePlate.trim() && upiId.trim());

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: fullName,
      phone,
      department,
      vehicleModel,
      vehiclePlate: vehiclePlate.toUpperCase(),
      licenseNo: licenseNo.toUpperCase(),
      defaultParkingZone,
      hasExtraHelmet: spareHelmetsCount > 0 || hasExtraHelmet,
      spareHelmetsCount,
      upiId,
      isVerified: isPartnerVerified,
      emergencyContact: {
        ...user.emergencyContact,
        phone: emergencyPhone,
      },
    });
  };

  // Driver / Fleet earnings metrics
  const hostedRides = rides.filter(r => r.driverName === user.name || r.driverName.includes(user.name.split(' ')[0]));
  const totalSeatsFilled = hostedRides.reduce((acc, r) => acc + Math.max(0, r.totalSeats - r.availableSeats), 0) + driverBookings.length;
  const verifiedEarningsInr = driverBookings
    .filter(b => b.paymentStatus === 'PAID')
    .reduce((sum, b) => sum + b.amountInr, 0);
  const pendingPayoutsInr = driverBookings
    .filter(b => b.paymentStatus === 'UTR_SUBMITTED' || b.paymentStatus === 'PENDING')
    .reduce((sum, b) => sum + b.amountInr, 0);

  return (
    <div className="space-y-8 pb-16">
      
      {/* Page Title & Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0F172A] dark:text-[#F8FAFC]">
            {profileTab === 'fleet' ? 'Driver / Client Earnings & Fleet Dashboard' : 'Mobility Profile & Eco-Leaderboard'}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            Manage verified partner credentials, payout UPI ID, spare helmets, and incoming ride payments.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-gray-100 dark:bg-gray-800 border border-[#E2E8F0] dark:border-slate-700 self-start">
          <button
            type="button"
            onClick={() => setProfileTab('profile')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              profileTab === 'profile'
                ? 'bg-white dark:bg-[#111827] text-gray-900 dark:text-white shadow-xs'
                : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            Profile &amp; Gear
          </button>
          <button
            type="button"
            onClick={() => setProfileTab('fleet')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              profileTab === 'fleet'
                ? 'bg-white dark:bg-[#111827] text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>Driver &amp; Fleet Earnings</span>
          </button>
        </div>
      </div>

      {profileTab === 'fleet' ? (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937]">
              <span className="text-[10px] font-bold uppercase text-gray-400">Rides Hosted</span>
              <p className="font-mono font-extrabold text-2xl text-gray-900 dark:text-white mt-1">{hostedRides.length}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937]">
              <span className="text-[10px] font-bold uppercase text-gray-400">Seats Filled</span>
              <p className="font-mono font-extrabold text-2xl text-emerald-600 dark:text-emerald-400 mt-1">{totalSeatsFilled}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937]">
              <span className="text-[10px] font-bold uppercase text-gray-400">Verified Earnings</span>
              <p className="font-mono font-extrabold text-2xl text-emerald-600 dark:text-emerald-400 mt-1">₹{verifiedEarningsInr}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937]">
              <span className="text-[10px] font-bold uppercase text-gray-400">Pending Payouts</span>
              <p className="font-mono font-extrabold text-2xl text-amber-500 mt-1">₹{pendingPayoutsInr}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] col-span-2 lg:col-span-1">
              <span className="text-[10px] font-bold uppercase text-gray-400">Passenger Rating</span>
              <p className="font-mono font-extrabold text-2xl text-gray-900 dark:text-white mt-1 flex items-center gap-1">
                <Star className="w-5 h-5 fill-amber-400 text-amber-400" /> {user.trustRating}
              </p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
              <h2 className="font-display font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
                <IndianRupee className="w-4 h-4 text-emerald-600" />
                Driver Bookings Drawer &amp; UTR Payment Verification
              </h2>
              <span className="text-xs font-mono text-gray-400">{driverBookings.length} booking(s)</span>
            </div>

            {driverBookings.length === 0 ? (
              <p className="text-xs text-gray-500 dark:text-gray-400 py-8 text-center">
                No incoming passenger bookings yet. Book or host a ride on the Rides tab to test live UTR &amp; Razorpay verification.
              </p>
            ) : (
              <div className="space-y-3">
                {driverBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-gray-900 dark:text-white">{booking.bookingCode}</span>
                        <span className="font-semibold text-gray-800 dark:text-gray-200">{booking.passengerName}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          booking.paymentStatus === 'PAID'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : booking.paymentStatus === 'UTR_SUBMITTED'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                        }`}>
                          {booking.paymentStatus}
                        </span>
                      </div>
                      <p className="text-gray-500 dark:text-gray-400">{booking.route}</p>
                      {booking.utrReference && (
                        <p className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                          Ref/UTR: {booking.utrReference}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono font-extrabold text-base text-gray-900 dark:text-white">
                        ₹{booking.amountInr}
                      </span>
                      {booking.paymentStatus === 'PAID' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> OTP Unlocked ({booking.pickupOtp})
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void approveDriverPayment(booking.id)}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs cursor-pointer"
                        >
                          Verify &amp; Approve Payment
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
      /* Main Two-Column Layout */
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

              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                isPartnerVerified
                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                  : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800'
              }`}>
                {isPartnerVerified ? '✓ Verified Partner / Commuter' : 'Complete Onboarding'}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Phone Number (+91)</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Emergency SOS Contact</label>
                  <input
                    type="tel"
                    value={emergencyPhone}
                    onChange={e => setEmergencyPhone(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Department / Organization</label>
                  <input
                    type="text"
                    value={department}
                    onChange={e => setDepartment(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                    Vehicle Plate (UK-04)
                  </label>
                  <input
                    type="text"
                    value={vehiclePlate}
                    onChange={e => setVehiclePlate(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white font-mono uppercase font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Driving License No.
                  </label>
                  <input
                    type="text"
                    value={licenseNo}
                    onChange={e => setLicenseNo(e.target.value)}
                    placeholder="UK04 20220012345"
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white font-mono uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Spare Helmet Count
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="3"
                    value={spareHelmetsCount}
                    onChange={e => {
                      const count = Number(e.target.value);
                      setSpareHelmetsCount(count);
                      setHasExtraHelmet(count > 0);
                    }}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Payout UPI ID (for Settlements)
                  </label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={e => setUpiId(e.target.value)}
                    placeholder="name@okicici"
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white font-mono"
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
      )}

    </div>
  );
};
