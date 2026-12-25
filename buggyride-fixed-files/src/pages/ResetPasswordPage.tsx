import React, { useEffect, useState } from 'react';
import { useBuggyRide } from '../context/useBuggyRide';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  ShieldAlert,
} from 'lucide-react';
import {
  cleanAuthUrl,
  isSupabaseConfigured,
  supabase,
} from '../lib/supabaseClient';

type Screen = 'checking' | 'ready' | 'expired' | 'disabled';

const checkStrength = (value: string) => {
  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/[0-9]/.test(value) && /[^A-Za-z0-9]/.test(value)) score += 1;
  return score;
};

const STRENGTH_LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
const STRENGTH_COLORS = [
  'bg-red-500',
  'bg-orange-500',
  'bg-amber-500',
  'bg-emerald-500',
  'bg-emerald-500',
];

export const ResetPasswordPage: React.FC = () => {
  const { setActiveTab, addToast, currentUser } = useBuggyRide();

  const [screen, setScreen] = useState<Screen>('checking');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setScreen('disabled');
      return;
    }

    let active = true;
    void supabase.auth
      .getUser()
      .then(({ data, error }) => {
        if (!active) return;
        if (error && !/session/i.test(error.message)) {
          console.error('Unable to verify the recovery session.', error);
        }
        if (data.user) {
          setEmail(data.user.email || currentUser?.email || '');
          setScreen('ready');
          return;
        }
        setScreen('expired');
      })
      .catch((error) => {
        if (!active) return;
        console.error('Unable to verify the recovery session.', error);
        setScreen('expired');
      });

    return () => {
      active = false;
    };
  }, [currentUser?.email]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSaving) return;

    if (password.length < 8) {
      addToast('Use at least 8 characters for your new password.', 'warning');
      return;
    }
    if (password !== confirmPassword) {
      addToast('The two passwords do not match.', 'warning');
      return;
    }
    if (!supabase) {
      addToast('Password reset is not configured in this build.', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        addToast(error.message, 'error');
        return;
      }
      cleanAuthUrl();
      setDone(true);
      addToast('Password updated. You are signed in.', 'success');
      window.setTimeout(() => setActiveTab('find-rides'), 1200);
    } catch (error) {
      console.error('Unable to update the password.', error);
      addToast(
        error instanceof Error ? error.message : 'Unable to update the password.',
        'error'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleResend = async () => {
    if (!supabase || !email.trim()) {
      addToast('Enter the email address of your campus account.', 'info');
      return;
    }
    setIsResending(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      addToast(
        error ? error.message : `New reset link sent to ${email.trim()}.`,
        error ? 'error' : 'success'
      );
    } finally {
      setIsResending(false);
    }
  };

  const strength = checkStrength(password);

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col gap-6 py-6">
      <button
        type="button"
        onClick={() => setActiveTab('auth')}
        className="inline-flex w-fit cursor-pointer items-center gap-2 text-xs font-semibold text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to sign in
      </button>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#111827]">
        <header className="border-b border-slate-200 px-6 py-5 dark:border-white/10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-400">
            Account recovery
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Set a new password
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            Choose a password you have not used before. It works for this device and every
            other device you sign in on.
          </p>
        </header>

        <div className="px-6 py-6">
          {screen === 'checking' && (
            <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              Checking your reset link…
            </div>
          )}

          {screen === 'disabled' && (
            <div className="space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2 font-semibold text-amber-700 dark:text-amber-400">
                <ShieldAlert className="h-4 w-4" />
                Cloud sign-in is not configured
              </div>
              <p>
                Add <code className="font-mono text-xs">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-mono text-xs">VITE_SUPABASE_ANON_KEY</code> to your
                environment to use password reset.
              </p>
            </div>
          )}

          {screen === 'expired' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-700 dark:text-amber-400">
                <ShieldAlert className="h-4 w-4" />
                This reset link has expired
              </div>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Reset links last for one hour and work once. Request a new link below.
              </p>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Campus email
                <div className="relative mt-1.5">
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="name@amrapali.ac.in"
                    className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-3.5 text-sm font-medium text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500 dark:border-white/10 dark:bg-[#0B101B] dark:text-white"
                  />
                </div>
              </label>
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending}
                className="h-11 w-full cursor-pointer rounded-lg bg-slate-900 text-sm font-bold text-white transition-colors hover:bg-slate-800 disabled:cursor-wait disabled:opacity-70 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
              >
                {isResending ? 'Sending…' : 'Send a new reset link'}
              </button>
            </div>
          )}

          {screen === 'ready' && done && (
            <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div className="text-sm leading-relaxed text-emerald-900 dark:text-emerald-200">
                <p className="font-bold">Password changed</p>
                <p>Taking you to your rides…</p>
              </div>
            </div>
          )}

          {screen === 'ready' && !done && (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Account: <span className="font-semibold">{email || 'signed-in user'}</span>
              </p>

              <label className="block font-bold text-slate-700 dark:text-slate-300">
                New password
                <div className="relative mt-1.5">
                  <KeyRound className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm font-medium text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500 dark:border-white/10 dark:bg-[#0B101B] dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-3.5 cursor-pointer text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </label>

              {password.length > 0 && (
                <div className="flex items-center gap-2">
                  <div className="flex h-1 flex-1 gap-1">
                    {[0, 1, 2, 3].map((index) => (
                      <span
                        key={index}
                        className={`h-1 flex-1 rounded-full ${
                          index < strength ? STRENGTH_COLORS[strength] : 'bg-slate-200 dark:bg-white/10'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="w-16 text-right text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {STRENGTH_LABELS[strength]}
                  </span>
                </div>
              )}

              <label className="block font-bold text-slate-700 dark:text-slate-300">
                Confirm password
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  autoComplete="new-password"
                  placeholder="Repeat the new password"
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500 dark:border-white/10 dark:bg-[#0B101B] dark:text-white"
                />
              </label>

              {confirmPassword.length > 0 && confirmPassword !== password && (
                <p className="text-[11px] font-semibold text-red-600 dark:text-red-400">
                  The two passwords do not match.
                </p>
              )}

              <button
                type="submit"
                disabled={isSaving}
                className="h-11 w-full cursor-pointer rounded-lg bg-emerald-600 text-sm font-bold text-white transition-colors hover:bg-emerald-500 disabled:cursor-wait disabled:opacity-70"
              >
                {isSaving ? 'Saving…' : 'Save new password'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
