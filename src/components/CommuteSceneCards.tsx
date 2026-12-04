import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { commuteScenes, type SceneType } from './commuteScenes';

const SCENE_IMAGE_MAP: Record<SceneType, { src: string; fallback: string }> = {
  gate: {
    src: '/photos/serene-landscape-featuring-open-gates-sunset-with-mountains-river_1294240-32057.webp',
    fallback:
      '/photos/stylized-gate-opens-serene-landscape-sunset_1294240-57777.webp',
  },
  stop: {
    src: '/photos/a4da87381a8e722b1e410a771ca2be27.webp',
    fallback:
      '/photos/generative-ai-empty-suburban-road-bus-stop-with-city-transportation-scheme-placard-inside-sign_934909-1794.webp',
  },
  scooter: {
    src: '/photos/couple-riding-the-scooter-illustration-svg-download-png-5126510.webp',
    fallback:
      '/photos/young-couple-on-scooter-in-rome-illustration-svg-download-png-8036338.webp',
  },
  seats: {
    src: '/photos/friends-traveling-cabriolet-sea-background-with-men-women_1284-9146.webp',
    fallback:
      '/photos/ride-sharing-car-hailing-mobile-app-concept-orange-vehicle-city-background-smartphone-navigation-448162230.webp',
  },
  route: {
    src: '/photos/generative-ai-empty-suburban-road-bus-stop-with-city-transportation-scheme-placard-inside-sign_934909-1794.webp',
    fallback: '/photos/74acfd62af31b0305c3559f8d12b0af3.webp',
  },
  pin: {
    src: '/photos/woman-using-taxi-app-smartphone-vector-illustration-holding-open-interface-shows-map-car-location-icons-445318165.webp',
    fallback:
      '/photos/ride-sharing-car-hailing-mobile-app-concept-orange-vehicle-city-background-smartphone-navigation-448162230.webp',
  },
  workplace: {
    src: '/photos/a4da87381a8e722b1e410a771ca2be27.webp',
    fallback:
      '/photos/generative-ai-empty-suburban-road-bus-stop-with-city-transportation-scheme-placard-inside-sign_934909-1794.webp',
  },
  fuelshare: {
    src: '/photos/friends-traveling-cabriolet-sea-background-with-men-women_1284-9146.webp',
    fallback:
      '/photos/ride-sharing-car-hailing-mobile-app-concept-orange-vehicle-city-background-smartphone-navigation-448162230.webp',
  },
};

