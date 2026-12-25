import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeftRight, LocateFixed, MapPin, Search } from 'lucide-react';
import { useBuggyRide } from '../../context/useBuggyRide';
import { searchHaldwaniPlaces, type PlaceSuggestion } from '../../services/mapService';
import { CAMPUS_CONFIG } from '../../config/campusConfig';
import { PlayfulButton } from '../PlayfulButton';

export const QuickRideSearchCard: React.FC = () => {
  const { setActiveTab, addToast } = useBuggyRide();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [leaveBy, setLeaveBy] = useState('');
  const [vehicle, setVehicle] = useState('All');
  const [swapCount, setSwapCount] = useState(0);
  const [fromSuggestions, setFromSuggestions] = useState<PlaceSuggestion[]>([]);
  const [toSuggestions, setToSuggestions] = useState<PlaceSuggestion[]>([]);

  useEffect(() => {
    if (!from.trim()) {
      setFromSuggestions([]);
      return;
    }
    const timer = window.setTimeout(() => {
      void searchHaldwaniPlaces(from).then(setFromSuggestions);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [from]);

  useEffect(() => {
    if (!to.trim()) {
      setToSuggestions([]);
      return;
    }
    const timer = window.setTimeout(() => {
      void searchHaldwaniPlaces(to).then(setToSuggestions);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [to]);

  const useLiveLocation = () => {
    if (!navigator.geolocation) {
      addToast('Location services are not available in this browser.', 'warning');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setFrom(`${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`);
        setFromSuggestions([]);
      },
      (error) => {
        console.error('Unable to read the current location.', error);
        addToast('Could not access your location. Check browser permissions and try again.', 'warning');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const findRides = (event: React.FormEvent) => {
    event.preventDefault();
    try {
      window.sessionStorage.setItem(
        'buggyride_quick_search',
        JSON.stringify({ from, to, leaveBy, vehicle })
      );
      setActiveTab('find-rides');
    } catch (error) {
      console.error('Unable to save quick ride search preferences.', error);
      addToast('Your search could not be saved. Please try again.', 'error');
    }
  };

  return (
    <form
      onSubmit={findRides}
      className="hero-stagger space-y-4 rounded-2xl border border-white/15 bg-[#111827]/95 p-4 shadow-xl backdrop-blur-xl sm:p-5"
    >
      <div className="grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className="relative min-w-0 text-left">
          <span className="mb-1.5 block font-mono text-[9px] font-bold tracking-[.16em] text-amber-300">
            FROM
          </span>
          <span className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 focus-within:border-emerald-400">
            <MapPin className="h-4 w-4 shrink-0 text-emerald-300" />
            <input
              list="quick-ride-stops"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
              onBlur={() => window.setTimeout(() => setFromSuggestions([]), 150)}
              placeholder="Pickup point"
              className="min-w-0 flex-1 bg-transparent text-xs text-white placeholder:text-slate-400 focus-visible:outline-none"
            />
          </span>
          {fromSuggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-[62px] z-30 max-h-40 overflow-y-auto rounded-xl border border-white/15 bg-[#0F172A] p-1 shadow-xl">
              {fromSuggestions.map((s) => (
                <button
                  key={`${s.label}-${s.lat}`}
                  type="button"
                  onMouseDown={() => {
                    setFrom(s.label);
                    setFromSuggestions([]);
                  }}
                  className="block w-full cursor-pointer truncate rounded-lg px-2.5 py-1.5 text-left text-[11px] text-slate-200 hover:bg-emerald-500/20"
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={useLiveLocation}
            className="mt-1.5 inline-flex cursor-pointer items-center gap-1 text-[10px] font-semibold text-emerald-300 transition hover:text-emerald-200"
          >
            <LocateFixed className="h-3 w-3" /> Use live GPS
          </button>
        </div>

        <motion.button
          type="button"
          aria-label="Swap pickup and destination"
          whileTap={{ scale: 0.92 }}
          onClick={() => {
            setFrom(to);
            setTo(from);
            setFromSuggestions([]);
            setToSuggestions([]);
            setSwapCount((c) => c + 1);
          }}
          className="mt-0 inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[10px] font-bold text-emerald-300 transition-colors hover:border-emerald-400/50 hover:bg-emerald-500/15 sm:mt-6 sm:justify-self-center"
        >
          <motion.span
            animate={{ rotate: swapCount * 180 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
            className="inline-flex"
          >
            <ArrowLeftRight className="h-3 w-3" />
          </motion.span>
          Swap
        </motion.button>

        <div className="relative min-w-0 text-left">
          <span className="mb-1.5 block font-mono text-[9px] font-bold tracking-[.16em] text-amber-300">
            TO
          </span>
          <span className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 focus-within:border-emerald-400">
            <MapPin className="h-4 w-4 shrink-0 text-rose-300" />
            <input
              list="quick-ride-stops"
              value={to}
              onChange={(event) => setTo(event.target.value)}
              onBlur={() => window.setTimeout(() => setToSuggestions([]), 150)}
              placeholder="Destination"
              className="min-w-0 flex-1 bg-transparent text-xs text-white placeholder:text-slate-400 focus-visible:outline-none"
            />
          </span>
          {toSuggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-[62px] z-30 max-h-40 overflow-y-auto rounded-xl border border-white/15 bg-[#0F172A] p-1 shadow-xl">
              {toSuggestions.map((s) => (
                <button
                  key={`${s.label}-${s.lat}`}
                  type="button"
                  onMouseDown={() => {
                    setTo(s.label);
                    setToSuggestions([]);
                  }}
                  className="block w-full cursor-pointer truncate rounded-lg px-2.5 py-1.5 text-left text-[11px] text-slate-200 hover:bg-emerald-500/20"
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
          <datalist id="quick-ride-stops">
            {CAMPUS_CONFIG.popularStops.map((stop) => (
              <option key={stop} value={stop} />
            ))}
          </datalist>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="flex-1 text-left">
          <span className="mb-1.5 block font-mono text-[9px] font-bold tracking-[.16em] text-amber-300">
            LEAVE BY
          </span>
          <input
            type="time"
            value={leaveBy}
            onChange={(event) => setLeaveBy(event.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#1F2937] px-3 py-2 text-xs text-white focus-visible:border-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50 [color-scheme:dark]"
          />
        </label>
        <PlayfulButton
          type="submit"
          variant="amber"
          size="md"
          className="min-h-10 flex-1 rounded-xl text-xs font-extrabold"
        >
          <Search className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
          <span>Find rides</span>
        </PlayfulButton>
      </div>

      <div className="space-y-2 text-left">
        <p className="font-mono text-[9px] font-bold tracking-[.16em] text-slate-400">
          POPULAR STOPS
        </p>
        <div className="flex flex-wrap gap-1.5">
          {CAMPUS_CONFIG.popularStops.map((stop) => {
            const isSelected = from === stop || to === stop;
            return (
              <button
                key={stop}
                type="button"
                onClick={() => {
                  if (!from) setFrom(stop);
                  else if (from !== stop) setTo(stop);
                }}
                className={`shrink-0 cursor-pointer rounded-full border px-2.5 py-1.5 text-[9.5px] font-semibold transition ${
                  isSelected
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : 'border-white/10 bg-white/5 text-slate-200 hover:border-emerald-300/50 hover:bg-emerald-300/10'
                }`}
              >
                {stop}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5" aria-label="Ride type filters">
        {[
          { id: 'All', label: 'All rides' },
          { id: 'bike', label: '2-Wheeler' },
          { id: 'buggy', label: 'E-Buggy' },
          { id: 'auto', label: 'E-Auto' },
          { id: '4-wheeler', label: '4-Wheeler' },
        ].map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={vehicle === option.id}
            onClick={() => setVehicle(option.id)}
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-[10px] font-bold transition ${
              vehicle === option.id
                ? 'border-amber-300 bg-amber-300 text-slate-950'
                : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {option.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setActiveTab('ride-buddies')}
          className="cursor-pointer rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[10px] font-bold text-slate-300 transition hover:bg-white/10"
        >
          Women-only
        </button>
      </div>
    </form>
  );
};