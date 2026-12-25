import React, { useId, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { VehicleType } from '../types';

export type VehicleIllustrationKind = VehicleType | 'parked-buggy';

const VEHICLE_LABELS: Record<VehicleIllustrationKind, string> = {
  buggy: 'White and emerald solar-roof electric campus shuttle',
  bike: 'Matte-black emerald-accented campus motorcycle',
  car: 'Silver compact station and exam carpool hatchback',
  auto: 'White and emerald electric shared three-wheeler',
  'parked-buggy': 'Campus electric shuttle at the Gate 1 golden-hour scene',
};

interface AnimatedVehicleIllustrationProps {
  type: VehicleIllustrationKind;
  className?: string;
  spareHelmet?: boolean;
}

const Wheel: React.FC<{
  cx: number;
  cy: number;
  radius: number;
  accent: string;
  spin?: boolean;
}> = ({ cx, cy, radius, accent, spin = true }) => (
  <g transform={`translate(${cx} ${cy})`}>
    <circle r={radius} fill="#080d10" stroke="#27343a" strokeWidth="3" />
    <g className={spin ? 'fleet-wheel-spin' : undefined}>
      <circle
        r={radius * 0.72}
        fill="#172126"
        stroke="#85949a"
        strokeOpacity=".7"
        strokeWidth="2"
      />
      <path
        d={`M ${-radius * 0.56} 0 H ${radius * 0.56} M 0 ${-radius * 0.56} V ${radius * 0.56} M ${-radius * 0.4} ${-radius * 0.4} L ${radius * 0.4} ${radius * 0.4} M ${radius * 0.4} ${-radius * 0.4} L ${-radius * 0.4} ${radius * 0.4}`}
        fill="none"
        stroke="#aab7bb"
        strokeOpacity=".72"
        strokeWidth="2"
      />
      <circle r={radius * 0.22} fill={accent} />
      <circle r={radius * 0.1} fill="#0b1115" />
    </g>
    <circle
      r={radius * 0.91}
      fill="none"
      stroke="#030608"
      strokeWidth="2"
    />
  </g>
);

const ShuttleBody: React.FC<{
  paintId: string;
  glassId: string;
  solarId: string;
  parked?: boolean;
}> = ({ paintId, glassId, solarId, parked = false }) => (
  <>
    <ellipse cx="190" cy="210" rx="122" ry="12" fill="#020706" opacity=".58" />
    <path
      d="M63 139a12 12 0 0 1 12-12h228v48a11 11 0 0 1-11 11H74a11 11 0 0 1-11-11z"
      fill={`url(#${paintId})`}
      stroke="#e9fff4"
      strokeOpacity=".56"
      strokeWidth="2"
    />
    <path d="M65 157h235v7H65z" fill="#00c97a" />
    <path
      d="M88 128V91a11 11 0 0 1 11-11h172a11 11 0 0 1 11 11v38z"
      fill={`url(#${paintId})`}
      stroke="#e7fff3"
      strokeOpacity=".65"
      strokeWidth="2"
    />
    {[102, 160, 218].map((x) => (
      <g key={x}>
        <rect x={x} y="88" width="48" height="34" rx="5" fill={`url(#${glassId})`} />
        <path d={`M${x + 5} 93h12`} stroke="#fff" strokeOpacity=".38" strokeWidth="2" />
      </g>
    ))}
    <path d="M81 75a8 8 0 0 1 8-8h202a8 8 0 0 1 8 8v14H81z" fill="#111c20" />
    <g className={parked ? undefined : 'fleet-roof-shimmer'}>
      <rect x="91" y="71" width="36" height="13" rx="2" fill={`url(#${solarId})`} />
      <rect x="132" y="71" width="36" height="13" rx="2" fill={`url(#${solarId})`} />
      <rect x="173" y="71" width="36" height="13" rx="2" fill={`url(#${solarId})`} />
      <rect x="214" y="71" width="36" height="13" rx="2" fill={`url(#${solarId})`} />
      <path d="M129 72v11m41-11v11m41-11v11" stroke="#52e5ad" strokeOpacity=".46" />
    </g>
    <path d="M93 85v46m179-46v46" stroke="#d7f0e2" strokeWidth="5" />
    <rect x="58" y="144" width="12" height="29" rx="5" fill="#d9e8df" />
    <ellipse
      className={parked ? undefined : 'fleet-led'}
      cx="63"
      cy="148"
      rx="10"
      ry="6"
      fill={parked ? '#87928c' : '#ffe3a3'}
      opacity={parked ? '.35' : '.94'}
    />
    <ellipse
      cx="307"
      cy="150"
      rx="8"
      ry="5"
      fill={parked ? '#752f32' : '#ff5261'}
      opacity=".9"
    />
    <rect x="175" y="59" width="4" height="11" rx="2" fill="#13d997" />
    <circle className="fleet-led" cx="177" cy="57" r="4" fill="#65f0ba" />
    <Wheel cx={117} cy={188} radius={22} accent="#16d99a" spin={!parked} />
    <Wheel cx={267} cy={188} radius={22} accent="#16d99a" spin={!parked} />
  </>
);

const MotorcycleBody: React.FC<{ glassId: string; spareHelmet: boolean }> = ({
  glassId,
  spareHelmet,
}) => (
  <>
    <ellipse cx="194" cy="211" rx="100" ry="8" fill="#020706" opacity=".65" />
    <Wheel cx={113} cy={184} radius={31} accent="#13d997" />
    <Wheel cx={268} cy={184} radius={31} accent="#13d997" />
    <path
      d="M112 180l37-42 46 3 55 42m-101-45-19-24m65 25 22-34 34 3"
      fill="none"
      stroke="#374248"
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M154 148h57l-13 22h-53z" fill="#151d22" stroke="#0a0f12" strokeWidth="3" />
    <path
      d="M139 126q8-30 37-30h28q15 0 23 14l-13 26h-66z"
      fill="#11191e"
      stroke="#536068"
      strokeWidth="2"
    />
    <path d="M147 119q22-18 50-12" fill="none" stroke="#12cf8e" strokeWidth="4" />
    <path d="M217 130q17-19 31 0l11 22h-43z" fill={`url(#${glassId})`} />
    <path d="M191 101h55q13 0 23 12l-12 5h-60z" fill="#090d10" />
    <path d="M185 94h53" stroke="#a5b1b5" strokeWidth="4" strokeLinecap="round" />
    <path d="M181 94l-9-8m66 8 11-7" stroke="#737f85" strokeWidth="4" strokeLinecap="round" />
    <ellipse className="fleet-led" cx="260" cy="139" rx="8" ry="6" fill="#ffe4a3" />
    <ellipse cx="102" cy="158" rx="6" ry="4" fill="#ff5360" />
    <path d="M218 169q32 8 52-1" fill="none" stroke="#909da1" strokeWidth="4" />
    {spareHelmet && (
      <g>
        <path d="M263 109h36v7h-36z" fill="#313a3e" />
        <path
          d="M268 108a14 14 0 0 1 28 0v5h-28z"
          fill="#11191e"
          stroke="#13d997"
          strokeWidth="2"
        />
        <path d="M273 105q7-6 15-2" stroke="#a9f5d8" strokeOpacity=".7" strokeWidth="2" />
        <path d="M271 113l-3 7" stroke="#657176" strokeWidth="2" />
      </g>
    )}
  </>
);

const CarBody: React.FC<{ paintId: string; glassId: string }> = ({
  paintId,
  glassId,
}) => (
  <>
    <ellipse cx="190" cy="210" rx="130" ry="10" fill="#020706" opacity=".58" />
    <path
      d="M54 157l13-38q4-11 16-14l35-39q8-9 22-9h72q17 0 27 12l31 39 33 12q14 5 18 20l5 22q2 11-10 11h-15a26 26 0 0 0-52 0h-93a26 26 0 0 0-52 0H63q-13 0-9-16z"
      fill={`url(#${paintId})`}
      stroke="#f4fbff"
      strokeOpacity=".82"
      strokeWidth="2"
    />
    <path d="M122 105l27-37q4-5 12-5h28v42z" fill={`url(#${glassId})`} />
    <path d="M196 63h14q12 0 20 10l26 32h-60z" fill={`url(#${glassId})`} />
    <path d="M151 68v37m45-41v41" stroke="#aebfc2" strokeWidth="3" />
    <path d="M129 110h122" stroke="#f9ffff" strokeOpacity=".55" strokeWidth="2" />
    <path d="M151 121v32m44-32v32" stroke="#93a5a8" strokeOpacity=".7" strokeWidth="2" />
    <path d="M158 137h17m44 0h17" stroke="#758488" strokeWidth="3" strokeLinecap="round" />
    <path d="M62 145h26" stroke="#f9f2cf" strokeWidth="4" strokeLinecap="round" />
    <ellipse className="fleet-led" cx="62" cy="145" rx="11" ry="6" fill="#eaf7ff" />
    <path d="M312 143h13" stroke="#ff5360" strokeWidth="6" strokeLinecap="round" />
    <path d="M64 166h19m234 0h19" stroke="#68767b" strokeWidth="6" strokeLinecap="round" />
    <Wheel cx={116} cy={181} radius={23} accent="#c8d3d5" />
    <Wheel cx={273} cy={181} radius={23} accent="#c8d3d5" />
  </>
);

const AutoBody: React.FC<{ paintId: string; glassId: string; solarId: string }> = ({
  paintId,
  glassId,
  solarId,
}) => (
  <>
    <ellipse cx="190" cy="210" rx="116" ry="10" fill="#020706" opacity=".6" />
    <path
      d="M74 140q4-10 17-11h23V91q0-12 12-12h140q10 0 15 10l22 41h13q14 0 16 15l2 17q1 9-9 9h-21a23 23 0 0 0-46 0h-93a23 23 0 0 0-46 0H82q-12 0-10-12z"
      fill={`url(#${paintId})`}
      stroke="#f1fff8"
      strokeOpacity=".78"
      strokeWidth="2"
    />
    <path d="M126 91h53v37h-53z" fill={`url(#${glassId})`} />
    <path d="M185 91h72q8 0 12 8l17 29h-101z" fill={`url(#${glassId})`} />
    <path d="M121 84a7 7 0 0 1 7-7h139a7 7 0 0 1 7 7v9H121z" fill="#172126" />
    <g className="fleet-roof-shimmer">
      <rect x="135" y="80" width="32" height="9" rx="2" fill={`url(#${solarId})`} />
      <rect x="173" y="80" width="32" height="9" rx="2" fill={`url(#${solarId})`} />
      <rect x="211" y="80" width="32" height="9" rx="2" fill={`url(#${solarId})`} />
    </g>
    <path d="M113 136h177" stroke="#04a977" strokeWidth="6" />
    <path d="M179 95v36m53-36v36" stroke="#d6ede2" strokeWidth="3" />
    <path d="M76 145h18" stroke="#fff0b1" strokeWidth="4" strokeLinecap="round" />
    <ellipse className="fleet-led" cx="78" cy="144" rx="9" ry="6" fill="#ffe3a3" />
    <path d="M314 146h11" stroke="#ff5261" strokeWidth="5" strokeLinecap="round" />
    <path d="M170 127v31" stroke="#62736d" strokeWidth="2" />
    <Wheel cx={117} cy={184} radius={21} accent="#14d696" />
    <Wheel cx={283} cy={184} radius={21} accent="#14d696" />
  </>
);

export const AnimatedVehicleIllustration: React.FC<
  AnimatedVehicleIllustrationProps
> = ({ type, className = '', spareHelmet }) => {
  const instanceId = useId().replace(/:/g, '');
  const paintId = `${instanceId}-paint`;
  const glassId = `${instanceId}-glass`;
  const solarId = `${instanceId}-solar`;
  const isParked = type === 'parked-buggy';
  const label = VEHICLE_LABELS[type];
  const showHelmet = spareHelmet ?? type === 'bike';

  const [honking, setHonking] = useState(false);
  const honkTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (honkTimerRef.current) window.clearTimeout(honkTimerRef.current);
    };
  }, []);

  const triggerHorn = () => {
    setHonking(true);
    if (honkTimerRef.current) window.clearTimeout(honkTimerRef.current);
    honkTimerRef.current = window.setTimeout(() => setHonking(false), 1100);
  };

  return (
    <motion.div
      onClick={triggerHorn}
      whileTap={{ scale: 0.97 }}
      animate={honking ? { y: [0, -7, 0], scale: [1, 1.025, 1] } : { y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 18 }}
      title="Tap to honk!"
      data-testid="buggy-vehicle"
      className={`fleet-illustration relative cursor-pointer select-none ${isParked ? 'fleet-illustration--parked' : ''} ${className}`}
      data-vehicle={type}
    >
      <AnimatePresence>
        {honking && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.85 }}
            animate={{ opacity: 1, y: -4, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 450, damping: 22 }}
            className="pointer-events-none absolute right-3 top-3 z-20 rounded-full border border-amber-400/50 bg-amber-400/95 px-2.5 py-1 text-[11px] font-extrabold tracking-tight text-slate-950 shadow-lg"
          >
            Beep! 🛺
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {honking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.55, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
            className="pointer-events-none absolute inset-0 z-10 bg-radial from-amber-300/25 via-transparent to-transparent"
          />
        )}
      </AnimatePresence>
      <svg
        viewBox="0 0 380 250"
        role="img"
        aria-label={label}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id={`${instanceId}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={isParked ? '#18382d' : '#102820'} />
            <stop offset=".62" stopColor="#0d1d19" />
            <stop offset="1" stopColor="#08120f" />
          </linearGradient>
          <linearGradient id={paintId} x1="0" y1="0" x2="1" y2="1">
            {type === 'bike' ? (
              <>
                <stop offset="0" stopColor="#283238" />
                <stop offset=".62" stopColor="#11191d" />
                <stop offset="1" stopColor="#080d10" />
              </>
            ) : type === 'car' ? (
              <>
                <stop offset="0" stopColor="#f4faf9" />
                <stop offset=".56" stopColor="#cbd8d9" />
                <stop offset="1" stopColor="#9babad" />
              </>
            ) : (
              <>
                <stop offset="0" stopColor="#fffef6" />
                <stop offset=".55" stopColor="#e3efe8" />
                <stop offset="1" stopColor="#aec8ba" />
              </>
            )}
          </linearGradient>
          <linearGradient id={glassId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8ddac0" stopOpacity=".78" />
            <stop offset=".38" stopColor="#12352f" stopOpacity=".96" />
            <stop offset="1" stopColor="#071410" />
          </linearGradient>
          <linearGradient id={solarId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#63f2bd" stopOpacity=".84" />
            <stop offset=".55" stopColor="#08704d" />
            <stop offset="1" stopColor="#12392c" />
          </linearGradient>
          <radialGradient id={`${instanceId}-sun`}>
            <stop offset="0" stopColor={isParked ? '#ffd679' : '#f5c842'} stopOpacity=".48" />
            <stop offset="1" stopColor="#f5c842" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="380" height="250" fill={`url(#${instanceId}-sky)`} />
        <circle
          className="fleet-sun-glow"
          cx="303"
          cy="83"
          r="69"
          fill={`url(#${instanceId}-sun)`}
        />
        <path
          d="M0 161 48 124l30 17 51-60 39 45 45-36 46 41 36-32 48 48v41H0z"
          fill="#1b4335"
          opacity=".58"
        />
        <path
          d="m107 88 22-7 11 17m68 0 20-17 18 17m44-5 14-9 11 11"
          fill="none"
          stroke="#bce8d3"
          strokeOpacity=".25"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <g className="fleet-tree-row" fill="#092016" opacity=".88">
          <path d="m10 176 18-56 18 56zm29 0 16-42 16 42zm259 0 18-61 18 61zm31 0 15-43 15 43z" />
          <path d="M26 174h4v18h-4zm286 0h4v18h-4z" fill="#263c30" />
        </g>
        {isParked && (
          <g className="fleet-gate">
            <path d="M19 192V93q0-19 19-19h25v118m271 0V93q0-19-19-19h-25v118" fill="#0c1a14" stroke="#547b60" strokeWidth="5" />
            <path d="M38 81h304" stroke="#50785b" strokeWidth="7" strokeLinecap="round" />
            <rect x="139" y="88" width="103" height="22" rx="5" fill="#091811" stroke="#0cc487" strokeWidth="1.5" />
            <text x="190" y="103" textAnchor="middle" fill="#65e5b3" fontSize="10" fontFamily="monospace" fontWeight="700">
              AMRAPALI · GATE 1
            </text>
            <circle className="fleet-led" cx="48" cy="82" r="4" fill="#ffd46a" />
            <circle className="fleet-led" cx="332" cy="82" r="4" fill="#ffd46a" />
          </g>
        )}
        <rect y="192" width="380" height="58" fill="#07100d" />
        <path d="M0 204h380" stroke="#274234" strokeWidth="2" />
        <g className="fleet-road-marks" fill="#4a7156" opacity=".68">
          <rect x="17" y="222" width="49" height="3" rx="2" />
          <rect x="112" y="222" width="49" height="3" rx="2" />
          <rect x="207" y="222" width="49" height="3" rx="2" />
          <rect x="302" y="222" width="49" height="3" rx="2" />
        </g>
        <path
          className="fleet-streak"
          d="M11 182h64m-42 8h45m230-18h48"
          stroke="#48d9a1"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <ellipse
          className="fleet-ground-glow"
          cx="190"
          cy="207"
          rx="120"
          ry="11"
          fill={isParked ? '#e5b64a' : '#00c97a'}
          opacity=".26"
        />

        <g className={isParked ? undefined : 'fleet-vehicle-float'}>
          {type === 'bike' ? (
            <MotorcycleBody glassId={glassId} spareHelmet={showHelmet} />
          ) : type === 'car' ? (
            <CarBody paintId={paintId} glassId={glassId} />
          ) : type === 'auto' ? (
            <AutoBody paintId={paintId} glassId={glassId} solarId={solarId} />
          ) : (
            <ShuttleBody
              paintId={paintId}
              glassId={glassId}
              solarId={solarId}
              parked={isParked}
            />
          )}
        </g>
      </svg>
    </motion.div>
  );
};
