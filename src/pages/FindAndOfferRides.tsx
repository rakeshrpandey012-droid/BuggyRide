import React, { useEffect, useState } from 'react';
import { useBuggyRide } from '../context/BuggyRideContext';
import { CAMPUS_CONFIG } from '../config/campusConfig';
import { calculateFairFuelCapInr, estimateHaldwaniDetourKm } from '../utils/geoFence';
import type { VehicleType } from '../types';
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
  X
} from 'lucide-react';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { BookingCheckoutModal } from '../components/BookingCheckoutModal';

interface QuickRideSearch {
  from: string;
  to: string;
  vehicle: string;
  leaveBy: string;
}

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
  if (place.includes('gate') || place.includes('amrapali')) return 'Gate 1';
  if (place.includes('academic')) return 'Academic';
  return 'All';
};

const dropoffFilter = (value: string) => {
  const place = value.toLowerCase();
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
  const hour = Number(match[1]) % 12 + (match[3].toUpperCase() === 'PM' ? 12 : 0);
  return hour * 60 + Number(match[2]);
};

export const FindAndOfferRides: React.FC = () => {
  const { 
    rides, 
    activeBooking, 
    bookRide, 
    cancelBooking, 
    completeRide, 
    offerRide, 
    user,
    campusCondition,
    setCampusCondition,
    addToast
  } = useBuggyRide();

  // UPI Fuel Cost Splitter Modal & Checkout Modal State
  const [upiSplitContext, setUpiSplitContext] = useState<{
    driverName: string;
    route: string;
    farePerPerson: number;
    seatsTotal: number;
  } | null>(null);
  const [splitRiders, setSplitRiders] = useState<number>(2);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);

  // Filters
  const [quickSearch] = useState(readQuickRideSearch);
  const [selectedPickup, setSelectedPickup] = useState<string>(() => pickupFilter(quickSearch?.from || ''));
  const [selectedDropoff, setSelectedDropoff] = useState<string>(() => dropoffFilter(quickSearch?.to || ''));
  const [selectedVehicleType, setSelectedVehicleType] = useState<string>(() => (
    quickSearch?.vehicle === 'bike' || quickSearch?.vehicle === 'car' || quickSearch?.vehicle === '4-wheeler'
      ? quickSearch.vehicle
      : 'All'
  ));
  const [selectedDepartureBefore, setSelectedDepartureBefore] = useState(() => quickSearch?.leaveBy || '');
  const [spareHelmetOnly, setSpareHelmetOnly] = useState<boolean>(false);
  const [maxDetourKm, setMaxDetourKm] = useState<number | null>(null);

  // Offer Ride Modal State
  const [isOfferModalOpen, setIsOfferModalOpen] = useState<boolean>(false);
  const [newFrom, setNewFrom] = useState<string>('Hostel Block C (Gate 3)');
  const [newTo, setNewTo] = useState<string>('Tikonia Chouraha (Central Haldwani)');
  const [newVehicleType, setNewVehicleType] = useState<VehicleType>('bike');
  const [newVehicleModel, setNewVehicleModel] = useState<string>(user.vehicleModel || 'Royal Enfield 350');
  const [newVehiclePlate, setNewVehiclePlate] = useState<string>(user.vehiclePlate || `${CAMPUS_CONFIG.rtoPrefix}DX-4412`);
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

  // Filtering & Condition Logic
  const filteredRides = rides.filter(ride => {
    if (selectedPickup !== 'All' && !ride.from.toLowerCase().includes(selectedPickup.toLowerCase())) {
      return false;
    }
    if (selectedDropoff !== 'All' && !ride.to.toLowerCase().includes(selectedDropoff.toLowerCase())) {
      return false;
    }
    if (
      selectedVehicleType !== 'All'
      && (selectedVehicleType === '4-wheeler' ? ride.vehicleType === 'bike' : ride.vehicleType !== selectedVehicleType)
    ) {
      return false;
    }
    if (selectedDepartureBefore) {
      const departure = departureMinutes(ride.departureTime);
      const [hour, minute] = selectedDepartureBefore.split(':').map(Number);
      if (departure !== null && departure > hour * 60 + minute) return false;
    }
    if (spareHelmetOnly && !ride.spareHelmetIncluded) {
      return false;
    }
    if (maxDetourKm !== null && estimateHaldwaniDetourKm(ride.from, ride.to) > maxDetourKm) {
      return false;
    }
    // Exam Slot filter: filter high-trust drivers (>= 4.8) departing before 8:30 AM
    if (campusCondition === 'exam' && !ride.isExamPunctual && ride.departureTime > '08:30 AM') {
      return false;
    }
    return true;
  }).sort((a, b) => {
    // Rain mode: Prioritize covered vehicles (cars and buggies)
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
    const [hour, minute] = newDepartureTime.split(':').map(Number);
    const departureTime = `${String(hour % 12 || 12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`;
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
      notes: newNotes,
    });
    if (Number(newPrice) > fairCap) {
      addToast(`Fuel split capped at ₹${fairCap}/seat per campus fair-sharing guardrail.`, 'info');
    }
    setIsOfferModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0F172A] dark:text-[#F8FAFC]">
            Campus Rides &amp; Carpool Network
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            {CAMPUS_CONFIG.universityName} verified student ride pooling &amp; official campus e-buggy shuttles.
          </p>
          {quickSearch && (
            <p className="mt-2 inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-3 py-1.5 text-[10px] font-semibold text-emerald-800 dark:text-emerald-300">
              <MapPin className="h-3 w-3" />
              Quick search: {quickSearch.from || 'Any pickup'} → {quickSearch.to || 'Any destination'}
              {quickSearch.leaveBy && ` · before ${quickSearch.leaveBy}`}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              setSplitRiders(2);
              setUpiSplitContext({
                driverName: activeBooking?.driverName || user.name,
                route: activeBooking ? `${activeBooking.from} → ${activeBooking.to}` : 'Amrapali Gate 1 → Haldwani City',
                farePerPerson: activeBooking?.priceTotal || 35,
                seatsTotal: 2,
              });
            }}
            className="px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-800 dark:text-amber-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <IndianRupee className="w-4 h-4" />
            <span>UPI Split QR</span>
          </button>

          <button
            onClick={() => setIsOfferModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Offer a Ride</span>
          </button>
        </div>
      </div>

      {/* MODULE 4: Weather-Aware & Exam-Slot Smart Campus Conditions Bar */}
      <div className="p-4 rounded-2xl bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md border border-[#E2E8F0] dark:border-slate-800 border-t-white/80 dark:border-t-white/10 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-gray-700 dark:text-gray-300 shrink-0">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
          <span>Campus Commute Mode:</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0 w-full md:w-auto">
          <button
            onClick={() => setCampusCondition('clear')}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
              campusCondition === 'clear'
                ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 ring-1 ring-amber-500/40 shadow-xs'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200'
            }`}
          >
            <Sun className="w-3.5 h-3.5 text-amber-500" />
            <span>☀️ Clear Weather</span>
          </button>

          <button
            onClick={() => setCampusCondition('rain')}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
              campusCondition === 'rain'
                ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200 ring-2 ring-blue-500/50 shadow-xs animate-pulse'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5 text-blue-500" />
            <span>🌧️ Monsoon Rain Mode</span>
          </button>

          <button
            onClick={() => setCampusCondition('exam')}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
              campusCondition === 'exam'
                ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200 ring-2 ring-purple-500/50 shadow-xs'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-purple-500" />
            <span>📝 9:00 AM Exam Slot</span>
          </button>

          <button
            type="button"
            onClick={() => setSpareHelmetOnly(prev => !prev)}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
              spareHelmetOnly
                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 ring-2 ring-emerald-500/50 shadow-xs'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200'
            }`}
          >
            <span>🪖 Spare Helmet Only</span>
          </button>
        </div>
      </div>

      {/* Monsoon Rain Advisory Banner if Active */}
      {campusCondition === 'rain' && (
        <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs text-blue-900 dark:text-blue-200 flex items-center gap-2.5 animate-in fade-in">
          <CloudRain className="w-5 h-5 text-blue-600 shrink-0" />
          <p className="leading-relaxed">
            <strong>Monsoon Rain Alert:</strong> Automatically prioritizing all-weather covered 4-wheelers and official Amrapali e-buggy shuttles over open bikes for campus safety.
          </p>
        </div>
      )}

      {/* Exam Slot Advisory Banner if Active */}
      {campusCondition === 'exam' && (
        <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900 text-xs text-purple-900 dark:text-purple-200 flex items-center gap-2.5 animate-in fade-in">
          <BookOpen className="w-5 h-5 text-purple-600 shrink-0" />
          <p className="leading-relaxed">
            <strong>Exam Punctuality Mode:</strong> Filtering rides departing before 08:30 AM with high-trust student drivers (4.8★+) guaranteeing on-time examination block arrival.
          </p>
        </div>
      )}

      {/* Main Grid: Filters + Rides Feed (Left) & Active Ride Pass (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Filter Bar & Ride Cards Feed */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Filter Bar */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] space-y-4 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              <Filter className="w-3.5 h-3.5" />
              <span>Filter Campus Commutes</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                  Pickup Location
                </label>
                <select
                  value={selectedPickup}
                  onChange={e => setSelectedPickup(e.target.value)}
                  className="w-full text-xs rounded-xl bg-[#F8FAFC] dark:bg-[#1F2937] border border-[#CBD5E1] dark:border-[#334155] p-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="All">All Pickup Points</option>
                  <option value="Gate 1">Main Gate 1 (Subhash Nagar)</option>
                  <option value="Gate 2">Gate 2 Engineering Block</option>
                  <option value="Hostel">Hostel Block C (Gate 3)</option>
                  <option value="GH">Girls Hostel 2 (GH-2)</option>
                  <option value="Academic">Main Academic Block 4</option>
                </select>
              </div>

              <label className="block max-w-xs">
                <span className="mb-1 block text-[11px] font-semibold text-gray-600 dark:text-gray-400">Leave by</span>
                <input
                  type="time"
                  value={selectedDepartureBefore}
                  onChange={event => setSelectedDepartureBefore(event.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-2.5 text-xs text-gray-900 dark:border-[#334155] dark:bg-[#1F2937] dark:text-white"
                />
              </label>

              <div>
                <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                  Drop-off Destination
                </label>
                <select
                  value={selectedDropoff}
                  onChange={e => setSelectedDropoff(e.target.value)}
                  className="w-full text-xs rounded-xl bg-[#F8FAFC] dark:bg-[#1F2937] border border-[#CBD5E1] dark:border-[#334155] p-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="All">All Drop-offs</option>
                  <option value="Tikonia">Tikonia Chouraha (Central Haldwani)</option>
                  <option value="Railway">Kathgodam / Haldwani Railway Station</option>
                  <option value="Kusumkhera">Kusumkhera Crossing</option>
                  <option value="Lamachaur">Lamachaur Chowk</option>
                  <option value="ISBT">Haldwani Bus Stand</option>
                </select>
              </div>
            </div>

            {/* Vehicle Type Filter Pills & Spare Helmet Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
              
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
                {[
                  { id: 'All', label: 'All Vehicles' },
                  { id: 'bike', label: 'Bike / Two-Wheeler' },
                  { id: '4-wheeler', label: 'All 4-Wheelers' },
                  { id: 'buggy', label: 'Campus E-Buggy' },
                  { id: 'car', label: 'Hatchback / Sedan' },
                ].map(pill => (
                  <button
                    key={pill.id}
                    onClick={() => setSelectedVehicleType(pill.id)}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer active:scale-95 ${
                      selectedVehicleType === pill.id
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={spareHelmetOnly}
                  onChange={e => setSpareHelmetOnly(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-emerald-600 relative"></div>
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  🪖 Spare Helmet Only
                </span>
              </label>

            </div>

            {/* Max Detour Filter Pills (Haversine) */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2 border-t border-gray-100 dark:border-gray-800 text-[11px]">
              <span className="font-bold text-gray-400 uppercase tracking-wider shrink-0 mr-1">Max Detour:</span>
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
                  className={`shrink-0 px-2.5 py-1 rounded-full font-mono font-semibold transition-all cursor-pointer ${
                    maxDetourKm === opt.val
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Ride Feed List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 px-1">
              <span>Showing <strong>{filteredRides.length}</strong> available rides</span>
              <span>Updated in real-time</span>
            </div>

            {filteredRides.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937]">
                <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                  No rides match your current filters.
                </p>
                <button
                  onClick={() => {
                    setSelectedPickup('All');
                    setSelectedDropoff('All');
                    setSelectedVehicleType('All');
                    setSpareHelmetOnly(false);
                    setCampusCondition('clear');
                  }}
                  className="mt-3 text-xs text-emerald-600 font-bold hover:underline cursor-pointer"
                >
                  Reset all filters
                </button>
              </div>
            ) : (
              filteredRides.map((ride, index) => {
                const isFull = ride.availableSeats <= 0;
                const isMyRide = activeBooking?.rideId === ride.id;
                const detourKm = estimateHaldwaniDetourKm(ride.from, ride.to);
                const fairCap = calculateFairFuelCapInr(ride.vehicleType, 8, ride.totalSeats);
                const isWithinFairCap = ride.pricePerSeat <= fairCap;

                return (
                  <div
                    key={ride.id}
                    className="stagger-item"
                    style={{ '--stagger': index } as React.CSSProperties}
                  >
                  <Tilt3DCard className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition-all duration-200 hover:border-emerald-500/40 hover:shadow-[0_12px_32px_rgba(16,185,129,0.18)] dark:border-[#1F2937] dark:bg-[#111827]">
                    {/* Header info */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={ride.driverAvatar}
                          alt={ride.driverName}
                          className="w-11 h-11 rounded-full object-cover border border-emerald-500"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-gray-900 dark:text-white">
                              {ride.driverName}
                            </span>
                            {ride.verified && (
                              <span title="Amrapali Verified Student">
                                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-gray-500 dark:text-gray-400">
                            {ride.driverDept} • ★ {ride.rating.toFixed(1)}
                          </span>
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="flex flex-col items-end gap-1">
                        <div className="flex items-center gap-1.5 flex-wrap justify-end">
                          {ride.vehicleType !== 'bike' && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-800">
                              🌧️ Covered Vehicle
                            </span>
                          )}
                          {ride.isExamPunctual && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-800">
                              📝 Exam Punctual
                            </span>
                          )}
                          {ride.spareHelmetIncluded && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                              <span className="relative flex h-2 w-2">
                                <span className="animate-custom-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
                              </span>
                              <span>🪖 Spare Helmet ✓</span>
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-mono font-bold text-gray-600 dark:text-gray-300">
                          {ride.vehiclePlate}
                        </span>
                        <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          +{detourKm.toFixed(1)} km detour
                        </span>
                      </div>
                    </div>

                    {/* Visual Vertical Route Timeline (Emerald origin dot -> dashed road line -> Amber destination pin) */}
                    <div className="p-3.5 bg-gray-50 dark:bg-gray-800/40 rounded-xl text-xs">
                      <div className="flex items-stretch gap-3">
                        <div className="flex flex-col items-center py-1 shrink-0">
                          <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 ring-4 ring-emerald-500/20" />
                          </span>
                          <div className="w-0.5 flex-1 border-l-2 border-dashed border-emerald-400/60 dark:border-emerald-500/50 my-1" />
                          <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        </div>
                        <div className="flex-1 flex flex-col justify-between gap-2.5">
                          <div>
                            <p className="text-gray-400 text-[10px] uppercase tracking-wider font-semibold">Pickup</p>
                            <p className="font-semibold text-gray-900 dark:text-gray-200">{ride.from}</p>
                          </div>
                          <div>
                            <p className="text-gray-400 text-[10px] uppercase tracking-wider font-semibold">Drop-off</p>
                            <p className="font-semibold text-gray-900 dark:text-gray-200">{ride.to}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Note & Departure time */}
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500 dark:text-gray-400 italic">
                        "{ride.notes || `${ride.vehicleModel}`}"
                      </span>
                      <span className="font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-gray-400" /> Departs: {ride.departureTime}
                      </span>
                    </div>

                    {/* Footer: Seat dots + Price + Book Button */}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
                      
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 font-medium">Seats:</span>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: ride.totalSeats }).map((_, idx) => {
                            const isAvailable = idx < ride.availableSeats;
                            return (
                              <span
                                key={idx}
                                title={isAvailable ? 'Available Seat' : 'Occupied'}
                                className={`w-3 h-3 rounded-full ${
                                  isAvailable ? 'bg-emerald-500 ring-2 ring-emerald-500/20' : 'bg-gray-300 dark:bg-gray-700'
                                }`}
                              />
                            );
                          })}
                        </div>
                        <span className="text-[11px] text-gray-500 ml-1">
                          ({ride.availableSeats} of {ride.totalSeats} left)
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="text-[10px] text-gray-400 block leading-none">
                            {isWithinFairCap ? 'Fair Cap ✓' : 'UPI Split'}
                          </span>
                          <span className="font-bold text-base text-[#0F172A] dark:text-[#F8FAFC]">
                            ₹{ride.pricePerSeat}
                          </span>
                        </div>

                        {isMyRide ? (
                          <span className="px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold text-xs border border-emerald-300">
                            Booked by You ✓
                          </span>
                        ) : (
                          <button
                            disabled={isFull}
                            onClick={() => {
                              if (bookRide(ride.id)) {
                                setIsCheckoutOpen(true);
                              }
                            }}
                            className={`px-4 py-2 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                              isFull
                                ? 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
                                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm hover:shadow active:scale-95'
                            }`}
                          >
                            {isFull ? 'Ride Full' : 'Book Seat'}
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
        <div className="lg:col-span-4 sticky top-24 space-y-4">
          <div className="p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] shadow-lg space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
              <h3 className="font-display font-bold text-base text-[#0F172A] dark:text-[#F8FAFC]">
                Active Ride Pass
              </h3>
              {activeBooking ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 animate-pulse">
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
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-400/50 dark:border-emerald-500/40 shadow-[0_0_24px_rgba(16,185,129,0.22)] text-center space-y-1">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-700 dark:text-emerald-400">
                    Pickup Verification Start OTP
                  </span>
                  <div className="font-mono text-3xl font-extrabold text-emerald-700 dark:text-emerald-300 tracking-widest drop-shadow-[0_0_10px_rgba(16,185,129,0.35)]">
                    {activeBooking.startOtp}
                  </div>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">
                    Share this 4-digit OTP with {activeBooking.driverName} before starting.
                  </p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-gray-500">Driver</span>
                    <span className="font-bold text-gray-900 dark:text-white">{activeBooking.driverName}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-gray-500">Vehicle</span>
                    <span className="font-bold text-gray-900 dark:text-white">{activeBooking.vehicleModel}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-gray-500">Plate No.</span>
                    <span className="font-mono font-bold text-gray-900 dark:text-white">{activeBooking.vehiclePlate}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-gray-500">Route</span>
                    <span className="font-semibold text-gray-900 dark:text-white text-right max-w-[180px] truncate">
                      {activeBooking.from} → {activeBooking.to}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-gray-500">Fuel Split Due</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                      ₹{activeBooking.priceTotal} via UPI
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    onClick={cancelBooking}
                    className="py-2.5 px-3 rounded-xl border border-red-300 dark:border-red-900 text-red-600 dark:text-red-400 text-xs font-bold hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                  >
                    Cancel Seat
                  </button>
                  <button
                    onClick={completeRide}
                    className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    Mark Done ✓
                  </button>
                </div>

                  <button
                    type="button"
                    onClick={() => setIsCheckoutOpen(true)}
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                  >
                    <IndianRupee className="w-3.5 h-3.5" />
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
                    className="w-full py-2.5 px-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50 border border-amber-300/60 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <IndianRupee className="w-3.5 h-3.5 text-amber-600" />
                    <span>Open UPI Fuel Split QR (₹{activeBooking.priceTotal})</span>
                  </button>
              </div>
            ) : (
              <div className="py-6 text-center space-y-3">
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  Book any seat from the campus feed on the left to generate your 4-digit start OTP pass here.
                </p>
              </div>
            )}
          </div>

          {/* Quick Helmet Safety Advisory */}
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 text-xs text-amber-900 dark:text-amber-300 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-600" /> Campus Helmet Rule ({CAMPUS_CONFIG.universityShortName})
            </p>
            <p className="text-[11px] leading-relaxed text-amber-800/90 dark:text-amber-300/80">
              Both rider and pillion must wear ISI-marked helmets when entering or exiting university gates.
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

      {/* UPI Fuel Cost Splitter QR Modal */}
      {upiSplitContext && (() => {
        const totalPoolFare = upiSplitContext.farePerPerson * Math.max(1, upiSplitContext.seatsTotal);
        const perRiderShare = Math.max(10, Math.round(totalPoolFare / Math.max(1, splitRiders)));
        const upiUri = `upi://pay?pa=${encodeURIComponent(user.upiId || 'buggyride@upi')}&pn=${encodeURIComponent(upiSplitContext.driverName)}&am=${perRiderShare}&cu=INR&tn=${encodeURIComponent('BuggyRide Campus Fuel Split')}`;
        return (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white/95 dark:bg-[#111827]/95 backdrop-blur-xl border border-[#E2E8F0] dark:border-slate-800 rounded-t-3xl sm:rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-modal-in space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600">
                    <IndianRupee className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-base text-gray-900 dark:text-white">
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
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-gray-50 dark:bg-gray-900/80 border border-gray-200 dark:border-gray-800 space-y-3">
                <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-gray-200">
                  <QRCodeSVG
                    value={upiUri}
                    size={168}
                    level="M"
                    bgColor="#FFFFFF"
                    fgColor="#0F172A"
                  />
                </div>
                <div className="text-center">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block">
                    Fair Split Per Rider
                  </span>
                  <span className="font-mono text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    ₹{perRiderShare}
                  </span>
                  <span className="block text-[11px] font-mono text-gray-500 mt-0.5">
                    Pay to {user.upiId || 'buggyride@upi'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 text-xs p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50">
                <span className="font-semibold text-gray-700 dark:text-gray-200">
                  Co-Riders Splitting Cost:
                </span>
                <div className="flex items-center gap-1.5">
                  {[2, 3, 4].map(count => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setSplitRiders(count)}
                      className={`px-2.5 py-1 rounded-lg font-mono font-bold transition-colors cursor-pointer ${
                        splitRiders === count
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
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
                    void navigator.clipboard?.writeText(user.upiId || 'buggyride@upi');
                    addToast(`Copied UPI ID (${user.upiId || 'buggyride@upi'})`, 'success');
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy UPI ID</span>
                </button>
                <button
                  type="button"
                  onClick={() => setUpiSplitContext(null)}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Offer a Ride Modal (Mobile bottom-sheet on <640px, centered glass modal on desktop) */}
      {isOfferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white/95 dark:bg-[#111827]/95 backdrop-blur-xl border border-[#E2E8F0] dark:border-slate-800 rounded-t-3xl sm:rounded-2xl max-w-lg w-full p-6 shadow-2xl relative animate-modal-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800 mb-4">
              <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white">
                Offer a Campus Ride
              </h3>
              <button
                onClick={() => setIsOfferModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleOfferRideSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Pickup Point
                  </label>
                  <input
                    type="text"
                    required
                    value={newFrom}
                    onChange={e => setNewFrom(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Destination
                  </label>
                  <input
                    type="text"
                    required
                    value={newTo}
                    onChange={e => setNewTo(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Vehicle Type
                  </label>
                  <select
                    value={newVehicleType}
                    onChange={e => setNewVehicleType(e.target.value as VehicleType)}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="bike">Bike / Scooter</option>
                    <option value="car">Car / Sedan</option>
                    <option value="buggy">Campus E-Buggy</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Seats Offered
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    required
                    value={newSeats}
                    onChange={e => setNewSeats(Number(e.target.value))}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    UPI Split (₹) <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400">Max ₹{calculateFairFuelCapInr(newVehicleType, 8, Number(newSeats))}</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="200"
                    required
                    value={newPrice}
                    onChange={e => setNewPrice(Number(e.target.value))}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Vehicle Model
                  </label>
                  <input
                    type="text"
                    required
                    value={newVehicleModel}
                    onChange={e => setNewVehicleModel(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Vehicle Plate No.
                  </label>
                  <input
                    type="text"
                    required
                    value={newVehiclePlate}
                    onChange={e => setNewVehiclePlate(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white font-mono uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Departure Time
                  </label>
                  <input
                    type="time"
                    required
                    value={newDepartureTime}
                    onChange={e => setNewDepartureTime(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Ride Notes
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={newNotes}
                    onChange={e => setNewNotes(e.target.value)}
                    placeholder="Pickup details or route notes"
                    className="w-full rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={newSpareHelmet}
                  onChange={e => setNewSpareHelmet(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span className="font-semibold text-emerald-900 dark:text-emerald-300">
                  🪖 I am providing a certified spare helmet for the pillion / co-rider
                </span>
              </label>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOfferModalOpen(false)}
                  className="flex-1 py-3 px-4 rounded-xl border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  Publish Ride
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
