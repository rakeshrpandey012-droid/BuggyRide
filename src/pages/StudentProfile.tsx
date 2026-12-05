import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useBuggyRide } from '../context/useBuggyRide';
import type { RecurringCommute } from '../types';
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
  Wallet,
  HardHat,
  Sparkles,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_AVATAR =
  '/photos/woman-using-taxi-app-smartphone-vector-illustration-holding-open-interface-shows-map-car-location-icons-445318165.webp';

export const StudentProfile: React.FC = () => {
  const {
    user,
    updateUserProfile,
    leaderboard,
    rides,
    offerRide,
    driverBookings,
    approveDriverPayment,
  } = useBuggyRide();
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [recurringCommutes] = useState<RecurringCommute[]>(() => {
    try {
      const raw = window.localStorage.getItem('buggyride_recurring_commutes');
      if (!raw) return [];
      const parsed = JSON.parse(raw) as RecurringCommute[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [profileTab, setProfileTab] = useState<'profile' | 'fleet'>('profile');

  const [fullName, setFullName] = useState<string>(user.name);
  const [phone, setPhone] = useState<string>(user.phone);
  const [emergencyPhone, setEmergencyPhone] = useState<string>(
    user.emergencyContact.phone
  );
  const [department, setDepartment] = useState<string>(user.department);
  const [vehicleModel, setVehicleModel] = useState<string>(user.vehicleModel);
  const [vehiclePlate, setVehiclePlate] = useState<string>(user.vehiclePlate);
  const [licenseNo, setLicenseNo] = useState<string>(user.licenseNo || '');
  const [defaultParkingZone, setDefaultParkingZone] = useState<string>(
    user.defaultParkingZone
  );
  const [hasExtraHelmet, setHasExtraHelmet] = useState<boolean>(user.hasExtraHelmet);
  const [spareHelmetsCount, setSpareHelmetsCount] = useState<number>(
    user.spareHelmetsCount ?? (user.hasExtraHelmet ? 1 : 0)
  );
  const [upiId, setUpiId] = useState<string>(user.upiId);
  const [brokenAvatars, setBrokenAvatars] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.profile-hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.from('.profile-panel-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: pageRef.current,
          start: 'top 88%',
          once: true,
        },
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const isPartnerVerified = Boolean(
    phone.trim() && vehiclePlate.trim() && upiId.trim()
  );

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedHelmetsCount = Math.max(
      0,
      hasExtraHelmet && spareHelmetsCount === 0 ? 1 : spareHelmetsCount
    );
    updateUserProfile({
      name: fullName,
      phone,
      department,
      vehicleModel,
      vehiclePlate: vehiclePlate.toUpperCase(),
      licenseNo: licenseNo.toUpperCase(),
      defaultParkingZone,
      hasExtraHelmet: resolvedHelmetsCount > 0 || hasExtraHelmet,
      spareHelmetsCount: resolvedHelmetsCount,
      upiId,
      isVerified: isPartnerVerified,
      emergencyContact: {
        ...user.emergencyContact,
        phone: emergencyPhone,
      },
    });
  };

  const hostedRides = rides.filter(
    (r) =>
      r.driverName === user.name ||
      r.driverName.includes(user.name.split(' ')[0])
  );
  const externalDriverBookings = driverBookings.filter(
    (b) =>
      (b.driverName
        ? b.driverName === user.name || b.driverName.includes(user.name.split(' ')[0])
        : true) &&
      b.passengerName.trim().toLowerCase() !== user.name.trim().toLowerCase()
  );
  const totalSeatsFilled =
    hostedRides.reduce(
      (acc, r) => acc + Math.max(0, r.totalSeats - r.availableSeats),
      0
    ) + externalDriverBookings.length;
  const verifiedEarningsInr = externalDriverBookings
    .filter((b) => b.paymentStatus === 'PAID')
    .reduce((sum, b) => sum + b.amountInr, 0);
  const pendingPayoutsInr = externalDriverBookings
    .filter(
      (b) => b.paymentStatus === 'UTR_SUBMITTED' || b.paymentStatus === 'PENDING'
    )
    .reduce((sum, b) => sum + b.amountInr, 0);

  const userAvatarSrc = brokenAvatars['current-user']
    ? DEFAULT_AVATAR
    : user.avatar || DEFAULT_AVATAR;

  return (
    <div ref={pageRef} className="space-y-8 pb-16">
      {/* Editorial Story Header */}
      <div className="story-panel relative overflow-hidden rounded-[2rem] border border-emerald-500/25 bg-[#0A0F1E] p-6 text-white shadow-[0_20px_55px_rgba(0,0,0,0.28)] sm:p-8">
        <div className="bg-hero-dot-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2.5">
            <div className="profile-hero-stagger inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              <span>06 // GEAR VAULT, FLEET EARNINGS &amp; GREEN KARMA</span>
            </div>
            <h1 className="profile-hero-stagger font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              {profileTab === 'fleet'
                ? 'Driver / Client Earnings & Fleet Dashboard'
                : 'Mobility Profile & Eco-Leaderboard'}
            </h1>
            <p className="profile-hero-stagger max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              Manage verified partner credentials, payout UPI ID, spare helmets, and
              incoming ride payments.
            </p>
          </div>

          <div className="profile-hero-stagger inline-flex shrink-0 self-start rounded-full border border-slate-700 bg-slate-900/80 p-1 backdrop-blur-md lg:self-center">
            <button
              type="button"
              onClick={() => setProfileTab('profile')}
              className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition-all ${
                profileTab === 'profile'
                  ? 'bg-emerald-500 text-slate-950 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Profile &amp; Gear
            </button>
            <button
              type="button"
              onClick={() => setProfileTab('fleet')}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                profileTab === 'fleet'
                  ? 'bg-emerald-500 text-slate-950 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Wallet className="h-3.5 w-3.5" />
              <span>Driver &amp; Fleet Earnings</span>
            </button>
          </div>
        </div>
      </div>

      {profileTab === 'fleet' ? (
        <div className="animate-fade-in space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <div className="scene-card rounded-2xl border border-[#E2E8F0] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
              <span className="text-[10px] font-bold uppercase text-gray-400">
                Rides Hosted
              </span>
              <p className="mt-1 font-mono text-2xl font-extrabold text-gray-900 dark:text-white">
                {hostedRides.length}
              </p>
            </div>
            <div className="scene-card rounded-2xl border border-[#E2E8F0] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
              <span className="text-[10px] font-bold uppercase text-gray-400">
                Seats Filled
              </span>
              <p className="mt-1 font-mono text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {totalSeatsFilled}
              </p>
            </div>
            <div className="scene-card rounded-2xl border border-[#E2E8F0] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
              <span className="text-[10px] font-bold uppercase text-gray-400">
                Verified Earnings
              </span>
              <p className="mt-1 font-mono text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                ₹{verifiedEarningsInr}
              </p>
            </div>
            <div className="scene-card rounded-2xl border border-[#E2E8F0] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
              <span className="text-[10px] font-bold uppercase text-gray-400">
                Pending Payouts
              </span>
              <p className="mt-1 font-mono text-2xl font-extrabold text-amber-500">
                ₹{pendingPayoutsInr}
              </p>
            </div>
            <div className="scene-card col-span-2 rounded-2xl border border-[#E2E8F0] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827] lg:col-span-1">
              <span className="text-[10px] font-bold uppercase text-gray-400">
                Passenger Rating
              </span>
              <p className="mt-1 flex items-center gap-1 font-mono text-2xl font-extrabold text-gray-900 dark:text-white">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />{' '}
                {user.trustRating}
              </p>
            </div>
          </div>

          <div className="scene-card space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 dark:border-[#1F2937] dark:bg-[#111827]">
            <div className="flex items-center justify-between border-b border-gray-100 pb-2 dark:border-gray-800">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-gray-900 dark:text-white">
                <IndianRupee className="h-4 w-4 text-emerald-600" />
                Driver Bookings Drawer &amp; UTR Payment Verification
              </h2>
              <span className="font-mono text-xs text-gray-400">
                {externalDriverBookings.length} booking(s)
              </span>
            </div>

            {externalDriverBookings.length === 0 ? (
              <p className="py-8 text-center text-xs text-gray-500 dark:text-gray-400">
                No incoming passenger bookings yet. Offer a ride on the Rides tab so peers
                can book and submit UTR / Razorpay payments.
              </p>
            ) : (
              <div className="space-y-3">
                {externalDriverBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/50 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-gray-900 dark:text-white">
                          {booking.bookingCode}
                        </span>
                        <span className="font-semibold text-gray-800 dark:text-gray-200">
                          {booking.passengerName}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            booking.paymentStatus === 'PAID'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : booking.paymentStatus === 'UTR_SUBMITTED'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                          }`}
                        >
                          {booking.paymentStatus}
                        </span>
                      </div>
                      <p className="text-gray-500 dark:text-gray-400">
                        {booking.route}
                      </p>
                      {booking.utrReference && (
                        <p className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                          Ref/UTR: {booking.utrReference}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="font-mono text-base font-extrabold text-gray-900 dark:text-white">
                        ₹{booking.amountInr}
                      </span>
                      {booking.paymentStatus === 'PAID' ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" /> OTP Unlocked (
                          {booking.pickupOtp})
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void approveDriverPayment(booking.id)}
                          className="cursor-pointer rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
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
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Column: Verified Student Card & Helmet Gear Vault Settings */}
          <div className="profile-panel-reveal space-y-6 lg:col-span-6">
            <Tilt3DCard className="scene-card space-y-6 rounded-2xl border border-[#E2E8F0] bg-white/95 p-6 shadow-lg backdrop-blur-md dark:border-slate-800 dark:bg-[#111827]/95">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-4">
                  <img
                    src={userAvatarSrc}
                    alt={user.name}
                    onError={() =>
                      setBrokenAvatars((prev) => ({
                        ...prev,
                        'current-user': true,
                      }))
                    }
                    className="h-16 w-16 rounded-2xl object-cover shadow-md ring-2 ring-emerald-500"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
                        {user.name}
                      </h2>
                      <span title="University Verified">
                        <ShieldCheck className="h-5 w-5 text-emerald-500" />
                      </span>
                    </div>
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      Roll: <strong>{user.roll}</strong> &bull; {user.department}
                    </p>
                    <p className="mt-0.5 text-[11px] text-gray-400">
                      {user.email} &bull; {user.phone}
                    </p>
                  </div>
                </div>

                <span
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${
                    isPartnerVerified
                      ? 'border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                  }`}
                >
                  {isPartnerVerified
                    ? '✓ Verified Partner / Commuter'
                    : 'Complete Onboarding'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 rounded-xl bg-gray-50 p-4 text-center dark:bg-gray-800/40">
                <div>
                  <span className="block text-[10px] font-bold uppercase text-gray-400">
                    Trust Rating
                  </span>
                  <span className="flex items-center justify-center gap-1 font-display text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                    <Star className="h-4 w-4 fill-emerald-500 text-emerald-500" />
                    {user.trustRating}
                  </span>
                </div>

                <div>
                  <span className="block text-[10px] font-bold uppercase text-gray-400">
                    Rides Pooled
                  </span>
                  <span className="font-display text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {user.completedRides}
                  </span>
                </div>

                <div>
                  <span className="block text-[10px] font-bold uppercase text-gray-400">
                    On-Time Gate %
                  </span>
                  <span className="font-display text-lg font-extrabold text-amber-500">
                    {user.onTimeGatePercent}%
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 font-mono font-bold text-gray-800 dark:border-slate-700 dark:bg-slate-800/80 dark:text-gray-200">
                  🏍️ {vehiclePlate || user.vehiclePlate}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    const next = !hasExtraHelmet;
                    setHasExtraHelmet(next);
                    updateUserProfile({ hasExtraHelmet: next });
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 font-bold transition-all active:scale-95 ${
                    hasExtraHelmet
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : 'border-gray-200 bg-gray-100 text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <HardHat className="h-3.5 w-3.5" />
                    Spare Helmet: {hasExtraHelmet ? '1 Ready ✓' : '0 (Off)'}
                  </span>
                </button>
              </div>
            </Tilt3DCard>

            <div className="scene-card space-y-5 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm dark:border-[#1F2937] dark:bg-[#111827]">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2 dark:border-gray-800">
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-gray-900 dark:text-white">
                  <Bike className="h-5 w-5 text-emerald-600" />
                  My Vehicle &amp; Helmet Gear Vault
                </h3>
                <span className="text-[10px] text-gray-400">
                  Auto-fills on ride offer &amp; gate pass
                </span>
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-bold text-gray-700 dark:text-gray-300">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 font-medium text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-gray-700 dark:text-gray-300">
                      Phone Number (+91)
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 font-mono text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-bold text-gray-700 dark:text-gray-300">
                      Emergency SOS Contact
                    </label>
                    <input
                      type="tel"
                      value={emergencyPhone}
                      onChange={(e) => setEmergencyPhone(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 font-mono text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-gray-700 dark:text-gray-300">
                      Department / Organization
                    </label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 font-medium text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block font-bold text-gray-700 dark:text-gray-300">
                      Vehicle Model
                    </label>
                    <input
                      type="text"
                      value={vehicleModel}
                      onChange={(e) => setVehicleModel(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 font-medium text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-bold text-gray-700 dark:text-gray-300">
                      Vehicle Plate (UK-04)
                    </label>
                    <input
                      type="text"
                      value={vehiclePlate}
                      onChange={(e) => setVehiclePlate(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 font-mono font-bold uppercase text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-bold text-gray-700 dark:text-gray-300">
                      Driving License No.
                    </label>
                    <input
                      type="text"
                      value={licenseNo}
                      onChange={(e) => setLicenseNo(e.target.value)}
                      placeholder="UK04 20220012345"
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 font-mono uppercase text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-bold text-gray-700 dark:text-gray-300">
                      Spare Helmet Count
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="3"
                      value={spareHelmetsCount}
                      onChange={(e) => {
                        const count = Number(e.target.value);
                        setSpareHelmetsCount(count);
                        setHasExtraHelmet(count > 0);
                      }}
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 font-mono font-bold text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-gray-700 dark:text-gray-300">
                      Payout / Fuel-Split UPI ID
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="name@okicici"
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 font-mono text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-bold text-gray-700 dark:text-gray-300">
                    Default Campus Parking Zone
                  </label>
                  <select
                    value={defaultParkingZone}
                    onChange={(e) => setDefaultParkingZone(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 font-medium text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  >
                    <option value="Outer Two-Wheeler Lot - Gate 1">
                      Outer Two-Wheeler Lot - Gate 1
                    </option>
                    <option value="North Gate Car Parking">
                      North Gate Car Parking
                    </option>
                    <option value="Hostel Block C Covered Shed">
                      Hostel Block C Covered Shed
                    </option>
                  </select>
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 dark:border-emerald-800/60 dark:bg-emerald-950/30">
                  <input
                    type="checkbox"
                    checked={hasExtraHelmet}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setHasExtraHelmet(next);
                      if (next && spareHelmetsCount === 0) {
                        setSpareHelmetsCount(1);
                      }
                    }}
                    className="mt-0.5 h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <div className="space-y-0.5">
                    <span className="flex items-center gap-1.5 font-bold text-emerald-950 dark:text-emerald-200">
                      <HardHat className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      I carry an extra certified helmet for pillion riders
                    </span>
                    <span className="block text-[11px] leading-relaxed text-emerald-800/80 dark:text-emerald-300/80">
                      Automatically flags your offered rides with the green &ldquo;Spare
                      Helmet Included&rdquo; badge, helping peers without helmets commute
                      legally.
                    </span>
                  </div>
                </label>

                <button
                  type="submit"
                  className="btn-shimmer w-full cursor-pointer rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white shadow-md transition-all hover:bg-emerald-700"
                >
                  Save Vehicle &amp; Helmet Settings
                </button>
              </form>
            </div>

            {recurringCommutes.length > 0 && (
              <div className="scene-card space-y-3 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm dark:border-[#1F2937] dark:bg-[#111827]">
                <h3 className="font-display text-base font-bold text-gray-900 dark:text-white">
                  Saved Recurring Daily Commutes
                </h3>
                <div className="space-y-2">
                  {recurringCommutes.map((commute) => (
                    <div
                      key={commute.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-indigo-200/70 bg-indigo-50/50 p-3 text-xs dark:border-indigo-800/50 dark:bg-indigo-950/20"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-gray-900 dark:text-white">
                          {commute.from} → {commute.to}
                        </p>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400">
                          {commute.days.join(', ')} &bull; {commute.departureTime} &bull; ₹
                          {commute.pricePerSeat}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          offerRide({
                            from: commute.from,
                            to: commute.to,
                            vehicleType: commute.vehicleType,
                            vehicleModel: user.vehicleModel || 'Campus Vehicle',
                            vehiclePlate: user.vehiclePlate || 'UK-04-AZ-1082',
                            departureTime: commute.departureTime,
                            totalSeats: commute.seats,
                            spareHelmetIncluded: commute.spareHelmet,
                            pricePerSeat: commute.pricePerSeat,
                            repeatDays: commute.days,
                          })
                        }
                        className="shrink-0 cursor-pointer rounded-lg bg-indigo-600 px-3 py-1.5 font-bold text-white hover:bg-indigo-700"
                      >
                        Repost
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Dynamic Campus Green Karma Leaderboard */}
          <div className="profile-panel-reveal space-y-6 lg:col-span-6">
            <div className="scene-card space-y-5 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm dark:border-[#1F2937] dark:bg-[#111827]">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-amber-500" />
                  <h3 className="font-display text-base font-bold text-gray-900 dark:text-white">
                    Campus Green Karma Leaderboard
                  </h3>
                </div>
                <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <Leaf className="h-3.5 w-3.5" /> Eco-Points
                </span>
              </div>

              <p className="text-xs text-gray-500 dark:text-gray-400">
                Points awarded for carpooling, providing spare helmets, and returning
                15-min gate passes on time.
              </p>

              <div className="space-y-3">
                {leaderboard.map((lb) => {
                  const isFirst = lb.rank === 1;
                  const lbKey = `lb-${lb.rank}`;
                  return (
                    <div
                      key={lb.rank}
                      className={`stagger-item flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-all ${
                        isFirst
                          ? 'border-amber-300 bg-amber-50/50 shadow-sm dark:border-amber-700/60 dark:bg-amber-950/20'
                          : 'border-gray-100 bg-gray-50/40 dark:border-gray-800 dark:bg-gray-800/20'
                      }`}
                      style={{ '--stagger': lb.rank - 1 } as React.CSSProperties}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                            lb.rank === 1
                              ? 'bg-amber-500 text-slate-900'
                              : lb.rank === 2
                                ? 'bg-slate-300 text-slate-800'
                                : lb.rank === 3
                                  ? 'bg-amber-700 text-white'
                                  : 'bg-gray-100 text-gray-600 dark:bg-gray-800'
                          }`}
                        >
                          #{lb.rank}
                        </div>

                        <img
                          src={
                            brokenAvatars[lbKey]
                              ? DEFAULT_AVATAR
                              : lb.avatar || DEFAULT_AVATAR
                          }
                          alt={lb.name}
                          onError={() =>
                            setBrokenAvatars((prev) => ({ ...prev, [lbKey]: true }))
                          }
                          className="h-10 w-10 rounded-full border border-emerald-500 object-cover"
                        />

                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-gray-900 dark:text-white">
                              {lb.name}
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-400">
                            {lb.department} &bull; {lb.badge}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <span className="block font-display text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                          {lb.ecoPoints} pts
                        </span>
                        <span className="block text-[10px] text-gray-400">
                          🌿 {lb.co2SavedKg} kg CO₂ saved
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-1 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs dark:border-emerald-800/50 dark:bg-emerald-950/30">
                <span className="flex items-center gap-1.5 font-bold text-emerald-900 dark:text-emerald-200">
                  <Award className="h-4 w-4 text-emerald-600" /> Top 3 Student Rewards
                </span>
                <p className="text-[11px] leading-relaxed text-emerald-800/80 dark:text-emerald-300/80">
                  Top 3 commuters each semester receive priority campus parking permits
                  and subsidized cafeteria meal vouchers from the Student Mobility
                  Council.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};