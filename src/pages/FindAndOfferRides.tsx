import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useBuggyRide } from '../context/useBuggyRide';
import { CAMPUS_CONFIG } from '../config/campusConfig';
import { calculateFairFuelCapInr, estimateHaldwaniDetourKm } from '../utils/geoFence';
import type { VehicleType } from '../types';
import { getTranslations } from '../utils/i18n';
import { QRCodeSVG } from 'qrcode.react';
import {
  PlusCircle,
  Filter,
  MapPin,
  Clock,
  ShieldCheck,
  Sun,
  CloudRain,
  BookOpen,
  AlertCircle,
  IndianRupee,
  Copy,
  HardHat,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { VEHICLE_OPTIONS } from '../data/vehicleOptions';
import { AnimatedVehicleIllustration } from '../components/AnimatedVehicleIllustration';
import { BookingCheckoutModal } from '../components/BookingCheckoutModal';
import { RideRatingModal } from '../components/RideRatingModal';

gsap.registerPlugin(ScrollTrigger);

interface QuickRideSearch {
  from: string;
  to: string;
  vehicle: string;
  leaveBy: string;
}

const DEFAULT_AVATAR =
  '/photos/woman-using-taxi-app-smartphone-vector-illustration-holding-open-interface-shows-map-car-location-icons-445318165.webp';

const readQuickRideSearch = (): QuickRideSearch | null => {
  try {
    const saved = window.sessionStorage.getItem('buggyride_quick_search');
    if (!saved) return null;
    const parsed: unknown = JSON.parse(saved);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const value = parsed as Record<string, unknown>;
    return {
      from: typeof value.from === 'string' ? value.from : '',
      to: typeof value.to === 'string' ? value.to : '',
      vehicle: typeof value.vehicle === 'string' ? value.vehicle : 'All',
      leaveBy: typeof value.leaveBy === 'string' ? value.leaveBy : '',
    };
  } catch (error) {
    console.warn('Unable to restore quick ride search preferences.', error);
    return null;
  }
};

const pickupFilter = (value: string) => {
  const place = value.toLowerCase();
  if (place.includes('hostel')) return 'Hostel';
  if (place.includes('gate 2') || place.includes('engineering')) return 'Engineering';
  if (place.includes('gate') || place.includes('amrapali')) return 'Gate';
  if (place.includes('academic')) return 'Academic';
  if (place.includes('kaladhungi')) return 'Kaladhungi';
  if (place.includes('lamachaur')) return 'Lamachaur';
  if (place.includes('kusumkhera')) return 'Kusumkhera';
  if (place.includes('tikonia')) return 'Tikonia';
  if (place.includes('railway') || place.includes('station')) return 'Railway';
  if (place.includes('bus stand') || place.includes('isbt')) return 'ISBT';
  return 'All';
};

const dropoffFilter = (value: string) => {
  const place = value.toLowerCase();
  if (place.includes('amrapali') || place.includes('gate')) return 'Gate';
  if (place.includes('kaladhungi')) return 'Kaladhungi';
  if (place.includes('tikonia')) return 'Tikonia';
  if (place.includes('kathgodam') || place.includes('railway')) return 'Railway';
  if (place.includes('bus stand') || place.includes('isbt')) return 'ISBT';
  if (place.includes('kusumkhera')) return 'Kusumkhera';
  if (place.includes('lamachaur')) return 'Lamachaur';
  return 'All';
};

const departureMinutes = (time: string) => {
  const match = time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return null;
  const hour = (Number(match[1]) % 12) + (match[3].toUpperCase() === 'PM' ? 12 : 0);
  return hour * 60 + Number(match[2]);
};

export const FindAndOfferRides: React.FC = () => {
  const {
    rides,
    activeBooking,
    completedBookings,
    bookRide,
    cancelBooking,
    completeRide,
    offerRide,
    user,
    campusCondition,
    setCampusCondition,
    language,
    addToast,
  } = useBuggyRide();
  const t = getTranslations(language);
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [upiSplitContext, setUpiSplitContext] = useState<{
    driverName: string;
    route: string;
    farePerPerson: number;
    seatsTotal: number;
  } | null>(null);
  const [splitRiders, setSplitRiders] = useState<number>(2);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [bookingRideId, setBookingRideId] = useState<string | null>(null);
  const [ratingPrompt, setRatingPrompt] = useState<{
    driverName: string;
    route: string;
  } | null>(null);
  const [repeatSchedule, setRepeatSchedule] = useState<boolean>(false);
  const [repeatDays, setRepeatDays] = useState<string[]>([
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
  ]);
  const [brokenAvatars, setBrokenAvatars] = useState<Record<string, boolean>>({});

  const [quickSearch] = useState(readQuickRideSearch);
  const [selectedPickup, setSelectedPickup] = useState<string>(() =>
    pickupFilter(quickSearch?.from || '')
  );
  const [selectedDropoff, setSelectedDropoff] = useState<string>(() =>
    dropoffFilter(quickSearch?.to || '')
  );
  const [selectedVehicleType, setSelectedVehicleType] = useState<string>(() =>
    quickSearch?.vehicle === 'bike' ||
    quickSearch?.vehicle === 'buggy' ||
    quickSearch?.vehicle === 'car' ||
    quickSearch?.vehicle === 'auto' ||
    quickSearch?.vehicle === '4-wheeler'
      ? quickSearch.vehicle
      : 'All'
  );
  const [selectedDepartureBefore, setSelectedDepartureBefore] = useState(
    () => quickSearch?.leaveBy || ''
  );
  const [spareHelmetOnly, setSpareHelmetOnly] = useState<boolean>(false);
  const [maxDetourKm, setMaxDetourKm] = useState<number | null>(null);

  const [isOfferModalOpen, setIsOfferModalOpen] = useState<boolean>(false);
  const [newFrom, setNewFrom] = useState<string>('Hostel Block C (Gate 3)');
  const [newTo, setNewTo] = useState<string>('Tikonia Chouraha (Central Haldwani)');
  const [newVehicleType, setNewVehicleType] = useState<VehicleType>('bike');
  const [newVehicleModel, setNewVehicleModel] = useState<string>(
    user.vehicleModel || 'Royal Enfield 350'
  );
  const [newVehiclePlate, setNewVehiclePlate] = useState<string>(
    user.vehiclePlate || `${CAMPUS_CONFIG.rtoPrefix}DX-4412`
  );
  const [newDepartureTime, setNewDepartureTime] = useState<string>('11:00');
  const [newSeats, setNewSeats] = useState<number>(1);
  const [newPrice, setNewPrice] = useState<number>(40);
  const [newSpareHelmet, setNewSpareHelmet] = useState<boolean>(user.hasExtraHelmet);
  const [newNotes, setNewNotes] = useState<string>('Direct ride. Extra helmet provided.');

  useEffect(() => {
    if (!quickSearch) return;
    try {
      window.sessionStorage.removeItem('buggyride_quick_search');
    } catch (error) {
      console.warn('Unable to clear restored quick ride search preferences.', error);
    }
  }, [quickSearch]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.rides-hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.from('.rides-panel-reveal', {
        y: 28,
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

  const resetAllFilters = () => {
    setSelectedPickup('All');
    setSelectedDropoff('All');
    setSelectedVehicleType('All');
    setSelectedDepartureBefore('');
    setSpareHelmetOnly(false);
    setMaxDetourKm(null);
    setCampusCondition('clear');
  };

  const filteredRides = rides
    .filter((ride) => {
      if (
        selectedPickup !== 'All' &&
        !ride.from.toLowerCase().includes(selectedPickup.toLowerCase())
      ) {
        return false;
      }
      if (
        selectedDropoff !== 'All' &&
        !ride.to.toLowerCase().includes(selectedDropoff.toLowerCase())
      ) {
        return false;
      }
      if (
        selectedVehicleType !== 'All' &&
        (selectedVehicleType === '4-wheeler'
          ? ride.vehicleType !== 'car'
          : ride.vehicleType !== selectedVehicleType)
      ) {
        return false;
      }
      if (selectedDepartureBefore) {
        const departure = departureMinutes(ride.departureTime);
        const [hour, minute] = selectedDepartureBefore.split(':').map(Number);
        if (
          departure !== null &&
          !Number.isNaN(hour) &&
          !Number.isNaN(minute) &&
          departure > hour * 60 + minute
        ) {
          return false;
        }
      }
      if (spareHelmetOnly && !ride.spareHelmetIncluded) {
        return false;
      }
      if (
        maxDetourKm !== null &&
        estimateHaldwaniDetourKm(ride.from, ride.to) > maxDetourKm
      ) {
        return false;
      }
      if (
        campusCondition === 'exam' &&
        !ride.isExamPunctual &&
        (departureMinutes(ride.departureTime) ?? 9999) > 8 * 60 + 30
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (campusCondition === 'rain') {
        const aCovered = a.vehicleType !== 'bike';
        const bCovered = b.vehicleType !== 'bike';
        if (aCovered && !bCovered) return -1;
        if (!aCovered && bCovered) return 1;
      }
      return 0;
    });

  const handleOfferRideSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const [rawHour, rawMinute] = newDepartureTime.split(':').map(Number);
    const hour = Number.isNaN(rawHour) ? 11 : rawHour;
    const minute = Number.isNaN(rawMinute) ? 0 : rawMinute;
    const departureTime = `${String(hour % 12 || 12).padStart(2, '0')}:${String(
      minute
    ).padStart(2, '0')}${hour >= 12 ? 'PM' : 'AM'}`;
    const fairCap = calculateFairFuelCapInr(newVehicleType, 8, Number(newSeats));
    const cappedPrice = Math.min(Number(newPrice), fairCap);
    offerRide({
      from: newFrom,
      to: newTo,
      vehicleType: newVehicleType,
      vehicleModel: newVehicleModel,
      vehiclePlate: newVehiclePlate,
      departureTime,
      totalSeats: Number(newSeats),
      spareHelmetIncluded: newSpareHelmet,
      pricePerSeat: cappedPrice,
      notes: repeatSchedule
        ? `${newNotes} [Repeats: ${repeatDays.join(', ')}]`
        : newNotes,
      repeatDays: repeatSchedule ? repeatDays : undefined,
    });
    if (repeatSchedule && repeatDays.length > 0) {
      try {
        const existing = JSON.parse(
          window.localStorage.getItem('buggyride_recurring_commutes') || '[]'
        ) as unknown[];
        const nextEntry = {
          id: `RC-${Date.now()}`,
          from: newFrom,
          to: newTo,
          departureTime,
          vehicleType: newVehicleType,
          seats: Number(newSeats),
          pricePerSeat: cappedPrice,
          spareHelmet: newSpareHelmet,
          days: repeatDays,
          active: true,
        };
        window.localStorage.setItem(
          'buggyride_recurring_commutes',
          JSON.stringify(
            [nextEntry, ...(Array.isArray(existing) ? existing : [])].slice(0, 6)
          )
        );
      } catch {
        // Ignore storage errors
      }
    }
    if (Number(newPrice) > fairCap) {
      addToast(
        `Fuel split capped at ₹${fairCap}/seat per campus fair-sharing guardrail.`,
        'info'
      );
    }
    setIsOfferModalOpen(false);
  };

  return (
    <div ref={pageRef} className="space-y-6 pb-16">
      {/* Editorial Story Header Matching Home Screen */}
      <div className="story-panel relative overflow-hidden rounded-[2rem] border border-emerald-500/20 bg-[#0A0F1E] p-6 text-white shadow-[0_20px_55px_rgba(0,0,0,0.28)] sm:p-8">
        <div className="bg-hero-dot-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2.5">
            <div className="rides-hero-stagger inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              <span>01 // LIVE RIDE BOARD &amp; FUEL SPLIT</span>
            </div>
            <h1 className="rides-hero-stagger font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              {t.pages.ridesTitle}
            </h1>
            <p className="rides-hero-stagger max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              {t.pages.ridesSubtitle}
            </p>
            {quickSearch && (
              <p className="rides-hero-stagger inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-200">
                <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                Quick search: {quickSearch.from || 'Any pickup'} →{' '}
                {quickSearch.to || 'Any destination'}
                {quickSearch.leaveBy && ` · before ${quickSearch.leaveBy}`}
              </p>
            )}
          </div>

          <div className="rides-hero-stagger flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSplitRiders(2);
                setUpiSplitContext({
                  driverName: activeBooking?.driverName || user.name,
                  route: activeBooking
                    ? `${activeBooking.from} → ${activeBooking.to}`
                    : 'Amrapali Gate 1 → Haldwani City',
                  farePerPerson: activeBooking?.priceTotal || 35,
                  seatsTotal: 2,
                });
              }}
              className="btn-shimmer flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-4 py-2.5 text-xs font-bold text-amber-200 backdrop-blur-md transition-all hover:scale-[1.02] hover:bg-amber-500/25 active:scale-95 sm:text-sm"
            >
              <IndianRupee className="h-4 w-4 text-amber-300" />
              <span>{t.pages.upiSplitQr}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsOfferModalOpen(true)}
              className="btn-shimmer flex cursor-pointer items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition-all hover:scale-[1.02] hover:bg-emerald-400 active:scale-95 sm:text-sm"
            >
              <PlusCircle className="h-4 w-4" />
              <span>{t.pages.offerRide}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Weather-Aware & Exam-Slot Smart Campus Conditions Bar */}
      <div className="rides-panel-reveal scene-card flex flex-col justify-between gap-3 rounded-2xl border border-[#E2E8F0] border-t-white/80 bg-white/90 p-4 shadow-xs backdrop-blur-md dark:border-slate-800 dark:border-t-white/10 dark:bg-[#111827]/90 md:flex-row md:items-center">
        <div className="flex shrink-0 items-center gap-2 text-xs font-bold text-gray-700 dark:text-gray-300">
          <span className="h-2.5 w-2.5 animate-ping rounded-full bg-emerald-500" />
          <span>Campus Commute Mode:</span>
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCampusCondition('clear')}
            className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
              campusCondition === 'clear'
                ? 'bg-amber-100 text-amber-900 shadow-xs ring-1 ring-amber-500/40 dark:bg-amber-950/60 dark:text-amber-200'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400'
            }`}
          >
            <Sun className="h-3.5 w-3.5 text-amber-500" />
            <span>☀️ Clear Weather</span>
          </button>

          <button
            type="button"
            onClick={() => setCampusCondition('rain')}
            className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
              campusCondition === 'rain'
                ? 'animate-pulse bg-blue-100 text-blue-900 shadow-xs ring-2 ring-blue-500/50 dark:bg-blue-950/60 dark:text-blue-200'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400'
            }`}
          >
            <CloudRain className="h-3.5 w-3.5 text-blue-500" />
            <span>🌧️ Monsoon Rain Mode</span>
          </button>

          <button
            type="button"
            onClick={() => setCampusCondition('exam')}
            className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
              campusCondition === 'exam'
                ? 'bg-purple-100 text-purple-900 shadow-xs ring-2 ring-purple-500/50 dark:bg-purple-950/60 dark:text-purple-200'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 text-purple-500" />
            <span>📝 9:00 AM Exam Slot</span>
          </button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => setSpareHelmetOnly((prev) => !prev)}
            className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
              spareHelmetOnly
                ? 'bg-emerald-100 text-emerald-900 shadow-xs ring-2 ring-emerald-500/50 dark:bg-emerald-950/60 dark:text-emerald-200'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400'
            }`}
          >
            <motion.span
              animate={{
                rotate: spareHelmetOnly ? [0, -14, 10, 0] : 0,
                scale: spareHelmetOnly ? [1, 1.2, 1] : 1,
              }}
              transition={{ type: 'spring', stiffness: 450, damping: 20 }}
              className="inline-flex"
            >
              <HardHat className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            </motion.span>
            <span>Spare Helmet Only</span>
          </motion.button>
        </div>
      </div>

      {campusCondition === 'rain' && (
        <div className="animate-fade-in flex items-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50 p-3.5 text-xs text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
          <CloudRain className="h-5 w-5 shrink-0 text-blue-600" />
          <p className="leading-relaxed">
            <strong>Monsoon Rain Alert:</strong> Automatically prioritizing all-weather
            covered 4-wheelers and official Amrapali e-buggy shuttles over open bikes for
            campus safety.
          </p>
        </div>
      )}

      {campusCondition === 'exam' && (
        <div className="animate-fade-in flex items-center gap-2.5 rounded-xl border border-purple-200 bg-purple-50 p-3.5 text-xs text-purple-900 dark:border-purple-900 dark:bg-purple-950/40 dark:text-purple-200">
          <BookOpen className="h-5 w-5 shrink-0 text-purple-600" />
          <p className="leading-relaxed">
            <strong>Exam Punctuality Mode:</strong> Filtering rides departing before 08:30
            AM with high-trust student drivers (4.8★+) guaranteeing on-time examination
            block arrival.
          </p>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Filter Bar */}
          <div className="rides-panel-reveal space-y-4 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-xs dark:border-[#1F2937] dark:bg-[#111827] sm:p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              <Filter className="h-3.5 w-3.5" />
              <span>Filter Campus Commutes</span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-gray-600 dark:text-gray-400">
                  Pickup Location
                </label>
                <select
                  value={selectedPickup}
                  onChange={(e) => setSelectedPickup(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-2.5 text-xs text-gray-900 focus:ring-2 focus:ring-emerald-500 dark:border-[#334155] dark:bg-[#1F2937] dark:text-white"
                >
                  <option value="All">All Pickup Points</option>
                  <option value="Gate">Amrapali University Main Gate</option>
                  <option value="Engineering">Gate 2 Engineering Block</option>
                  <option value="Hostel">Hostel Block C (Gate 3)</option>
                  <option value="GH">Girls Hostel 2 (GH-2)</option>
                  <option value="Academic">Main Academic Block 4</option>
                  <option value="Kaladhungi">Kaladhungi Road</option>
                  <option value="Lamachaur">Lamachaur Chowk</option>
                  <option value="Kusumkhera">Kusumkhera Crossing</option>
                  <option value="Tikonia">Tikonia Chouraha</option>
                  <option value="Railway">Haldwani Railway Station</option>
                  <option value="ISBT">Haldwani Bus Stand</option>
                </select>
              </div>

              <label className="block max-w-xs">
                <span className="mb-1 block text-[11px] font-semibold text-gray-600 dark:text-gray-400">
                  Leave by
                </span>
                <input
                  type="time"
                  value={selectedDepartureBefore}
                  onChange={(event) => setSelectedDepartureBefore(event.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-2.5 text-xs text-gray-900 dark:border-[#334155] dark:bg-[#1F2937] dark:text-white"
                />
              </label>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-gray-600 dark:text-gray-400">
                  Drop-off Destination
                </label>
                <select
                  value={selectedDropoff}
                  onChange={(e) => setSelectedDropoff(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-2.5 text-xs text-gray-900 focus:ring-2 focus:ring-emerald-500 dark:border-[#334155] dark:bg-[#1F2937] dark:text-white"
                >
                  <option value="All">All Drop-offs</option>
                  <option value="Tikonia">Tikonia Chouraha (Central Haldwani)</option>
                  <option value="Railway">Kathgodam / Haldwani Railway Station</option>
                  <option value="Gate">Amrapali University Main Gate</option>
                  <option value="Kaladhungi">Kaladhungi Road</option>
                  <option value="Kusumkhera">Kusumkhera Crossing</option>
                  <option value="Lamachaur">Lamachaur Chowk</option>
                  <option value="ISBT">Haldwani Bus Stand</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-2 dark:border-gray-800">
              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                {[
                  { id: 'All', label: 'All Vehicles' },
                  { id: 'bike', label: 'Bike / Two-Wheeler' },
                  { id: '4-wheeler', label: 'All 4-Wheelers' },
                  { id: 'buggy', label: 'Campus E-Buggy' },
                  { id: 'auto', label: 'Shared E-Auto' },
                  { id: 'car', label: 'Hatchback / Sedan' },
                ].map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setSelectedVehicleType(pill.id)}
                    className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                      selectedVehicleType === pill.id
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              <label className="flex shrink-0 cursor-pointer select-none items-center gap-2">
                <input
                  type="checkbox"
                  checked={spareHelmetOnly}
                  onChange={(e) => setSpareHelmetOnly(e.target.checked)}
                  className="peer sr-only"
                />
                <div className="peer relative h-5 w-9 rounded-full bg-gray-300 after:absolute after:left-[2px] after:top-[2px] after:h-4 after:w-4 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-emerald-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none dark:border-gray-600 dark:bg-gray-700" />
                <span className="flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-gray-700 dark:text-gray-300">
                  <HardHat className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Spare Helmet Only</span>
                </span>
              </label>
            </div>

            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-gray-100 pt-2 text-[11px] dark:border-gray-800">
              <span className="mr-1 shrink-0 font-bold uppercase tracking-wider text-gray-400">
                Max Detour:
              </span>
              {[
                { label: 'Any Detour', val: null },
                { label: '≤ 500 m', val: 0.5 },
                { label: '≤ 1 km', val: 1.0 },
                { label: '≤ 2 km', val: 2.0 },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setMaxDetourKm(opt.val)}
                  className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 font-mono font-semibold transition-all ${
                    maxDetourKm === opt.val
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Ride Feed List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1 text-xs text-gray-500 dark:text-gray-400">
              <span>
                Showing <strong>{filteredRides.length}</strong> available rides
              </span>
              <span>Updated in real-time</span>
            </div>

            {filteredRides.length === 0 ? (
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center dark:border-[#1F2937] dark:bg-[#111827]">
                <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                  No rides match your current filters.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-3 cursor-pointer text-xs font-bold text-emerald-600 hover:underline"
                >
                  Reset all filters
                </button>
              </div>
            ) : (
              filteredRides.map((ride, index) => {
                const isFull = ride.availableSeats <= 0;
                const isMyRide = activeBooking?.rideId === ride.id;
                const detourKm = estimateHaldwaniDetourKm(ride.from, ride.to);
                const fairCap = calculateFairFuelCapInr(
                  ride.vehicleType,
                  8,
                  ride.totalSeats
                );
                const isWithinFairCap = ride.pricePerSeat <= fairCap;
                const avatarSrc = brokenAvatars[ride.id]
                  ? DEFAULT_AVATAR
                  : ride.driverAvatar || DEFAULT_AVATAR;

                return (
                  <div
                    key={ride.id}
                    className="stagger-item"
                    style={{ '--stagger': index } as React.CSSProperties}
                  >
                    <Tilt3DCard className="scene-card space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition-all duration-200 hover:border-emerald-500/40 hover:shadow-[0_12px_32px_rgba(16,185,129,0.18)] dark:border-[#1F2937] dark:bg-[#111827]">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={avatarSrc}
                            alt={ride.driverName}
                            onError={() =>
                              setBrokenAvatars((prev) => ({ ...prev, [ride.id]: true }))
                            }
                            className="h-11 w-11 rounded-full border border-emerald-500 object-cover"
                          />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-bold text-gray-900 dark:text-white">
                                {ride.driverName}
                              </span>
                              {ride.verified && (
                                <span title="Amrapali Verified Student">
                                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-gray-500 dark:text-gray-400">
                              {ride.driverDept} • ★ {ride.rating.toFixed(1)}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            {ride.vehicleType !== 'bike' && (
                              <span className="inline-flex items-center rounded-full border border-blue-300 bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800 dark:border-blue-800 dark:bg-blue-950/70 dark:text-blue-300">
                                🌧️ Covered Vehicle
                              </span>
                            )}
                            {ride.isExamPunctual && (
                              <span className="inline-flex items-center rounded-full border border-purple-300 bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-800 dark:border-purple-800 dark:bg-purple-950/70 dark:text-purple-300">
                                📝 Exam Punctual
                              </span>
                            )}
                            {ride.spareHelmetIncluded && (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                                <span className="relative flex h-2 w-2">
                                  <span className="absolute inline-flex h-full w-full animate-custom-ping rounded-full bg-emerald-500 opacity-75" />
                                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
                                </span>
                                <HardHat className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                                <span>Spare Helmet ✓</span>
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-xs font-bold text-gray-600 dark:text-gray-300">
                            {ride.vehiclePlate}
                          </span>
                          <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            +{detourKm.toFixed(1)} km detour
                          </span>
                        </div>
                      </div>

                      <div className="relative overflow-hidden rounded-xl border border-emerald-900/10 dark:border-emerald-300/10">
                        <AnimatedVehicleIllustration
                          type={ride.vehicleType}
                          spareHelmet={ride.spareHelmetIncluded}
                          className="h-[130px] sm:h-[150px]"
                        />
                        <div className="pointer-events-none absolute inset-x-2 bottom-2 flex items-center justify-between gap-2">
                          <span className="max-w-[72%] truncate rounded-full border border-white/10 bg-slate-950/75 px-3 py-1.5 text-[10px] font-bold text-white backdrop-blur-md">
                            {ride.vehicleModel}
                          </span>
                          <span className="rounded-full border border-emerald-300/25 bg-slate-950/75 px-2.5 py-1.5 font-mono text-[9px] font-bold text-emerald-200 backdrop-blur-md">
                            {ride.availableSeats}/{ride.totalSeats} SEATS
                          </span>
                        </div>
                      </div>

                      <div className="rounded-xl bg-gray-50 p-3.5 text-xs dark:bg-gray-800/40">
                        <div className="flex items-stretch gap-3">
                          <div className="flex shrink-0 flex-col items-center py-1">
                            <span className="relative flex h-2.5 w-2.5">
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
                            </span>
                            <div className="my-1 w-0.5 flex-1 border-l-2 border-dashed border-emerald-400/60 dark:border-emerald-500/50" />
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                          </div>
                          <div className="flex flex-1 flex-col justify-between gap-2.5">
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                Pickup
                              </p>
                              <p className="font-semibold text-gray-900 dark:text-gray-200">
                                {ride.from}
                              </p>
                            </div>
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                Drop-off
                              </p>
                              <p className="font-semibold text-gray-900 dark:text-gray-200">
                                {ride.to}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className="italic text-gray-500 dark:text-gray-400">
                          &ldquo;{ride.notes || `${ride.vehicleModel}`}&rdquo;
                        </span>
                        <span className="flex items-center gap-1 font-semibold text-gray-700 dark:text-gray-300">
                          <Clock className="h-3.5 w-3.5 text-gray-400" /> Departs:{' '}
                          {ride.departureTime}
                        </span>
                      </div>

                      <div className="flex items-center justify-between border-t border-gray-100 pt-2 dark:border-gray-800">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-gray-500">
                            Seats:
                          </span>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: ride.totalSeats }).map((_, idx) => {
                              const isAvailable = idx < ride.availableSeats;
                              return (
                                <span
                                  key={idx}
                                  title={
                                    isAvailable ? 'Available Seat' : 'Occupied'
                                  }
                                  className={`h-3 w-3 rounded-full ${
                                    isAvailable
                                      ? 'bg-emerald-500 ring-2 ring-emerald-500/20'
                                      : 'bg-gray-300 dark:bg-gray-700'
                                  }`}
                                />
                              );
                            })}
                          </div>
                          <span className="ml-1 text-[11px] text-gray-500">
                            ({ride.availableSeats} of {ride.totalSeats} left)
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <span className="block text-[10px] leading-none text-gray-400">
                              {isWithinFairCap ? 'Fair Cap ✓' : 'UPI Split'}
                            </span>
                            <span className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                              ₹{ride.pricePerSeat}
                            </span>
                          </div>

                          {isMyRide ? (
                            <span className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                              Booked by You ✓
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={isFull || bookingRideId !== null}
                              onClick={async () => {
                                setBookingRideId(ride.id);
                                try {
                                  if (await bookRide(ride.id)) {
                                    setIsCheckoutOpen(true);
                                  }
                                } finally {
                                  setBookingRideId(null);
                                }
                              }}
                              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                                isFull
                                  ? 'cursor-not-allowed bg-gray-200 text-gray-400 dark:bg-gray-800'
                                  : 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 hover:shadow active:scale-95'
                              }`}
                            >
                              {isFull
                                ? 'Ride Full'
                                : bookingRideId === ride.id
                                  ? 'Reserving…'
                                  : 'Book Seat'}
                            </button>
                          )}
                        </div>
                      </div>
                    </Tilt3DCard>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Pinned Active Ride Pass Card */}
        <div className="sticky top-24 space-y-4 lg:col-span-4">
          <div className="scene-card space-y-5 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-lg dark:border-[#1F2937] dark:bg-[#111827]">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
              <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Active Ride Pass
              </h3>
              {activeBooking ? (
                <span className="animate-pulse rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  Confirmed
                </span>
              ) : (
                <span className="text-[10px] font-semibold text-gray-400">
                  No Active Booking
                </span>
              )}
            </div>

            {activeBooking ? (
              <div className="space-y-4">
                {activeBooking.paymentStatus === 'PAID' ? (
                  <div className="space-y-1 rounded-xl border border-emerald-400/50 bg-emerald-50 p-4 text-center shadow-[0_0_24px_rgba(16,185,129,0.22)] dark:border-emerald-500/40 dark:bg-emerald-950/40">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      Pickup Verification Start OTP
                    </span>
                    <div className="font-mono text-3xl font-extrabold tracking-widest text-emerald-700 drop-shadow-[0_0_10px_rgba(16,185,129,0.35)] dark:text-emerald-300">
                      {activeBooking.startOtp}
                    </div>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      Share this 4-digit OTP with {activeBooking.driverName} before
                      starting.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 rounded-xl border border-amber-400/50 bg-amber-50/90 p-4 text-center dark:border-amber-500/40 dark:bg-amber-950/30">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                      <Lock className="h-3.5 w-3.5" />
                      Start OTP Locked Until Payment Verified
                    </span>
                    <div className="select-none font-mono text-3xl font-extrabold tracking-widest text-amber-700/70 dark:text-amber-300/70">
                      • • • •
                    </div>
                    <p className="text-[11px] text-amber-800/80 dark:text-amber-200/80">
                      {activeBooking.paymentStatus === 'UTR_SUBMITTED'
                        ? 'UTR submitted. Waiting for driver verification to unlock your 4-digit boarding OTP.'
                        : 'Complete Razorpay checkout or submit your UPI UTR below to unlock your boarding OTP.'}
                    </p>
                  </div>
                )}

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between border-b border-gray-100 py-1 dark:border-gray-800">
                    <span className="text-gray-500">Driver</span>
                    <span className="font-bold text-gray-900 dark:text-white">
                      {activeBooking.driverName}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gray-100 py-1 dark:border-gray-800">
                    <span className="text-gray-500">Vehicle</span>
                    <span className="font-bold text-gray-900 dark:text-white">
                      {activeBooking.vehicleModel}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gray-100 py-1 dark:border-gray-800">
                    <span className="text-gray-500">Plate No.</span>
                    <span className="font-mono font-bold text-gray-900 dark:text-white">
                      {activeBooking.vehiclePlate}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gray-100 py-1 dark:border-gray-800">
                    <span className="text-gray-500">Route</span>
                    <span className="max-w-[180px] truncate text-right font-semibold text-gray-900 dark:text-white">
                      {activeBooking.from} → {activeBooking.to}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-gray-500">Fuel Split Due</span>
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      ₹{activeBooking.priceTotal} via UPI
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={cancelBooking}
                    className="cursor-pointer rounded-xl border border-red-300 px-3 py-2.5 text-xs font-bold text-red-600 transition-colors hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/30"
                  >
                    Cancel Seat
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const info = {
                        driverName: activeBooking.driverName,
                        route: `${activeBooking.from} → ${activeBooking.to}`,
                      };
                      completeRide();
                      setRatingPrompt(info);
                    }}
                    className="cursor-pointer rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700"
                  >
                    Mark Done ✓
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsCheckoutOpen(true)}
                  className="btn-shimmer flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-700"
                >
                  <IndianRupee className="h-3.5 w-3.5" />
                  <span>
                    {activeBooking.paymentStatus === 'PAID'
                      ? 'View Digital Receipt'
                      : activeBooking.paymentStatus === 'UTR_SUBMITTED'
                        ? 'UTR Submitted • View Status'
                        : `Complete Checkout (₹${activeBooking.priceTotal})`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSplitRiders(2);
                    setUpiSplitContext({
                      driverName: activeBooking.driverName,
                      route: `${activeBooking.from} → ${activeBooking.to}`,
                      farePerPerson: activeBooking.priceTotal,
                      seatsTotal: 2,
                    });
                  }}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-amber-300/60 bg-amber-50 px-3 py-2.5 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:bg-amber-900/50"
                >
                  <IndianRupee className="h-3.5 w-3.5 text-amber-600" />
                  <span>Open UPI Fuel Split QR (₹{activeBooking.priceTotal})</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3 py-6 text-center">
                <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                  Book any seat from the campus feed on the left to generate your 4-digit
                  start OTP pass here.
                </p>
              </div>
            )}
          </div>

          {completedBookings.length > 0 && (
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-[#131B2E]">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                  Recent completed rides
                </h3>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
                  {completedBookings.length}
                </span>
              </div>
              <ul className="space-y-2">
                {completedBookings.slice(0, 3).map(booking => (
                  <li key={booking.bookingId} className="flex items-start justify-between gap-3 text-xs">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-slate-800 dark:text-slate-200">
                        {booking.from} → {booking.to}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        {booking.driverName} · {booking.bookedAt}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono font-bold text-slate-700 dark:text-slate-300">
                      ₹{booking.priceTotal}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-1 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-300">
            <p className="flex items-center gap-1.5 font-bold">
              <AlertCircle className="h-4 w-4 text-amber-600" /> Campus Helmet Rule (
              {CAMPUS_CONFIG.universityShortName})
            </p>
            <p className="text-[11px] leading-relaxed text-amber-800/90 dark:text-amber-300/80">
              Both rider and pillion must wear ISI-marked helmets when entering or exiting
              university gates.
            </p>
          </div>
        </div>
      </div>

      <BookingCheckoutModal
        booking={activeBooking}
        user={user}
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />

      <RideRatingModal
        isOpen={Boolean(ratingPrompt)}
        driverName={ratingPrompt?.driverName || ''}
        route={ratingPrompt?.route || ''}
        onClose={() => setRatingPrompt(null)}
      />

      {/* UPI Fuel Cost Splitter QR Modal */}
      {upiSplitContext &&
        typeof document !== 'undefined' &&
        createPortal((() => {
          const totalPoolFare =
            upiSplitContext.farePerPerson * Math.max(1, upiSplitContext.seatsTotal);
          const perRiderShare = Math.max(
            10,
            Math.round(totalPoolFare / Math.max(1, splitRiders))
          );
          const upiUri = `upi://pay?pa=${encodeURIComponent(user.upiId || 'buggyride@upi')}&pn=${encodeURIComponent(upiSplitContext.driverName)}&am=${perRiderShare}&cu=INR&tn=${encodeURIComponent('BuggyRide Campus Fuel Split')}`;
          return (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm animate-fade-in"
            >
              <div className="relative my-auto w-full max-w-md space-y-4 rounded-2xl border border-[#E2E8F0] bg-white/95 p-6 shadow-2xl backdrop-blur-xl animate-modal-in dark:border-slate-800 dark:bg-[#111827]/95">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
                  <div className="flex items-center gap-2">
                    <span className="rounded-xl bg-emerald-100 p-2 text-emerald-600 dark:bg-emerald-950/60">
                      <IndianRupee className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="font-display text-base font-bold text-gray-900 dark:text-white">
                        UPI Fuel Cost Splitter
                      </h3>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        {upiSplitContext.route}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUpiSplitContext(null)}
                    className="cursor-pointer text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="flex flex-col items-center justify-center space-y-3 rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/80">
                  <div className="rounded-2xl border border-gray-200 bg-white p-3.5 shadow-sm">
                    <QRCodeSVG
                      value={upiUri}
                      size={168}
                      level="M"
                      bgColor="#FFFFFF"
                      fgColor="#0F172A"
                    />
                  </div>
                  <div className="text-center">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      Fair Split Per Rider
                    </span>
                    <span className="font-mono text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                      ₹{perRiderShare}
                    </span>
                    <span className="mt-0.5 block font-mono text-[11px] text-gray-500">
                      Pay to {user.upiId || 'buggyride@upi'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs dark:border-emerald-800/50 dark:bg-emerald-950/30">
                  <span className="font-semibold text-gray-700 dark:text-gray-200">
                    Co-Riders Splitting Cost:
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[2, 3, 4].map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setSplitRiders(count)}
                        className={`cursor-pointer rounded-lg px-2.5 py-1 font-mono font-bold transition-colors ${
                          splitRiders === count
                            ? 'bg-emerald-600 text-white'
                            : 'border border-gray-200 bg-white text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                        }`}
                      >
                        {count}x
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(
                        user.upiId || 'buggyride@upi'
                      );
                      addToast(
                        `Copied UPI ID (${user.upiId || 'buggyride@upi'})`,
                        'success'
                      );
                    }}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-gray-200 px-3 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy UPI ID</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUpiSplitContext(null)}
                    className="flex-1 cursor-pointer rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          );
        })(), document.body)}

      {/* Offer a Ride Modal (Centered portal dialog) */}
      {isOfferModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm animate-fade-in"
          >
            <div className="relative my-auto max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white/95 p-6 shadow-2xl backdrop-blur-xl animate-modal-in dark:border-slate-800 dark:bg-[#111827]/95">
              <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
                <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white">
                  Offer a Campus Ride
                </h3>
                <button
                  onClick={() => setIsOfferModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleOfferRideSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block font-semibold text-gray-700 dark:text-gray-300">
                      Pickup Point
                    </label>
                    <input
                      type="text"
                      required
                      list="ride-post-stops"
                      value={newFrom}
                      onChange={(e) => setNewFrom(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 text-gray-900 focus:ring-2 focus:ring-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-semibold text-gray-700 dark:text-gray-300">
                      Destination
                    </label>
                    <input
                      type="text"
                      required
                      list="ride-post-stops"
                      value={newTo}
                      onChange={(e) => setNewTo(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 text-gray-900 focus:ring-2 focus:ring-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                </div>
                <datalist id="ride-post-stops">
                  {CAMPUS_CONFIG.popularStops.map(stop => <option key={stop} value={stop} />)}
                </datalist>

                <div
                  role="group"
                  aria-label="Choose a vehicle type"
                  className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                >
                  {VEHICLE_OPTIONS.map((option) => (
                    <button
                      key={option.type}
                      type="button"
                      aria-pressed={newVehicleType === option.type}
                      onClick={() => {
                        setNewVehicleType(option.type);
                        setNewVehicleModel(option.defaultModel);
                        setNewSeats(option.seats);
                      }}
                      className={`cursor-pointer overflow-hidden rounded-xl border p-1.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                        newVehicleType === option.type
                          ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/25 dark:bg-emerald-950/40'
                          : 'border-gray-200 bg-gray-50 hover:border-emerald-300 dark:border-gray-700 dark:bg-gray-800/70'
                      }`}
                    >
                      <AnimatedVehicleIllustration
                        type={option.type}
                        spareHelmet={option.type === 'bike'}
                        className="h-[74px] rounded-lg"
                      />
                      <span className="mt-1 block truncate px-1 text-[10px] font-extrabold text-gray-900 dark:text-white">
                        {option.label}
                      </span>
                      <span className="block truncate px-1 pb-1 text-[9px] text-gray-500 dark:text-gray-400">
                        {option.note}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <div>
                    <label className="mb-1 block font-semibold text-gray-700 dark:text-gray-300">
                      Seats Offered
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="6"
                      required
                      value={newSeats}
                      onChange={(e) => setNewSeats(Number(e.target.value))}
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 text-gray-900 focus:ring-2 focus:ring-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-semibold text-gray-700 dark:text-gray-300">
                      UPI Split (₹){' '}
                      <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400">
                        Max ₹
                        {calculateFairFuelCapInr(
                          newVehicleType,
                          8,
                          Number(newSeats)
                        )}
                      </span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="200"
                      required
                      value={newPrice}
                      onChange={(e) => setNewPrice(Number(e.target.value))}
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 text-gray-900 focus:ring-2 focus:ring-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block font-semibold text-gray-700 dark:text-gray-300">
                      Vehicle Model
                    </label>
                    <input
                      type="text"
                      required
                      value={newVehicleModel}
                      onChange={(e) => setNewVehicleModel(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-semibold text-gray-700 dark:text-gray-300">
                      Vehicle Plate No.
                    </label>
                    <input
                      type="text"
                      required
                      value={newVehiclePlate}
                      onChange={(e) => setNewVehiclePlate(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 font-mono uppercase text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold text-gray-700 dark:text-gray-300">
                      Departure Time
                    </label>
                    <input
                      type="time"
                      required
                      value={newDepartureTime}
                      onChange={(e) => setNewDepartureTime(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 font-mono text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-gray-700 dark:text-gray-300">
                      Ride Notes
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={newNotes}
                      onChange={(e) => setNewNotes(e.target.value)}
                      placeholder="Pickup details or route notes"
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 dark:border-indigo-800/50 dark:bg-indigo-950/30">
                  <label className="flex cursor-pointer items-center justify-between gap-2">
                    <span className="font-semibold text-indigo-900 dark:text-indigo-200">
                      Repeat Schedule (Daily Commute)
                    </span>
                    <input
                      type="checkbox"
                      checked={repeatSchedule}
                      onChange={(e) => setRepeatSchedule(e.target.checked)}
                      className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500"
                    />
                  </label>
                  {repeatSchedule && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => {
                        const active = repeatDays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() =>
                              setRepeatDays((prev) =>
                                prev.includes(day)
                                  ? prev.filter((d) => d !== day)
                                  : [...prev, day]
                              )
                            }
                            className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                              active
                                ? 'bg-indigo-600 text-white'
                                : 'bg-white text-gray-600 dark:bg-gray-800 dark:text-gray-300'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-800/50 dark:bg-emerald-950/30">
                  <input
                    type="checkbox"
                    checked={newSpareHelmet}
                    onChange={(e) => setNewSpareHelmet(e.target.checked)}
                    className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="flex items-center gap-1.5 font-semibold text-emerald-900 dark:text-emerald-300">
                    <HardHat className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span>
                      I am providing a certified spare helmet for the pillion / co-rider
                    </span>
                  </span>
                </label>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsOfferModalOpen(false)}
                    className="flex-1 cursor-pointer rounded-xl border border-gray-300 px-4 py-3 font-semibold text-gray-700 dark:border-gray-700 dark:text-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 cursor-pointer rounded-xl bg-emerald-600 px-4 py-3 font-bold text-white hover:bg-emerald-700"
                  >
                    Publish Ride
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};