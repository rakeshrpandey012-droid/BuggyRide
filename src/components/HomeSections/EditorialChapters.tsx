import React from 'react';
import { ArrowRight, BadgeCheck, Building2, MapPinned, ShieldCheck } from 'lucide-react';
import { useBuggyRide } from '../../context/useBuggyRide';
import { CommuteSceneCards } from '../CommuteSceneCards';
import { FannedCardDeck } from '../FannedCardDeck';

const communities = [
  {
    title: 'College',
    detail: 'Find classmates and campus-approved pickup points.',
    icon: Building2,
    color: 'text-amber-500',
  },
  {
    title: 'Workplace',
    detail: 'Match with colleagues sharing your daily schedule.',
    icon: BadgeCheck,
    color: 'text-emerald-600',
  },
  {
    title: 'Area',
    detail: 'Coordinate with verified neighbors on the same route.',
    icon: MapPinned,
    color: 'text-rose-600',
  },
];

export const EditorialChapters: React.FC = () => {
  const { setActiveTab } = useBuggyRide();

  return (
    <>
      <section
        id="how-it-works"
        className="relative z-10 grid scroll-mt-24 gap-8 overflow-hidden rounded-[2rem] border border-[#E8DDC9] bg-[#F4EBDC]/95 p-6 shadow-sm dark:border-white/10 dark:bg-[#111827]/95 sm:p-10 lg:grid-cols-12 lg:items-center"
      >
        <div className="lg:col-span-7">
          <p className="editorial-kicker">01 — HOW IT WORKS</p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-extrabold leading-tight tracking-[-.05em] text-slate-900 dark:text-white sm:text-5xl">
            Post it. Match it. Share the <span className="text-[#E11D48]">fuel.</span>
          </h2>
          <div className="mt-7 grid grid-cols-3 gap-3">
            {[
              ['COST', 'Fuel share'],
              ['WHO', 'Your community'],
              ['PICKUP', '4-Digit OTP'],
            ].map(([label, value]) => (
              <div
                key={label}
                className="border-t border-slate-300 pt-3 dark:border-white/15"
              >
                <p className="font-mono text-[9px] font-bold tracking-[.14em] text-slate-500">
                  {label}
                </p>
                <p className="mt-1 text-xs font-bold text-slate-800 dark:text-slate-100 sm:text-sm">
                  {value}
                </p>
              </div>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('gate-pass')}
          className="group flex items-center justify-between gap-4 rounded-2xl border border-emerald-800/10 bg-[#123B32] p-5 text-left text-white shadow-xl transition hover:-translate-y-1 hover:shadow-2xl lg:col-span-5"
        >
          <span>
            <span className="block font-mono text-[9px] font-bold tracking-[.16em] text-emerald-200">
              QUICK LAUNCH
            </span>
            <span className="mt-1 block font-display text-xl font-extrabold">
              15-Minute Geo-Fenced Gate Pass
            </span>
            <span className="mt-2 block text-xs text-emerald-50/75">
              A timed QR pass, synced with the guard portal.
            </span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
        </button>
      </section>

      <section id="scenes" className="relative z-10 scroll-mt-24 space-y-8">
        <div className="max-w-3xl">
          <p className="editorial-kicker">02 — SCENES FROM THE COMMUTE</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-.05em] text-slate-900 dark:text-white sm:text-5xl">
            Six scenes from the road.
          </h2>
        </div>
        <CommuteSceneCards />
        <FannedCardDeck />
      </section>

      <section
        id="communities"
        className="relative z-10 scroll-mt-24 rounded-[2rem] border border-slate-200/80 bg-white/95 p-6 shadow-sm dark:border-white/10 dark:bg-[#111827]/95 sm:p-10"
      >
        <p className="editorial-kicker">03 — WHY WE BUILT IT</p>
        <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-.05em] text-slate-900 dark:text-white sm:text-5xl">
          Empty seats. Same road.
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Three ways to ride together, rooted in communities you know.
        </p>
        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          {communities.map(({ title, detail, icon: Icon, color }, index) => (
            <article
              key={title}
              className="stagger-item rounded-2xl border border-slate-200 bg-[#FAF7F0] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-[#0D1420]"
              style={{ '--stagger-index': index } as React.CSSProperties}
            >
              <Icon className={`h-6 w-6 ${color}`} />
              <h3 className="mt-4 font-display text-xl font-extrabold text-slate-900 dark:text-white">
                {title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {detail}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section
        id="safety"
        className="relative z-10 grid scroll-mt-24 gap-6 rounded-[2rem] bg-[#111827] p-6 text-white shadow-2xl sm:p-10 lg:grid-cols-2 lg:items-center"
      >
        <div>
          <p className="editorial-kicker">04 — TRUST &amp; SAFETY</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-.05em] sm:text-5xl">
            Safety built into every trip.
          </h2>
          <p className="mt-3 text-lg font-bold text-emerald-300">
            सुरक्षित और भरोसेमंद सफर।
          </p>
          <div className="mt-7 space-y-3">
            {[
              ['4-digit PIN verification', 'Confirm the pickup with your driver.'],
              ['Women-only ride circles', 'Connect through a verified campus community.'],
              [
                '15-Min Geo-Fenced Gate Pass & 1-Tap SOS',
                'Pass activity syncs to Gate 1; SOS keeps emergency tools close.',
              ],
            ].map(([title, detail]) => (
              <div
                key={title}
                className="flex gap-3 rounded-xl border border-white/10 bg-white/5 p-3"
              >
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                <p className="text-xs leading-relaxed">
                  <strong className="block text-sm text-white">{title}</strong>
                  <span className="text-slate-300">{detail}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-amber-300/20 bg-[#0A0F18] p-5 sm:p-7">
          <p className="font-mono text-[10px] font-bold tracking-[.16em] text-amber-300">
            HOW PICKUP WORKS
          </p>
          <p className="mt-2 text-sm font-bold text-white">
            Show your driver the pickup PIN
          </p>
          <div
            className="mt-5 flex gap-2"
            aria-label="Example four-digit pickup PIN"
          >
            {['4', '8', '2', '9'].map((digit, index) => (
              <span
                key={`${digit}-${index}`}
                className="flex h-14 w-14 items-center justify-center rounded-xl border border-amber-300/50 bg-amber-300/10 font-mono text-2xl font-extrabold text-amber-200 shadow-[0_0_22px_rgba(245,158,11,.16)]"
              >
                {digit}
              </span>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};