export const CommuteArtwork: React.FC<{
  scene: SceneType;
  label: string;
  usePhoto?: boolean;
}> = ({ scene, label, usePhoto = false }) => {
  const [imgSrc, setImgSrc] = useState<string>(SCENE_IMAGE_MAP[scene].src);

  if (usePhoto) {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-2xl bg-[#F5EBDD] dark:bg-slate-900">
        <img
          src={imgSrc}
          alt={label || `${scene} commute scene`}
          loading="eager"
          decoding="async"
          onError={() => {
            if (imgSrc !== SCENE_IMAGE_MAP[scene].fallback) {
              setImgSrc(SCENE_IMAGE_MAP[scene].fallback);
            }
          }}
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
      </div>
    );
  }

  return (
    <svg
      aria-hidden={!label}
      aria-label={label || undefined}
      role={label ? 'img' : undefined}
      viewBox="0 0 360 210"
      className="h-full w-full"
      fill="none"
    >
      <rect width="360" height="210" rx="20" fill="#F5EBDD" />
      <circle cx="293" cy="48" r="23" fill="#F3C875" />
      <path
        d="M0 137c44-18 83-12 126 2s77 8 119-8 76-19 115-2v81H0z"
        fill="#CBD5B4"
      />
      <path
        d="M0 166c55-14 102-8 149 5s105 11 211-12v51H0z"
        fill="#B2C39F"
      />
      {scene === 'gate' && (
        <>
          <path
            d="M93 163V82c0-22 18-40 40-40h94c22 0 40 18 40 40v81"
            stroke="#9D4D3D"
            strokeWidth="13"
          />
          <path
            d="M121 67h118"
            stroke="#9D4D3D"
            strokeWidth="13"
            strokeLinecap="round"
          />
          <rect x="132" y="53" width="97" height="23" rx="5" fill="#FFF8EA" />
          <text
            x="180"
            y="68"
            textAnchor="middle"
            fill="#71382F"
            fontSize="10"
            fontWeight="800"
          >
            COLLEGE GATE
          </text>
          <text
            x="180"
            y="84"
            textAnchor="middle"
            fill="#71382F"
            fontSize="7"
            fontWeight="700"
          >
            AMRAPALI • GATE 1
          </text>
          <path d="M111 162h138" stroke="#E8E0D2" strokeWidth="9" />
          <circle cx="127" cy="127" r="8" fill="#BD896B" />
          <path d="M119 137h16l5 23h-26z" fill="#3B766D" />
          <circle cx="226" cy="127" r="8" fill="#D29A78" />
          <path d="M218 137h16l5 23h-26z" fill="#E59C46" />
          <rect x="275" y="123" width="42" height="52" rx="7" fill="#172638" />
          <rect x="281" y="130" width="30" height="30" rx="4" fill="#F8F5E9" />
          <path
            d="M287 136h7v7h-7zm12 0h7v7h-7zm-12 12h7v7h-7zm12 0h7v7h-7z"
            fill="#10A879"
          />
        </>
      )}
      {scene === 'stop' && (
        <>
          <path
            d="M89 153V73h185v80"
            stroke="#365D55"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M82 75h199l-14-26H99z" fill="#D87950" />
          <path d="M102 95h159v55H102z" fill="#E5F0E7" fillOpacity=".75" />
          <path d="M122 95v55m55-55v55m55-55v55" stroke="#78988A" strokeWidth="4" />
          <rect x="56" y="152" width="246" height="12" rx="6" fill="#857E69" />
          <circle cx="123" cy="163" r="11" fill="#27333A" />
          <circle cx="257" cy="163" r="11" fill="#27333A" />
          <path d="M110 150h152l-15-28h-98z" fill="#EBA83C" />
          <rect x="161" y="128" width="37" height="17" rx="3" fill="#334A50" />
          <path d="M68 115v36" stroke="#466C5B" strokeWidth="4" />
          <circle
            cx="68"
            cy="107"
            r="8"
            fill="#F7F1E5"
            stroke="#466C5B"
            strokeWidth="3"
          />
          <circle cx="301" cy="130" r="7" fill="#BD896B" />
          <path d="M294 139h14l4 16h-22z" fill="#D87950" />
        </>
      )}
      {scene === 'scooter' && (
        <>
          <circle cx="114" cy="155" r="25" fill="#26353A" />
          <circle cx="114" cy="155" r="12" fill="#F5EBDD" />
          <circle cx="263" cy="155" r="25" fill="#26353A" />
          <circle cx="263" cy="155" r="12" fill="#F5EBDD" />
          <path
            d="M114 154h67l43-45h39l-15 45h-52l-26-41h-39l-17 41"
            stroke="#11845F"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M194 108h48"
            stroke="#273A40"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx="174" cy="73" r="18" fill="#D89C75" />
          <path d="M154 69c5-25 43-27 48 1z" fill="#243943" />
          <path d="M158 92h50l18 42h-50z" fill="#3B766D" />
          <circle cx="228" cy="83" r="17" fill="#C88867" />
          <path d="M210 78c3-23 37-24 42 2z" fill="#E9B84F" />
          <path d="M214 101h42l18 37h-48z" fill="#E58D50" />
        </>
      )}
      {scene === 'seats' && (
        <>
          <path
            d="M70 141l13-47c3-12 13-20 26-20h131c13 0 24 7 30 19l23 48v24H70z"
            fill="#F8F8F2"
            stroke="#426D69"
            strokeWidth="3"
          />
          <path d="M101 99c2-9 9-14 19-14h44v42h-74z" fill="#BCD5CC" />
          <path d="M174 85h57c9 0 15 5 19 13l15 29h-91z" fill="#BCD5CC" />
          <rect x="84" y="131" width="197" height="11" rx="5" fill="#E6AD54" />
          <circle cx="117" cy="161" r="20" fill="#27343C" />
          <circle cx="252" cy="161" r="20" fill="#27343C" />
          <circle cx="117" cy="161" r="9" fill="#BCC6BD" />
          <circle cx="252" cy="161" r="9" fill="#BCC6BD" />
          <circle cx="203" cy="108" r="11" fill="#7DE0B0" fillOpacity=".75" />
          <circle cx="228" cy="108" r="11" fill="#7DE0B0" fillOpacity=".75" />
          <path
            d="M78 70h56"
            stroke="#FDF9EF"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M47 111h24m-31 13h27"
            stroke="#FDF9EF"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <text
            x="106"
            y="58"
            textAnchor="middle"
            fill="#39615C"
            fontSize="10"
            fontWeight="800"
          >
            ROOM FOR ONE MORE
          </text>
        </>
      )}
      {scene === 'route' && (
        <>
          <path
            d="M70 154c16-33 38-42 63-17 26 27 38 14 56-23s43-40 63-15 37 31 50-7"
            stroke="#F7F1E5"
            strokeWidth="20"
            strokeLinecap="round"
          />
          <path
            className="commute-route-dash"
            d="M70 154c16-33 38-42 63-17 26 27 38 14 56-23s43-40 63-15 37 31 50-7"
            stroke="#DDAA3A"
            strokeWidth="4"
            strokeDasharray="8 8"
            strokeLinecap="round"
          />
          <circle cx="70" cy="154" r="18" fill="#3D7967" />
          <circle cx="302" cy="92" r="18" fill="#E5804E" />
          <path
            d="M70 147c-7 0-12 5-12 12 0 9 12 21 12 21s12-12 12-21c0-7-5-12-12-12zm0 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8z"
            fill="#FFF8EA"
          />
          <path
            d="M302 85c-7 0-12 5-12 12 0 9 12 21 12 21s12-12 12-21c0-7-5-12-12-12zm0 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8z"
            fill="#FFF8EA"
          />
          <rect x="40" y="105" width="35" height="28" rx="4" fill="#D79B66" />
          <path d="M36 106l22-18 22 18" fill="#9D4D3D" />
          <path d="M274 139h45v25h-45z" fill="#668671" />
          <path d="M270 140l26-19 27 19" fill="#D58A55" />
        </>
      )}
      {scene === 'pin' && (
        <>
          <rect x="119" y="29" width="122" height="165" rx="24" fill="#26393A" />
          <rect x="127" y="39" width="106" height="145" rx="18" fill="#F9F4E9" />
          <rect x="159" y="48" width="42" height="4" rx="2" fill="#AEB7A8" />
          <circle cx="180" cy="91" r="29" fill="#DFF0E5" />
          <path
            d="M166 91l9 9 19-20"
            stroke="#198663"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="180"
            y="134"
            textAnchor="middle"
            fill="#35443C"
            fontSize="8"
            fontWeight="700"
          >
            SHOW YOUR DRIVER
          </text>
          <rect x="139" y="143" width="19" height="23" rx="4" fill="#F2C36E" />
          <rect x="163" y="143" width="19" height="23" rx="4" fill="#F2C36E" />
          <rect x="187" y="143" width="19" height="23" rx="4" fill="#F2C36E" />
          <rect x="211" y="143" width="19" height="23" rx="4" fill="#F2C36E" />
          <text
            x="148.5"
            y="160"
            textAnchor="middle"
            fill="#49391E"
            fontSize="14"
            fontWeight="900"
          >
            4
          </text>
          <text
            x="172.5"
            y="160"
            textAnchor="middle"
            fill="#49391E"
            fontSize="14"
            fontWeight="900"
          >
            8
          </text>
          <text
            x="196.5"
            y="160"
            textAnchor="middle"
            fill="#49391E"
            fontSize="14"
            fontWeight="900"
          >
            2
          </text>
          <text
            x="220.5"
            y="160"
            textAnchor="middle"
            fill="#49391E"
            fontSize="14"
            fontWeight="900"
          >
            9
          </text>
          <circle cx="97" cy="148" r="21" fill="#F2C36E" />
          <path
            d="M88 149l7 7 13-15"
            stroke="#785A30"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {scene === 'workplace' && (
        <>
          <path d="M40 143h280v67H40z" fill="#777B70" />
          <path
            d="M50 153h260"
            stroke="#F7F1E5"
            strokeWidth="4"
            strokeDasharray="15 12"
          />
          <path
            d="M65 122V65h61v57M138 122V47h87v75M236 122V72h57v50"
            fill="#D9CBAE"
            stroke="#806B55"
            strokeWidth="4"
          />
          <path
            d="M75 77h12v15H75zm25 0h12v15h-12zm48-17h14v18h-14zm28 0h14v18h-14zm28 0h14v18h-14zm-80 77h52"
            fill="#78998C"
          />
          <circle cx="102" cy="164" r="13" fill="#29373C" />
          <circle cx="153" cy="164" r="13" fill="#29373C" />
          <path
            d="M102 164h31l18-21h17l-10 21h-25l-13-19h-18l-7 19"
            stroke="#E5B64D"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="204" cy="164" r="13" fill="#29373C" />
          <circle cx="255" cy="164" r="13" fill="#29373C" />
          <path
            d="M204 164h31l18-21h17l-10 21h-25l-13-19h-18l-7 19"
            stroke="#263E52"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="133" cy="128" r="7" fill="#C98D6D" />
          <path d="M126 136h14l7 16h-23z" fill="#E7804B" />
          <circle cx="235" cy="128" r="7" fill="#C98D6D" />
          <path d="M228 136h14l7 16h-23z" fill="#477F78" />
        </>
      )}
      {scene === 'fuelshare' && (
        <>
          <path d="M34 157h292v53H34z" fill="#888879" />
          <path
            d="M52 171h55m37 0h55m37 0h55"
            stroke="#F7F1E5"
            strokeWidth="4"
            strokeDasharray="12 10"
          />
          <path
            d="M56 147l13-40c3-10 11-16 21-16h97c10 0 19 6 24 15l18 41v17H56z"
            fill="#F8F8F2"
            stroke="#496A67"
            strokeWidth="3"
          />
          <path
            d="M82 106c2-7 8-11 16-11h33v34H72zM141 95h42c7 0 12 4 16 11l13 23h-71z"
            fill="#BCD5CC"
          />
          <circle cx="91" cy="163" r="15" fill="#29373C" />
          <circle cx="196" cy="163" r="15" fill="#29373C" />
          <circle cx="91" cy="163" r="7" fill="#D9D4C5" />
          <circle cx="196" cy="163" r="7" fill="#D9D4C5" />
          <circle cx="247" cy="164" r="12" fill="#29373C" />
          <circle cx="299" cy="164" r="12" fill="#29373C" />
          <path
            d="M247 164h31l17-21h16l-9 21h-24l-13-18h-16l-8 18"
            stroke="#E8B943"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M268 124h17"
            stroke="#283940"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
};

export const CommuteSceneCards: React.FC = () => (
  <div
    className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    style={{ perspective: '1200px' }}
  >
    {commuteScenes.map((scene, index) => (
      <article
        key={scene.number}
        className="scene-card stagger-item group overflow-hidden rounded-[1.4rem] border border-slate-200/80 bg-white/95 shadow-[0_12px_35px_rgba(70,54,30,.08)] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_24px_52px_rgba(16,185,129,.16)] dark:border-white/10 dark:bg-[#111827]/95"
        style={
          {
            '--scene-accent': scene.color,
            '--stagger-index': index,
            transformStyle: 'preserve-3d',
          } as React.CSSProperties
        }
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden p-2">
          <CommuteArtwork
            scene={scene.art}
            label={`${scene.title} commute illustration`}
            usePhoto
          />
          <span className="absolute left-4 top-4 rounded-full bg-white/95 px-2.5 py-1 font-mono text-[9px] font-bold tracking-wider text-slate-800 shadow-sm">
            {scene.number}
          </span>
          <ArrowUpRight className="absolute right-4 top-4 h-6 w-6 rounded-full bg-white/95 p-1 text-slate-800 shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-45" />
        </div>
        <div className="px-5 pb-5 pt-2">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: scene.color || '#10B981' }}
            />
            <h3 className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              {scene.title}
            </h3>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {scene.detail}
          </p>
        </div>
      </article>
    ))}
  </div>
);