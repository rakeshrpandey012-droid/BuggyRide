import React, { useState, useRef, useEffect } from 'react';
import { useBuggyRide } from '../context/useBuggyRide';
import {
  Sun,
  Moon,
  Monitor,
  ArrowLeft,
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Clock,
  CheckCircle2,
  KeyRound,
  RotateCcw,
  Bike,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';

import { CAMPUS_CONFIG } from '../config/campusConfig';
import {
  RESET_PASSWORD_PATH,
  getAuthRedirectUrl,
  isSupabaseConfigured,
  supabase,
} from '../lib/supabaseClient';
import { isDemoModeEnabled } from '../utils/demoMode';
import { PlayfulButton } from '../components/PlayfulButton';

const DEFAULT_AVATAR =
  '/photos/woman-using-taxi-app-smartphone-vector-illustration-holding-open-interface-shows-map-car-location-icons-445318165.webp';

const getGoogleOAuthError = (message: string) =>
  /unsupported provider|provider.{0,30}(?:not enabled|disabled)/i.test(message)
    ? 'Google sign-in is disabled in Supabase. Enable Google under Authentication → Providers → Google, then configure the Google OAuth client ID and secret.'
    : message;

const isPhoneLike = (val: string) => /^\+?[0-9\s-]{8,15}$/.test(val.trim());
const isValidEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

export const AuthPage: React.FC = () => {
  const {
    themeMode,
    systemDark,
    setThemeMode,
    setActiveTab,
    loginUser,
    addToast,
  } = useBuggyRide();

  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'otp'>('signin');
  const [authRole, setAuthRole] = useState<'commuter' | 'driver' | 'guard'>(
    'commuter'
  );
  const [useMagicLink, setUseMagicLink] = useState(false);
  const showDemoControls = isDemoModeEnabled();

  const [signInIdentifier, setSignInIdentifier] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [oauthNotice, setOauthNotice] = useState<string | null>(null);
  const [pendingConfirmEmail, setPendingConfirmEmail] = useState<string | null>(null);
  const [isResendingConfirm, setIsResendingConfirm] = useState(false);

  const allowDemoFallback = showDemoControls;

  const [signUpName, setSignUpName] = useState('');
  const [signUpRoll, setSignUpRoll] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpDept, setSignUpDept] = useState('B.Tech CSE • Final Year');
  const [signUpPhone, setSignUpPhone] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [hasVehicleAndHelmet, setHasVehicleAndHelmet] = useState(false);
  const [vehiclePlate, setVehiclePlate] = useState('');

  const [otpValues, setOtpValues] = useState(['', '', '', '', '', '']);
  const [otpTimerSec, setOtpTimerSec] = useState(45);
  const [isOtpSubmitting, setIsOtpSubmitting] = useState(false);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const getPasswordStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 6) score++;
    if (pass.length >= 10) score++;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };
  const passwordStrength = getPasswordStrength(signUpPassword);

  const normalizedSignUpEmail = signUpEmail.trim().toLowerCase();
  const isCampusEmail = CAMPUS_CONFIG.allowedEmailDomains.some((domain) =>
    normalizedSignUpEmail.endsWith(domain.toLowerCase())
  );
  // Allow personal emails during sign-up; tighten to `isCampusEmail` in production if desired
  const canRegisterEmail = isValidEmail(normalizedSignUpEmail);

  useEffect(() => {
    let interval: ReturnType<typeof window.setInterval> | null = null;
    if (authMode === 'otp' && otpTimerSec > 0) {
      interval = window.setInterval(() => {
        setOtpTimerSec((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) window.clearInterval(interval);
    };
  }, [authMode, otpTimerSec]);

  const handleOtpChange = (index: number, val: string) => {
    const char = val.slice(-1);
    const updated = [...otpValues];
    updated[index] = char;
    setOtpValues(updated);

    if (char && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === 'Backspace' && !otpValues[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim().slice(0, 6);
    if (/^\d+$/.test(pastedData)) {
      const updated = pastedData
        .split('')
        .concat(Array(6 - pastedData.length).fill(''));
      setOtpValues(updated);
      const focusIndex = Math.min(pastedData.length, 5);
      otpInputRefs.current[focusIndex]?.focus();
    }
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setPendingConfirmEmail(null);
    setOauthNotice(null);

    const rawIdentifier = signInIdentifier.trim().toLowerCase();

    try {
      if (isSupabaseConfigured) {
        if (!navigator.onLine) {
          addToast('You are offline. Reconnect before signing in.', 'error');
          return;
        }
        if (!supabase) {
          addToast('Authentication client is initializing. Try again.', 'warning');
          return;
        }

        if (isPhoneLike(rawIdentifier)) {
          addToast(
            'Enter your registered email address (personal or campus) to sign in.',
            'info'
          );
          return;
        }

        if (!isValidEmail(rawIdentifier)) {
          addToast('Enter a valid email address to sign in.', 'warning');
          return;
        }

        if (useMagicLink) {
          const { error } = await supabase.auth.signInWithOtp({
            email: rawIdentifier,
            options: {
              shouldCreateUser: true,
              emailRedirectTo: getAuthRedirectUrl('/auth'),
            },
          });
          if (error) {
            addToast(error.message, 'error');
          } else {
            addToast(
              `Magic login link sent to ${rawIdentifier}. Check your inbox (and spam folder)!`,
              'success'
            );
          }
          return;
        }

        if (!signInPassword) {
          addToast('Enter your password or switch to Email Magic Link.', 'warning');
          return;
        }

        const { data, error } = await supabase.auth.signInWithPassword({
          email: rawIdentifier,
          password: signInPassword,
        });
        if (error || !data.user) {
          const isUnconfirmed = /email not confirmed/i.test(error?.message || '');
          setPendingConfirmEmail(isUnconfirmed ? rawIdentifier : null);
          addToast(
            isUnconfirmed
              ? 'Confirm your email first. Check your inbox for the verification link.'
              : error?.message || 'Invalid email or password. Please check and try again.',
            'error'
          );
          return;
        }

        let { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .maybeSingle();

        if (!profile && !profileError) {
          const derivedRoll =
            (data.user.user_metadata?.roll_no as string) ||
            (data.user.user_metadata?.roll_or_id as string) ||
            rawIdentifier.split('@')[0].toUpperCase();
          const derivedName =
            (data.user.user_metadata?.full_name as string) ||
            (data.user.user_metadata?.name as string) ||
            rawIdentifier.split('@')[0];

          const { data: createdProfile, error: createErr } = await supabase
            .from('profiles')
            .insert({
              id: data.user.id,
              name: derivedName,
              full_name: derivedName,
              roll_no: derivedRoll,
              roll_or_id: derivedRoll,
              email: data.user.email || rawIdentifier,
              phone: (data.user.user_metadata?.phone as string) || '',
              role: 'student',
              department:
                (data.user.user_metadata?.department as string) || 'Personal / Campus',
            })
            .select('*')
            .single();

          if (createErr) {
            profileError = createErr;
          } else if (createdProfile) {
            profile = createdProfile;
          }
        }

        if (profileError || !profile) {
          await supabase.auth.signOut();
          addToast(
            profileError?.message ||
              'Unable to load your profile. Check your profiles table and RLS policies.',
            'error'
          );
          return;
        }

        if (
          authRole === 'guard' &&
          profile.role !== 'guard' &&
          profile.role !== 'admin'
        ) {
          await supabase.auth.signOut();
          addToast(
            `This account is registered as ${profile.role}, not a Gate Security Operator.`,
            'error'
          );
          return;
        }

        loginUser({
          name: profile.full_name || profile.name,
          roll: profile.roll_or_id || profile.roll_no,
          role: profile.role === 'student' ? 'commuter' : profile.role,
          department: profile.department,
          email: profile.email,
          phone: profile.phone || undefined,
          vehiclePlate: profile.vehicle_plate,
          upiId: profile.upi_id || undefined,
          hasExtraHelmet: Number(profile.spare_helmets || 0) > 0,
          avatar: profile.avatar_url || DEFAULT_AVATAR,
        });
        addToast(
          `Welcome back, ${profile.full_name || profile.name}! Signed in successfully.`,
          'success'
        );
        setActiveTab(profile.role === 'guard' ? 'guard-portal' : 'find-rides');
        return;
      }

      if (isValidEmail(rawIdentifier)) {
        const localHandle = rawIdentifier.split('@')[0];
        const formattedName =
          localHandle
            .split(/[._-]+/)
            .filter(Boolean)
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
            .join(' ') || 'Member';

        loginUser({
          name: formattedName,
          roll: localHandle.toUpperCase(),
          role: authRole,
          email: rawIdentifier,
          department:
            authRole === 'guard'
              ? 'Campus Security'
              : authRole === 'driver'
                ? 'Verified Fleet Partner'
                : 'B.Tech CSE • Member',
          avatar: DEFAULT_AVATAR,
        });
        addToast(`Signed in with ${rawIdentifier}.`, 'success');
        setActiveTab(authRole === 'guard' ? 'guard-portal' : 'find-rides');
        return;
      }

      if (!allowDemoFallback) {
        addToast(
          'Enter a valid email address or configure Supabase sign-in.',
          'error'
        );
        return;
      }

      if (authRole === 'guard') {
        loginUser({
          name: 'Officer GD-09',
          roll: 'GUARD-GATE1',
          role: 'guard',
          department: 'Campus Security & Gate 1 Warden',
          avatar: DEFAULT_AVATAR,
        });
        addToast('Demo access granted as Gate 1 Security Officer.', 'success');
        setActiveTab('guard-portal');
      } else {
        loginUser({
          name: authRole === 'driver' ? 'Rohan Mehra (Partner)' : 'Aarav Sharma',
          roll: rawIdentifier ? rawIdentifier.toUpperCase() : '21041042',
          role: authRole,
          department:
            authRole === 'driver'
              ? 'Verified Fleet Partner'
              : 'B.Tech CSE - Final Year',
        });
        addToast(
          `Demo access granted as ${
            authRole === 'driver' ? 'Driver / Fleet Partner' : 'Commuter / Student'
          }.`,
          'success'
        );
        setActiveTab('find-rides');
      }
    } catch (error) {
      console.error('Sign-in request failed.', error);
      addToast(
        error instanceof Error ? error.message : 'Sign-in is unavailable.',
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      if (!isValidEmail(normalizedSignUpEmail)) {
        addToast('Please enter a valid email address.', 'warning');
        return;
      }
      if (!canRegisterEmail) {
        addToast('Please enter a valid email address.', 'warning');
        return;
      }
      if (isSupabaseConfigured) {
        if (!navigator.onLine) {
          addToast('You are offline. Reconnect before creating an account.', 'error');
          return;
        }
        if (!supabase || !signUpPassword) {
          addToast('Enter a password to create your Supabase account.', 'warning');
          return;
        }
        if (authRole === 'guard') {
          addToast(
            'Guard accounts must be provisioned by a campus administrator.',
            'warning'
          );
          return;
        }

        const resolvedRoll =
          signUpRoll.trim().toUpperCase() ||
          `BR-${normalizedSignUpEmail.split('@')[0].replace(/[^A-Z0-9]/gi, '').slice(0, 8).toUpperCase() || 'USER'}`;
        const resolvedName =
          signUpName.trim() || normalizedSignUpEmail.split('@')[0];

        const { data, error } = await supabase.auth.signUp({
          email: normalizedSignUpEmail,
          password: signUpPassword,
          options: {
            emailRedirectTo: getAuthRedirectUrl('/auth'),
            data: {
              full_name: resolvedName,
              name: resolvedName,
              roll_no: resolvedRoll,
              roll_or_id: resolvedRoll,
              role: authRole,
              department: signUpDept.trim(),
              phone: signUpPhone.trim(),
              vehicle_plate: hasVehicleAndHelmet
                ? vehiclePlate.trim().toUpperCase()
                : 'UK-04-',
              has_spare_helmet: hasVehicleAndHelmet,
            },
          },
        });
        if (error) {
          addToast(error.message, 'error');
          return;
        }
        if (!data.session) {
          setSignInIdentifier(normalizedSignUpEmail);
          setPendingConfirmEmail(normalizedSignUpEmail);
          setAuthMode('signin');
          addToast(
            'Check your email inbox (and spam folder) to confirm your account, then sign in.',
            'info'
          );
          return;
        }

        loginUser({
          name: resolvedName,
          roll: resolvedRoll,
          role: authRole,
          department: signUpDept.trim(),
          email: normalizedSignUpEmail,
          phone: signUpPhone,
          hasExtraHelmet: hasVehicleAndHelmet,
          vehiclePlate: hasVehicleAndHelmet ? vehiclePlate.toUpperCase() : '',
        });
        addToast('Account created and signed in.', 'success');
        setActiveTab('find-rides');
        return;
      }

      if (!allowDemoFallback) {
        addToast(
          'Cloud sign-up is not configured in this environment.',
          'error'
        );
        return;
      }

      setAuthMode('otp');
      setOtpTimerSec(45);
      addToast(
        `Demo verification code sent to ${normalizedSignUpEmail}: 4 8 9 2 1 0`,
        'info'
      );
    } catch (error) {
      console.error('Sign-up request failed.', error);
      addToast(
        error instanceof Error ? error.message : 'Account creation is unavailable.',
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!supabase || !pendingConfirmEmail || isResendingConfirm) return;
    setIsResendingConfirm(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: pendingConfirmEmail,
        options: { emailRedirectTo: getAuthRedirectUrl('/auth') },
      });
      addToast(
        error
          ? error.message
          : `New verification link sent to ${pendingConfirmEmail}.`,
        error ? 'error' : 'success'
      );
    } catch (error) {
      console.error('Unable to resend the confirmation email.', error);
      addToast('Unable to resend the verification email.', 'error');
    } finally {
      setIsResendingConfirm(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!supabase || !isSupabaseConfigured) {
      setOauthNotice(
        'Google OAuth is not configured in this environment. Use Email/Magic Link below.'
      );
      addToast('Google sign-in requires configured Supabase OAuth.', 'warning');
      return;
    }

    setIsSubmitting(true);
    setOauthNotice(null);
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
      const authKey = (
        import.meta.env.VITE_SUPABASE_ANON_KEY ||
        import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
        ''
      ).trim();

      if (supabaseUrl && authKey) {
        const settingsRes = await fetch(`${supabaseUrl}/auth/v1/settings`, {
          headers: { apikey: authKey },
        });
        if (settingsRes.ok) {
          const settings = (await settingsRes.json()) as {
            external?: Record<string, boolean>;
          };
          if (!settings.external?.google) {
            setOauthNotice(
              'Google OAuth provider is currently disabled in Supabase (Authentication → Providers → Google). Use Email/Password or Magic Link below.'
            );
            addToast(
              'Google OAuth is disabled in Supabase. Use Email or Magic Link below.',
              'warning'
            );
            return;
          }
        }
      }

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: getAuthRedirectUrl('/auth'),
          skipBrowserRedirect: true,
        },
      });
      if (error || !data?.url) {
        const msg = getGoogleOAuthError(
          error?.message || 'Google OAuth provider is not enabled in Supabase.'
        );
        setOauthNotice(`${msg} Use Email/Password or Magic Link below.`);
        addToast(msg, 'warning');
        return;
      }
      window.location.assign(data.url);
    } catch (error) {
      console.error('Google sign-in request failed.', error);
      const msg = getGoogleOAuthError(
        error instanceof Error ? error.message : 'Google sign-in is unavailable.'
      );
      setOauthNotice(`${msg} Use Email/Password or Magic Link below.`);
      addToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordReset = async () => {
    const normalizedEmail = signInIdentifier.trim().toLowerCase();
    if (!supabase || !isSupabaseConfigured) {
      addToast('Password reset requires configured Supabase Auth.', 'warning');
      return;
    }
    if (!navigator.onLine) {
      addToast('You are offline. Reconnect before requesting a reset link.', 'error');
      return;
    }
    if (!isValidEmail(normalizedEmail)) {
      addToast('Enter a valid email above to receive a reset link.', 'info');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        normalizedEmail,
        { redirectTo: getAuthRedirectUrl(RESET_PASSWORD_PATH) }
      );
      addToast(
        error ? error.message : 'Password reset link sent to your email.',
        error ? 'error' : 'info'
      );
    } catch (error) {
      console.error('Password reset request failed.', error);
      addToast(
        error instanceof Error ? error.message : 'Password reset is unavailable.',
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredCode = otpValues.join('');
    if (enteredCode !== '489210') {
      addToast('The demo verification code is incorrect. Try 4 8 9 2 1 0.', 'error');
      setOtpValues(['', '', '', '', '', '']);
      otpInputRefs.current[0]?.focus();
      return;
    }
    if (!allowDemoFallback || isSupabaseConfigured) {
      addToast(
        'Demo verification is unavailable. Use Supabase email verification.',
        'error'
      );
      return;
    }

    setIsOtpSubmitting(true);
    window.setTimeout(() => {
      setIsOtpSubmitting(false);
      loginUser({
        name: signUpName,
        roll: signUpRoll.toUpperCase(),
        department: signUpDept,
        email: normalizedSignUpEmail,
        phone: signUpPhone,
        hasExtraHelmet: hasVehicleAndHelmet,
        vehiclePlate: hasVehicleAndHelmet ? vehiclePlate.toUpperCase() : '',
      });

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });

      addToast(
        'Campus identity verified! Profile and Helmet Gear Vault configured.',
        'success'
      );
      setActiveTab('find-rides');
    }, 700);
  };

  const handleDemoStudentLogin = () => {
    setSignInIdentifier('aarav.sharma@amrapali.ac.in');
    setSignInPassword('demo#campus');
    setAuthRole('commuter');
    loginUser({
      name: 'Aarav Sharma',
      roll: '21041042',
      role: 'commuter',
      department: 'B.Tech CSE - Final Year',
      email: 'aarav.sharma@amrapali.ac.in',
      avatar: DEFAULT_AVATAR,
    });
    addToast('Demo Student Aarav Sharma signed in.', 'success');
    setActiveTab('find-rides');
  };

  const handleDemoDriverLogin = () => {
    setSignInIdentifier('rohan.mehra@amrapali.ac.in');
    setSignInPassword('demo#driver');
    setAuthRole('driver');
    loginUser({
      name: 'Rohan Mehra (Partner)',
      roll: '21041088',
      role: 'driver',
      department: 'B.Tech CSE - Verified Rider',
      email: 'rohan.mehra@amrapali.ac.in',
      vehicleModel: 'Honda Activa 6G',
      vehiclePlate: 'UK-04-BR-4421',
      upiId: 'rohan.mehra@okicici',
      spareHelmetsCount: 1,
      hasExtraHelmet: true,
      isVerified: true,
      avatar: DEFAULT_AVATAR,
    });
    addToast('Demo Driver Rohan Mehra signed in.', 'success');
    setActiveTab('find-rides');
  };

  const handleDemoGuardLogin = () => {
    setSignInIdentifier('security.gate1@amrapali.ac.in');
    setSignInPassword('warden#sec');
    setAuthRole('guard');
    loginUser({
      name: 'Officer GD-09',
      roll: 'GUARD-GATE1',
      role: 'guard',
      department: 'Gate 1 Security Warden',
      email: 'security.gate1@amrapali.ac.in',
      avatar: DEFAULT_AVATAR,
    });
    addToast('Demo Gate Security Guard GD-09 signed in.', 'success');
    setActiveTab('guard-portal');
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-[#FAF7F0] text-[#0F172A] transition-colors duration-150 dark:bg-[#090D16] dark:text-[#F8FAFC]">
      {/* Floating Top Bar */}
      <div className="z-20 mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 py-4 lg:px-8">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-xs backdrop-blur-md transition-all hover:border-emerald-500 dark:border-white/10 dark:bg-[#111827]/90 dark:text-slate-200"
        >
          <ArrowLeft className="h-4 w-4 text-emerald-500" />
          <span>Back to Home</span>
        </button>

        {/* Synced 3-Icon Theme Switcher */}
        <div
          role="group"
          aria-label="Theme switcher"
          className="inline-flex items-center gap-0.5 rounded-full border border-slate-200/80 bg-white/90 p-1 shadow-xs backdrop-blur-md dark:border-white/10 dark:bg-[#111827]/90"
        >
          <button
            type="button"
            onClick={() => setThemeMode('light')}
            title="Theme: Light"
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-all ${
              themeMode === 'light'
                ? 'bg-slate-900 text-amber-400 shadow-xs'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <Sun className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setThemeMode('dark')}
            title="Theme: Dark"
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-all ${
              themeMode === 'dark'
                ? 'bg-[#1E293B] text-indigo-400 shadow-xs'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <Moon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setThemeMode('system')}
            title={`Theme: System (Auto: ${systemDark ? 'Dark' : 'Light'})`}
            className={`relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-all ${
              themeMode === 'system'
                ? 'bg-slate-900 text-emerald-400 shadow-xs ring-1 ring-emerald-500/30 dark:bg-[#1E293B]'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <Monitor className="h-4 w-4" />
            <span
              className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#10B981]"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Main Full-Viewport Split-Screen Grid */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center gap-8 px-4 pb-24 lg:flex-row lg:gap-12 lg:px-8 lg:pb-12">
        {/* Left Editorial Showcase Panel */}
        <div className="scene-3d relative hidden min-h-[650px] w-full flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#0B1424] p-8 lg:flex lg:w-[48%] xl:p-10">
          <div className="relative z-10 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-white/5 shadow-xs">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 2C8.69 2 6 4.69 6 8C6 12.5 12 19 12 19C12 19 18 12.5 18 8C18 4.69 15.31 2 12 2Z"
                      stroke="#10B981"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="12" cy="8" r="2.2" fill="#10B981" />
                    <circle
                      cx="8"
                      cy="20"
                      r="1.8"
                      stroke="#FFFFFF"
                      strokeWidth="1.6"
                    />
                    <circle
                      cx="16"
                      cy="20"
                      r="1.8"
                      stroke="#FFFFFF"
                      strokeWidth="1.6"
                    />
                  </svg>
                </span>
                <div>
                  <span className="block font-display text-xl font-extrabold leading-none tracking-tight text-white">
                    Buggy<span className="text-[#10B981]">Ride</span>
                  </span>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                    Campus Mobility Network
                  </span>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 border-l border-emerald-400/40 pl-3 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400">
                Gate 1 · Haldwani
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-[2rem] font-semibold leading-[1.15] tracking-[-0.02em] text-white xl:text-[2.5rem]">
                Two wheels. One campus.{' '}
                <span className="text-emerald-400">No empty seats.</span>
              </h1>
              <p className="max-w-md text-xs leading-relaxed text-slate-300 xl:text-sm">
                Sign in with your personal or university email to access campus
                rides, spare-helmet pooling, and gate passes.
              </p>
            </div>

            <div className="scene-3d relative flex h-[210px] items-center justify-center">
              <div className="scene-3d__stack relative h-[170px] w-[248px]">
                <div className="scene-3d__layer scene-3d__layer--back absolute inset-0 rounded-xl border border-white/10 bg-white/[0.05]" />
                <div className="scene-3d__layer scene-3d__layer--mid absolute inset-0 rounded-xl border border-white/15 bg-white/[0.07]" />
                <div className="scene-3d__layer scene-3d__layer--front absolute inset-0 overflow-hidden rounded-xl border border-emerald-400/30 bg-[#0C1A2A] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-emerald-300">
                      Quick-exit pass
                    </span>
                    <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                      GP-2419
                    </span>
                  </div>
                  <p className="mt-3 font-mono text-[2.5rem] font-bold leading-none tabular-nums text-white">
                    15:00
                  </p>
                  <p className="mt-1 text-[10px] text-slate-400">
                    Forgot helmet · Outer two-wheeler lot
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-[10px] text-slate-400">
                    <span>Aarav Sharma · 21041042</span>
                    <span className="font-bold text-emerald-300">Gate 1</span>
                  </div>
                </div>
                <div className="scene-3d__float absolute -right-5 -top-5 flex h-12 w-12 items-center justify-center rounded-xl border border-amber-300/40 bg-[#1B1408] text-amber-300 shadow-lg">
                  <Bike className="h-6 w-6" />
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-5">
              <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                What you get
              </div>
              <ul className="space-y-3 text-[11px] leading-relaxed text-slate-300">
                <li className="flex gap-2.5">
                  <Bike className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    <strong className="font-bold text-white">Spare helmet, always.</strong>{' '}
                    Bike and buggy pooling with ISI spare helmets and ₹30–₹60 UPI
                    splits.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>
                    <strong className="font-bold text-white">15-minute gate pass.</strong>{' '}
                    Left your helmet on the bike? Get a ticking QR pass for Gate 1.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                  <span>
                    <strong className="font-bold text-white">Guard and buddy sync.</strong>{' '}
                    Security sees every exit, and your ride buddies see your route.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Amrapali University · Kaladhungi Road
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em]">Gate 1</span>
          </div>
        </div>

        {/* Right Authentication Panel */}
        <div className="flex w-full items-center justify-center lg:w-[52%]">
          <div className="w-full max-w-[460px] space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_-38px_rgba(15,23,42,0.55)] dark:border-white/10 dark:bg-[#111827] sm:p-8">
            <div className="space-y-3">
              {authMode !== 'otp' && (
                <div className="flex rounded-2xl border border-slate-200/80 bg-[#FAF7F0] p-1 dark:border-white/10 dark:bg-[#090D16]">
                  <button
                    type="button"
                    onClick={() => setAuthMode('signin')}
                    className={`flex-1 cursor-pointer rounded-xl py-2.5 text-xs font-bold transition-all ${
                      authMode === 'signin'
                        ? 'bg-white text-[#0F172A] shadow-sm dark:bg-[#1E293B] dark:text-[#F8FAFC]'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMode('signup')}
                    className={`flex-1 cursor-pointer rounded-xl py-2.5 text-xs font-bold transition-all ${
                      authMode === 'signup'
                        ? 'bg-white text-[#0F172A] shadow-sm dark:bg-[#1E293B] dark:text-[#F8FAFC]'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    Create Account
                  </button>
                </div>
              )}

              {authMode !== 'otp' && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    I am a:
                  </span>
                  <div className="inline-flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 text-[11px] dark:bg-[#090D16]">
                    <button
                      type="button"
                      onClick={() => setAuthRole('commuter')}
                      className={`shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-1 font-semibold transition-all ${
                        authRole === 'commuter'
                          ? 'bg-white text-emerald-600 shadow-xs dark:bg-[#1E293B] dark:text-emerald-400'
                          : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      Commuter / Student
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthRole('driver')}
                      className={`shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-1 font-semibold transition-all ${
                        authRole === 'driver'
                          ? 'bg-white text-indigo-600 shadow-xs dark:bg-[#1E293B] dark:text-indigo-400'
                          : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      Driver / Partner
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthRole('guard')}
                      className={`shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-1 font-semibold transition-all ${
                        authRole === 'guard'
                          ? 'bg-white text-amber-600 shadow-xs dark:bg-[#1E293B] dark:text-amber-400'
                          : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      Gate Security
                    </button>
                  </div>
                </div>
              )}
            </div>

            {authMode === 'signin' && (
              <form onSubmit={handleSignInSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="mb-1.5 block font-bold text-slate-700 dark:text-slate-300">
                    Email Address
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={signInIdentifier}
                      onChange={(e) => setSignInIdentifier(e.target.value)}
                      placeholder="you@gmail.com or name@amrapali.ac.in"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-white/10 dark:bg-[#090D16] dark:text-white"
                    />
                  </div>
                </div>

                {!useMagicLink && (
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="font-bold text-slate-700 dark:text-slate-300">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={handlePasswordReset}
                        disabled={isSubmitting}
                        className="cursor-pointer text-[11px] font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                      <input
                        type={showSignInPassword ? 'text' : 'password'}
                        required={!useMagicLink && isSupabaseConfigured}
                        value={signInPassword}
                        onChange={(e) => setSignInPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-10 font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-white/10 dark:bg-[#090D16] dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignInPassword(!showSignInPassword)}
                        className="absolute right-3.5 top-3.5 cursor-pointer text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      >
                        {showSignInPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {isSupabaseConfigured && (
                  <div className="flex items-center justify-between text-[11px]">
                    <button
                      type="button"
                      onClick={() => setUseMagicLink((prev) => !prev)}
                      className="cursor-pointer font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                    >
                      {useMagicLink
                        ? '← Use password instead'
                        : 'Sign in with Email Magic Link'}
                    </button>
                  </div>
                )}

                <PlayfulButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={isSubmitting}
                  className="text-sm"
                >
                  {isSubmitting
                    ? 'Signing in…'
                    : useMagicLink
                      ? 'Send email magic link'
                      : 'Sign in to BuggyRide'}
                </PlayfulButton>

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isSubmitting}
                  className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-wait disabled:opacity-70 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                {pendingConfirmEmail && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                    <span>
                      Waiting for <strong>{pendingConfirmEmail}</strong> to be verified.
                    </span>
                    <button
                      type="button"
                      onClick={handleResendConfirmation}
                      disabled={isResendingConfirm}
                      className="cursor-pointer font-bold text-emerald-700 underline-offset-2 hover:underline disabled:cursor-wait disabled:opacity-60 dark:text-emerald-400"
                    >
                      {isResendingConfirm ? 'Sending…' : 'Resend link'}
                    </button>
                  </div>
                )}

                {oauthNotice && (
                  <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-[11px] leading-relaxed text-amber-800 dark:text-amber-200">
                    <p className="font-bold">Google OAuth Setup Required</p>
                    <p className="mt-1 opacity-90">{oauthNotice}</p>
                  </div>
                )}

                {allowDemoFallback && (
                  <div className="space-y-2 border-t border-slate-200/70 pt-3 dark:border-white/10">
                    <span className="block text-center font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Instant Demo Access (Testing Mode)
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      <PlayfulButton
                        type="button"
                        variant="ghost"
                        size="sm"
                        fullWidth
                        onClick={handleDemoStudentLogin}
                        className="rounded-lg border-emerald-300 bg-emerald-50 text-[11px] font-bold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                      >
                        Student
                      </PlayfulButton>
                      <PlayfulButton
                        type="button"
                        variant="ghost"
                        size="sm"
                        fullWidth
                        onClick={handleDemoDriverLogin}
                        className="rounded-lg border-sky-300 bg-sky-50 text-[11px] font-bold text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300"
                      >
                        Driver
                      </PlayfulButton>
                      <PlayfulButton
                        type="button"
                        variant="ghost"
                        size="sm"
                        fullWidth
                        onClick={handleDemoGuardLogin}
                        className="rounded-lg border-amber-300 bg-amber-50 text-[11px] font-bold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
                      >
                        Guard
                      </PlayfulButton>
                    </div>
                  </div>
                )}
              </form>
            )}

            {authMode === 'signup' && (
              <form onSubmit={handleSignUpSubmit} className="space-y-3.5 text-xs">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={signUpName}
                      onChange={(e) => setSignUpName(e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-white/10 dark:bg-[#090D16] dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                      ID / Roll No. <span className="font-normal text-slate-400">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={signUpRoll}
                      onChange={(e) => setSignUpRoll(e.target.value)}
                      placeholder="e.g. 21151042"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono font-bold uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-white/10 dark:bg-[#090D16] dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Email Address (Personal or College)
                    </label>
                    {isCampusEmail && (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Campus Domain
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={signUpEmail}
                      onChange={(e) => setSignUpEmail(e.target.value)}
                      placeholder="you@gmail.com"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-white/10 dark:bg-[#090D16] dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                      Department &amp; Year
                    </label>
                    <select
                      value={signUpDept}
                      onChange={(e) => setSignUpDept(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500 dark:border-white/10 dark:bg-[#090D16] dark:text-white"
                    >
                      <option value="B.Tech CSE • Final Year">
                        B.Tech CSE • Final Year
                      </option>
                      <option value="B.Tech ECE • 3rd Year">
                        B.Tech ECE • 3rd Year
                      </option>
                      <option value="B.Tech ME • 2nd Year">
                        B.Tech ME • 2nd Year
                      </option>
                      <option value="MBA • 1st Year">MBA • 1st Year</option>
                      <option value="BioTech • Final Year">
                        BioTech • Final Year
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                      Mobile Number <span className="font-normal text-slate-400">(optional)</span>
                    </label>
                    <input
                      type="tel"
                      value={signUpPhone}
                      onChange={(e) => setSignUpPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-slate-900 dark:border-white/10 dark:bg-[#090D16] dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                    Create Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type={showSignUpPassword ? 'text' : 'password'}
                      required
                      value={signUpPassword}
                      onChange={(e) => setSignUpPassword(e.target.value)}
                      placeholder="Minimum 8 characters..."
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-10 font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500 dark:border-white/10 dark:bg-[#090D16] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                      className="absolute right-3 top-3 cursor-pointer text-slate-400 hover:text-slate-600"
                    >
                      {showSignUpPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <div className="mt-1.5 flex gap-1.5">
                    {[1, 2, 3, 4].map((seg) => (
                      <div
                        key={seg}
                        className={`h-1 flex-1 rounded-full transition-all ${
                          passwordStrength >= seg
                            ? passwordStrength === 4
                              ? 'bg-emerald-500'
                              : passwordStrength >= 2
                                ? 'bg-amber-500'
                                : 'bg-red-500'
                            : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
                  <label className="flex cursor-pointer select-none items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={hasVehicleAndHelmet}
                      onChange={(e) => setHasVehicleAndHelmet(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <div className="space-y-0.5">
                      <span className="block font-bold text-slate-900 dark:text-slate-100">
                        I own a Bike/Car and carry a spare helmet
                      </span>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                        Enables your account to offer rides with the &ldquo;Spare
                        Helmet Included&rdquo; badge.
                      </span>
                    </div>
                  </label>

                  {hasVehicleAndHelmet && (
                    <div className="animate-in fade-in pt-1">
                      <label className="mb-1 block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                        Vehicle Plate Number (e.g. UK-04-DX-4412)
                      </label>
                      <input
                        type="text"
                        required
                        value={vehiclePlate}
                        onChange={(e) => setVehiclePlate(e.target.value)}
                        placeholder="UK-04-XX-0000"
                        className="h-9 w-full rounded-xl border border-emerald-400/50 bg-white px-3 font-mono font-bold uppercase text-slate-900 dark:border-emerald-500/40 dark:bg-[#090D16] dark:text-white"
                      />
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-shimmer active:scale-98 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 text-xs font-extrabold text-slate-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 disabled:cursor-wait disabled:opacity-70 sm:text-sm"
                >
                  <span>
                    {isSubmitting ? 'Creating account…' : 'Create Account'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isSubmitting}
                  className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-wait disabled:opacity-70 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>
              </form>
            )}

            {authMode === 'otp' && (
              <form
                onSubmit={handleVerifyOtp}
                className="space-y-5 text-center text-xs"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-500 shadow-inner">
                  <KeyRound className="h-6 w-6" />
                </div>

                <div className="space-y-1">
                  <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                    Verify Identity
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enter the 6-digit verification code sent to <br />
                    <strong className="text-slate-900 dark:text-white">
                      {normalizedSignUpEmail}
                    </strong>
                  </p>
                </div>

                <div
                  className="flex justify-center gap-2 py-2 sm:gap-3"
                  onPaste={handleOtpPaste}
                >
                  {otpValues.map((val, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpInputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={val}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className="h-12 w-11 rounded-xl border-2 border-slate-200 bg-slate-50 text-center font-mono text-xl font-extrabold text-[#0F172A] transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-[#090D16] dark:text-[#F8FAFC] sm:h-14 sm:w-12 sm:text-2xl"
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500">
                  <button
                    type="button"
                    onClick={() => setAuthMode('signup')}
                    className="cursor-pointer hover:text-emerald-600"
                  >
                    ← Edit Details
                  </button>

                  <div>
                    {otpTimerSec > 0 ? (
                      <span>
                        Resend code in{' '}
                        <strong className="font-mono text-emerald-600">
                          {otpTimerSec}s
                        </strong>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setOtpTimerSec(45);
                          addToast('New OTP dispatched to email.', 'info');
                        }}
                        className="flex cursor-pointer items-center gap-1 font-bold text-emerald-600 hover:underline"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Resend OTP
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isOtpSubmitting}
                  className="btn-shimmer active:scale-98 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 text-xs font-extrabold text-slate-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 sm:text-sm"
                >
                  {isOtpSubmitting
                    ? 'Verifying Identity...'
                    : 'Confirm & Complete Registration ✓'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};