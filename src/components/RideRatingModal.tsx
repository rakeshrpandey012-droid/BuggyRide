import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Award, CheckCircle2, Star, X } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { useBuggyRide } from '../context/useBuggyRide';

interface RideRatingModalProps {
  isOpen: boolean;
  driverName: string;
  route: string;
  onClose: () => void;
}

const QUICK_TAGS = ['On Time', 'Spare Helmet', 'Safe Rider', 'Clean Vehicle'] as const;

export const RideRatingModal: React.FC<RideRatingModalProps> = ({
  isOpen,
  driverName,
  route,
  onClose,
}) => {
  const { updateUserProfile, addToast } = useBuggyRide();
  const [stars, setStars] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>(['On Time']);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || typeof document === 'undefined') return null;

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      updateUserProfile({ isVerified: true });

      if (isSupabaseConfigured && supabase) {
        await supabase
          .from('profiles')
          .update({
            rating_avg: stars,
            is_verified: true,
          })
          .eq('name', driverName);
      }

      addToast(
        `Rated ${driverName} ${stars}★ (${selectedTags.join(', ') || 'Verified Trip'}).`,
        'success'
      );
      onClose();
    } catch {
      addToast('Saved trip rating locally.', 'info');
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/65 p-4 backdrop-blur-sm animate-fade-in"
    >
      <div className="my-auto w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white/95 p-6 shadow-2xl backdrop-blur-xl dark:border-slate-800 dark:bg-[#111827]/95 animate-modal-in">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <span className="rounded-xl bg-amber-100 p-2 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <Award className="h-4 w-4" />
            </span>
            <div>
              <h3 className="font-display text-base font-bold text-gray-900 dark:text-white">
                Rate Your Campus Ride
              </h3>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                {driverName} &bull; {route}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5 text-xs">
          <div className="flex flex-col items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Tap to Rate
            </span>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setStars(value)}
                  className="cursor-pointer rounded-xl p-1.5 transition-transform hover:scale-110 active:scale-95"
                >
                  <Star
                    className={`h-8 w-8 ${
                      value <= stars
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-gray-300 dark:text-gray-700'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block font-bold text-gray-700 dark:text-gray-300">
              Reliability &amp; Safety Badges
            </span>
            <div className="flex flex-wrap gap-2">
              {QUICK_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 font-semibold transition-all ${
                      active
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'border-gray-200 bg-gray-50 text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                    }`}
                  >
                    {active && <CheckCircle2 className="h-3.5 w-3.5" />}
                    <span>{tag}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 cursor-pointer rounded-xl border border-gray-200 py-2.5 font-semibold text-gray-600 dark:border-gray-700 dark:text-gray-300"
            >
              Skip
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 cursor-pointer rounded-xl bg-emerald-600 py-2.5 font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Submit Rating'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
