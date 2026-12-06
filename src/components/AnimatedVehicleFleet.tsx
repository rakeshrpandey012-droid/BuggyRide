import React, { useState } from 'react';
import { ArrowRight, BatteryCharging, MapPin, ShieldCheck, Users } from 'lucide-react';
import { VEHICLE_OPTIONS } from '../data/vehicleOptions';
import { AnimatedVehicleIllustration, type VehicleIllustrationKind } from './AnimatedVehicleIllustration';

const SHOWCASE_VEHICLES = [
  {
    type: 'buggy',
    title: 'The campus loop, electrified.',
    route: 'Gate 1 · Lamachaur · Kusumkhera',
    capacity: '6 seats',
    feature: 'Solar roof · covered shuttle',
  },
  {
    type: 'bike',
    title: 'A safer ride for the last mile.',
    route: 'Kaladhungi Road · Tikonia',
    capacity: '1 pillion',
    feature: 'ISI spare helmet ready',
  },
  {
    type: 'car',
    title: 'One car. Shared exam-day miles.',
    route: 'Haldwani · Kathgodam Station',
    capacity: '3 seats',
    feature: 'Covered hatchback · luggage',
  },
  {
    type: 'auto',
    title: 'Quiet electric links across town.',
    route: 'Campus · Tikonia · Kusumkhera',
    capacity: '3 shared seats',
    feature: 'Electric three-wheeler',
  },
  {
    type: 'parked-buggy',
    title: 'The shuttle, ready at Gate 1.',
    route: 'Amrapali Gate 1 · Golden hour',
    capacity: 'Campus fleet',
    feature: 'Live gate-side availability',
  },
] as const satisfies readonly {
  type: VehicleIllustrationKind;
  title: string;
  route: string;
  capacity: string;
  feature: string;
}[];

interface AnimatedVehicleFleetProps {
  onExploreRides: () => void;
}

export const AnimatedVehicleFleet: React.FC<AnimatedVehicleFleetProps> = ({
  onExploreRides,
}) => {
  const [selectedType, setSelectedType] =
    useState<VehicleIllustrationKind>('buggy');
  const selected =
    SHOWCASE_VEHICLES.find((vehicle) => vehicle.type === selectedType) ??
    SHOWCASE_VEHICLES[0];
  const selectedOption = VEHICLE_OPTIONS.find(
    (option) => option.type === selectedType
  );

  return (
    <section className="fleet-showcase grid gap-6 overflow-hidden rounded-[1.75rem] border border-emerald-500/20 bg-[#09140f] p-4 text-white shadow-[0_24px_70px_rgba(0,0,0,.32)] sm:p-6 lg:grid-cols-[1.05fr_.95fr] lg:items-center">
      <div className="relative min-w-0">
        <AnimatedVehicleIllustration
          key={selected.type}
          type={selected.type}
          spareHelmet={selected.type === 'bike'}
          className="h-[230px] rounded-2xl border border-white/10 sm:h-[300px]"
        />
        <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-300/25 bg-[#08130e]/75 px-3 py-1.5 font-mono text-[9px] font-bold tracking-[.12em] text-emerald-200 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_#34d399]" />
          HALDWANI CAMPUS FLEET
        </div>
        <div className="pointer-events-none absolute bottom-3 right-3 rounded-full border border-white/10 bg-[#08130e]/80 px-3 py-1.5 font-mono text-[9px] font-semibold text-slate-200 backdrop-blur-md">
          {selected.capacity}
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <p className="font-mono text-[9px] font-bold tracking-[.19em] text-emerald-300">
            DESIGNED FOR THE FOOTHILLS
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-[-.04em] sm:text-3xl">
            {selected.title}
          </h2>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-300">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            {selected.route}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1.5 text-[10px] font-semibold text-emerald-100">
            <BatteryCharging className="h-3.5 w-3.5" />
            {selected.feature}
          </span>
          {selected.type === 'bike' && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1.5 text-[10px] font-semibold text-amber-100">
              <ShieldCheck className="h-3.5 w-3.5" />
              Helmet-first peer rides
            </span>
          )}
          {selectedOption && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-semibold text-slate-200">
              <Users className="h-3.5 w-3.5" />
              {selectedOption.note}
            </span>
          )}
        </div>

        <div
          role="group"
          aria-label="Choose a campus vehicle"
          className="flex flex-wrap gap-2"
        >
          {SHOWCASE_VEHICLES.map((vehicle, index) => {
            const option = VEHICLE_OPTIONS.find(
              (item) => item.type === vehicle.type
            );
            const label =
              option?.label ??
              (vehicle.type === 'parked-buggy' ? 'Gate-side shuttle' : vehicle.type);
            return (
              <button
                key={vehicle.type}
                type="button"
                aria-pressed={selectedType === vehicle.type}
                onClick={() => setSelectedType(vehicle.type)}
                className={`cursor-pointer rounded-full border px-3 py-2 text-[10px] font-bold transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 ${
                  selectedType === vehicle.type
                    ? 'border-emerald-300/70 bg-emerald-300 text-[#06140e] shadow-[0_0_22px_rgba(52,211,153,.22)]'
                    : 'border-white/10 bg-white/[.04] text-slate-300 hover:border-emerald-300/40 hover:bg-emerald-300/10 hover:text-white'
                }`}
              >
                <span className="mr-1.5 font-mono opacity-60">
                  0{index + 1}
                </span>
                {label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onExploreRides}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-300 px-4 py-2.5 text-xs font-extrabold text-slate-950 transition hover:-translate-y-0.5 hover:bg-amber-200"
        >
          Explore rides
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
};
