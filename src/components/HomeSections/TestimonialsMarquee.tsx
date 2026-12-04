import React from 'react';
import { Star } from 'lucide-react';

const TESTIMONIALS = [
  { text: 'Yaar itna useful app! Gate pass mein 2 min laga 🔥', name: 'Arjun, CSE 3rd Year' },
  { text: 'Buggy ka wait khatam. Finally track kar sakte hain!', name: 'Sneha, BBA 2nd Year' },
  { text: 'Helmet sharing is genius. Ek banda helmet laata hai, dono jaate hain 😂', name: 'Dev, ME 4th Year' },
  { text: '15 minute gate pass literally saved my parking fine', name: 'Priya, BCA 1st Year' },
  { text: 'Scroll experience is 🔥🔥 best campus app ever', name: 'Mohit, MBA' },
  { text: 'Saath chalo wala concept bahut smart hai ngl', name: 'Riya, B.Pharm 3rd Year' },
];

export const TestimonialsMarquee: React.FC = () => {
  const rowItems = [...TESTIMONIALS, ...TESTIMONIALS];

  return (
    <section className="space-y-4 overflow-hidden">
      <div className="text-center space-y-1">
        <span className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
          Student Voices
        </span>
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0F172A] dark:text-white">
          Loved across Amrapali Campus
        </h2>
      </div>

      <div className="marquee-wrapper space-y-4 py-2">
        <div className="marquee-track">
          {rowItems.map((item, idx) => (
            <div
              key={`r1-${idx}`}
              className="w-72 shrink-0 p-4 rounded-2xl bg-white/85 dark:bg-[#111827]/85 backdrop-blur-md border border-[#E2E8F0] dark:border-slate-800 border-l-4 border-l-emerald-500 shadow-sm space-y-2.5"
            >
              <div className="flex gap-0.5 text-emerald-500">
                {[0, 1, 2, 3, 4].map((s) => (
                  <Star key={s} className="w-3.5 h-3.5 fill-emerald-500" />
                ))}
              </div>
              <p className="text-xs text-gray-800 dark:text-gray-200 leading-relaxed font-medium">
                "{item.text}"
              </p>
              <span className="block text-[11px] font-mono text-gray-500 dark:text-gray-400">
                &mdash; {item.name}
              </span>
            </div>
          ))}
        </div>

        <div className="marquee-track marquee-track-reverse">
          {rowItems.map((item, idx) => (
            <div
              key={`r2-${idx}`}
              className="w-72 shrink-0 p-4 rounded-2xl bg-white/85 dark:bg-[#111827]/85 backdrop-blur-md border border-[#E2E8F0] dark:border-slate-800 border-l-4 border-l-amber-500 shadow-sm space-y-2.5"
            >
              <div className="flex gap-0.5 text-emerald-500">
                {[0, 1, 2, 3, 4].map((s) => (
                  <Star key={s} className="w-3.5 h-3.5 fill-emerald-500" />
                ))}
              </div>
              <p className="text-xs text-gray-800 dark:text-gray-200 leading-relaxed font-medium">
                "{item.text}"
              </p>
              <span className="block text-[11px] font-mono text-gray-500 dark:text-gray-400">
                &mdash; {item.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
