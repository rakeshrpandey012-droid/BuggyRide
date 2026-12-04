import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { commuteScenes, type SceneType } from './commuteScenes';

export const CommuteArtwork: React.FC<{ scene: SceneType; label: string }> = ({ scene, label }) => (
  <svg aria-hidden={!label} aria-label={label || undefined} role={label ? 'img' : undefined} viewBox="0 0 360 210" className="h-full w-full" fill="none">
    <rect width="360" height="210" rx="20" fill="#F5EBDD" />
    <circle cx="293" cy="48" r="23" fill="#F3C875" />
    <path d="M0 137c44-18 83-12 126 2s77 8 119-8 76-19 115-2v81H0z" fill="#CBD5B4" />
    <path d="M0 166c55-14 102-8 149 5s105 11 211-12v51H0z" fill="#B2C39F" />
    {scene === 'gate' && <>
      <path d="M93 163V82c0-22 18-40 40-40h94c22 0 40 18 40 40v81" stroke="#9D4D3D" strokeWidth="13" />
      <path d="M121 67h118" stroke="#9D4D3D" strokeWidth="13" strokeLinecap="round" />
      <rect x="132" y="53" width="97" height="23" rx="5" fill="#FFF8EA" />
      <text x="180" y="68" textAnchor="middle" fill="#71382F" fontSize="10" fontWeight="800">AMRAPALI • GATE 1</text>
      <path d="M111 162h138" stroke="#E8E0D2" strokeWidth="9" />
      <rect x="275" y="123" width="42" height="52" rx="7" fill="#172638" />
      <rect x="281" y="130" width="30" height="30" rx="4" fill="#F8F5E9" />
      <path d="M287 136h7v7h-7zm12 0h7v7h-7zm-12 12h7v7h-7zm12 0h7v7h-7z" fill="#10A879" />
    </>}
    {scene === 'stop' && <>
      <path d="M89 153V73h185v80" stroke="#365D55" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M82 75h199l-14-26H99z" fill="#D87950" />
      <path d="M102 95h159v55H102z" fill="#E5F0E7" fillOpacity=".75" />
      <path d="M122 95v55m55-55v55m55-55v55" stroke="#78988A" strokeWidth="4" />
      <rect x="56" y="152" width="246" height="12" rx="6" fill="#857E69" />
      <circle cx="123" cy="163" r="11" fill="#27333A" /><circle cx="257" cy="163" r="11" fill="#27333A" />
      <path d="M110 150h152l-15-28h-98z" fill="#EBA83C" />
      <rect x="161" y="128" width="37" height="17" rx="3" fill="#334A50" />
    </>}
    {scene === 'scooter' && <>
      <circle cx="114" cy="155" r="25" fill="#26353A" /><circle cx="114" cy="155" r="12" fill="#F5EBDD" />
      <circle cx="263" cy="155" r="25" fill="#26353A" /><circle cx="263" cy="155" r="12" fill="#F5EBDD" />
      <path d="M114 154h67l43-45h39l-15 45h-52l-26-41h-39l-17 41" stroke="#D64B3F" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M194 108h48" stroke="#273A40" strokeWidth="7" strokeLinecap="round" />
      <circle cx="174" cy="73" r="18" fill="#D89C75" /><path d="M154 69c5-25 43-27 48 1z" fill="#243943" />
      <path d="M158 92h50l18 42h-50z" fill="#3B766D" />
      <circle cx="228" cy="83" r="17" fill="#C88867" /><path d="M210 78c3-23 37-24 42 2z" fill="#E9B84F" />
      <path d="M214 101h42l18 37h-48z" fill="#E58D50" />
    </>}
    {scene === 'seats' && <>
      <path d="M70 141l13-47c3-12 13-20 26-20h131c13 0 24 7 30 19l23 48v24H70z" fill="#3C7180" />
      <path d="M101 99c2-9 9-14 19-14h44v42h-74z" fill="#DCE8DF" />
      <path d="M174 85h57c9 0 15 5 19 13l15 29h-91z" fill="#DCE8DF" />
      <rect x="84" y="131" width="197" height="11" rx="5" fill="#E6AD54" />
      <circle cx="117" cy="161" r="20" fill="#27343C" /><circle cx="252" cy="161" r="20" fill="#27343C" />
      <circle cx="117" cy="161" r="9" fill="#BCC6BD" /><circle cx="252" cy="161" r="9" fill="#BCC6BD" />
      <circle cx="203" cy="108" r="8" fill="#F4CB78" /><circle cx="228" cy="108" r="8" fill="#F4CB78" />
      <path d="M78 70h56" stroke="#FDF9EF" strokeWidth="8" strokeLinecap="round" />
      <text x="106" y="58" textAnchor="middle" fill="#39615C" fontSize="10" fontWeight="800">ROOM FOR ONE MORE</text>
    </>}
    {scene === 'route' && <>
      <path d="M70 154c16-33 38-42 63-17 26 27 38 14 56-23s43-40 63-15 37 31 50-7" stroke="#F7F1E5" strokeWidth="20" strokeLinecap="round" />
      <path d="M70 154c16-33 38-42 63-17 26 27 38 14 56-23s43-40 63-15 37 31 50-7" stroke="#548678" strokeWidth="4" strokeDasharray="8 8" strokeLinecap="round" />
      <circle cx="70" cy="154" r="18" fill="#E5804E" /><circle cx="302" cy="92" r="18" fill="#3D7967" />
      <path d="M70 147c-7 0-12 5-12 12 0 9 12 21 12 21s12-12 12-21c0-7-5-12-12-12zm0 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8z" fill="#FFF8EA" />
      <path d="M302 85c-7 0-12 5-12 12 0 9 12 21 12 21s12-12 12-21c0-7-5-12-12-12zm0 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8z" fill="#FFF8EA" />
      <rect x="40" y="105" width="35" height="28" rx="4" fill="#D79B66" /><path d="M36 106l22-18 22 18" fill="#9D4D3D" />
      <path d="M274 139h45v25h-45z" fill="#668671" /><path d="M270 140l26-19 27 19" fill="#D58A55" />
    </>}
    {scene === 'pin' && <>
      <rect x="119" y="29" width="122" height="165" rx="24" fill="#26393A" />
      <rect x="127" y="39" width="106" height="145" rx="18" fill="#F9F4E9" />
      <rect x="159" y="48" width="42" height="4" rx="2" fill="#AEB7A8" />
      <circle cx="180" cy="91" r="29" fill="#DFF0E5" />
      <path d="M166 91l9 9 19-20" stroke="#198663" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <text x="180" y="137" textAnchor="middle" fill="#35443C" fontSize="9" fontWeight="700">YOUR PICKUP PIN</text>
      <text x="180" y="160" textAnchor="middle" fill="#178665" fontSize="23" fontWeight="900" letterSpacing="4">4829</text>
      <circle cx="97" cy="148" r="21" fill="#F2C36E" /><path d="M88 149l7 7 13-15" stroke="#785A30" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </>}
  </svg>
);

export const CommuteSceneCards: React.FC = () => (
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {commuteScenes.map((scene, index) => (
      <article
        key={scene.number}
        className="scene-card stagger-item group overflow-hidden rounded-[1.4rem] border border-slate-200/80 bg-white/90 shadow-[0_12px_35px_rgba(70,54,30,.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_48px_rgba(70,54,30,.14)] dark:border-white/10 dark:bg-[#111827]/90"
        style={{ '--scene-accent': scene.color, '--stagger-index': index } as React.CSSProperties}
      >
        <div className="relative h-44 overflow-hidden p-2 sm:h-48">
          <CommuteArtwork scene={scene.art} label={`${scene.title} commute illustration`} />
          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-2.5 py-1 font-mono text-[9px] font-bold tracking-wider text-slate-600 shadow-sm">
            {scene.number}
          </span>
          <ArrowUpRight className="absolute right-4 top-4 h-4 w-4 rounded-full bg-white/90 p-0.5 text-slate-700 transition-transform group-hover:rotate-45" />
        </div>
        <div className="px-5 pb-5 pt-2">
          <h3 className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">{scene.title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{scene.detail}</p>
        </div>
      </article>
    ))}
  </div>
);
