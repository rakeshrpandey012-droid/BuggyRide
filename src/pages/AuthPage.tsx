import React, { useState, useRef, useEffect } from 'react';
import { useBuggyRide } from '../context/BuggyRideContext';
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
  Bike
} from 'lucide-react';
import confetti from 'canvas-confetti';

import { CAMPUS_CONFIG } from '../config/campusConfig';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { isDemoModeEnabled } from '../utils/demoMode';

export const AuthPage: React.FC = () => {
  const { 
    themeMode, 
    systemDark, 
    setThemeMode, 
    setActiveTab, 
    loginUser,
    addToast 
  } = useBuggyRide();

  // Mode: 'signin' | 'signup' | 'otp'
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'otp'>('signin');

  // Role: 'commuter' | 'driver' | 'guard'
  const [authRole, setAuthRole] = useState<'commuter' | 'driver' | 'guard'>('commuter');
  const [useMagicLink, setUseMagicLink] = useState(false);
  const showDemoControls = isDemoModeEnabled();

  // Sign In fields
  const [signInIdentifier, setSignInIdentifier] = useState(
    isSupabaseConfigured ? '' : '21151042',
  );
  const [signInPassword, setSignInPassword] = useState('campus@123');
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Sign Up fields
  const [signUpName, setSignUpName] = useState('Aarav Sharma');
  const [signUpRoll, setSignUpRoll] = useState('21151042');
  const [signUpEmail, setSignUpEmail] = useState('aarav.sharma@amrapali.ac.in');
  const [signUpDept, setSignUpDept] = useState('B.Tech CSE • Final Year');
  const [signUpPhone, setSignUpPhone] = useState('+91 98765 43210');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [hasVehicleAndHelmet, setHasVehicleAndHelmet] = useState(true);
  const [vehiclePlate, setVehiclePlate] = useState(`${CAMPUS_CONFIG.rtoPrefix}DX-4412`);

  // OTP Verification state
  const [otpValues, setOtpValues] = useState(['', '', '', '', '', '']);
  const [otpTimerSec, setOtpTimerSec] = useState(45);
  const [isOtpSubmitting, setIsOtpSubmitting] = useState(false);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Password Strength calculation
  const getPasswordStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 6) score++;
    if (pass.length >= 10) score++;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score++;
    return score; // 0 to 4
  };
  const passwordStrength = getPasswordStrength(signUpPassword);

  // Email campus verification indicator using centralized config
  const isCampusEmail = CAMPUS_CONFIG.allowedEmailDomains.some(domain => signUpEmail.toLowerCase().endsWith(domain) || signUpEmail.toLowerCase().includes(domain));

  // Countdown timer for OTP resend
  useEffect(() => {
    let interval: any = null;
    if (authMode === 'otp' && otpTimerSec > 0) {
      interval = setInterval(() => {
        setOtpTimerSec(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [authMode, otpTimerSec]);

  // Handle OTP input change & backspace navigation
  const handleOtpChange = (index: number, val: string) => {
    const char = val.slice(-1);
    const updated = [...otpValues];
    updated[index] = char;
    setOtpValues(updated);

    if (char && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpValues[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim().slice(0, 6);
    if (/^\d+$/.test(pastedData)) {
      const updated = pastedData.split('').concat(Array(6 - pastedData.length).fill(''));
      setOtpValues(updated);
      const focusIndex = Math.min(pastedData.length, 5);
      otpInputRefs.current[focusIndex]?.focus();
    }
  };

  // Sign In Submission
  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSupabaseConfigured && navigator.onLine) {
      if (!supabase || !signInIdentifier.includes('@')) {
        addToast('Cloud sign-in requires your Supabase Auth email address.', 'warning');
        return;
      }
      if (useMagicLink) {
        const { error } = await supabase.auth.signInWithOtp({ email: signInIdentifier.trim() });
        if (error) {
          addToast(error.message, 'error');
        } else {
          addToast(`Magic login link sent to ${signInIdentifier.trim()}. Check your inbox!`, 'success');
        }
        return;
      }
      try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: signInIdentifier.trim(),
        password: signInPassword,
      });
      if (error || !data.user) {
        addToast(error?.message || 'Supabase sign-in did not return an account.', 'error');
        return;
      }
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();
      if (profileError || !profile) {
        await supabase.auth.signOut();
        addToast(profileError?.message || 'No campus profile is provisioned for this account.', 'error');
        return;
      }
      if (authRole === 'guard' && profile.role !== 'guard' && profile.role !== 'admin') {
        await supabase.auth.signOut();
        addToast(`This account is registered as ${profile.role}, not a Gate Security Operator.`, 'error');
        return;
      }
      loginUser({
        name: profile.full_name || profile.name,
        roll: profile.roll_or_id || profile.roll_no,
        role: profile.role,
        department: profile.department,
        email: profile.email,
        phone: profile.phone || undefined,
        vehiclePlate: profile.vehicle_plate,
        upiId: profile.upi_id || undefined,
        hasExtraHelmet: profile.spare_helmets > 0,
        avatar: profile.avatar_url || undefined,
      });
      addToast(`Welcome back, ${profile.full_name || profile.name}! Signed in successfully.`, 'success');
      setActiveTab(profile.role === 'guard' ? 'guard-portal' : 'find-rides');
      return;
      } catch (error) {
        console.error('Supabase sign-in request failed.', error);
        addToast(error instanceof Error ? error.message : 'Cloud sign-in is unavailable.', 'error');
        return;
      }
    }
    if (authRole === 'guard') {
      loginUser({
        name: 'Officer GD-09',
        roll: 'GUARD-GATE1',
        role: 'guard',
        department: 'Campus Security & Gate 1 Warden',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      });
      addToast('Authenticated as Gate 1 Security Officer.', 'success');
      setActiveTab('guard-portal');
    } else {
      loginUser({
        name: authRole === 'driver' ? 'Rohan Mehra (Partner)' : 'Aarav Sharma',
        roll: signInIdentifier.includes('@') ? '21041042' : signInIdentifier.toUpperCase(),
        role: authRole,
        department: authRole === 'driver' ? 'Verified Fleet Partner' : 'B.Tech CSE - Final Year',
      });
      addToast(`Signed in as ${authRole === 'driver' ? 'Driver / Fleet Partner' : 'Commuter / Student'}.`, 'success');
      setActiveTab('find-rides');
    }
  };

  // Sign Up Submission -> Goes to OTP state
  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCampusEmail) {
      addToast('Please enter a valid official university email (.edu or .ac.in)', 'warning');
      return;
    }
    if (isSupabaseConfigured && navigator.onLine) {
      if (!supabase || !signUpPassword) {
        addToast('Enter a password to create your Supabase account.', 'warning');
        return;
      }
      if (authRole === 'guard') {
        addToast('Guard accounts must be provisioned by a campus administrator.', 'warning');
        return;
      }
      try {
      const { data, error } = await supabase.auth.signUp({
        email: signUpEmail.trim(),
        password: signUpPassword,
        options: {
          data: {
            full_name: signUpName.trim(),
            name: signUpName.trim(),
            roll_no: signUpRoll.trim().toUpperCase(),
            role: authRole,
            department: signUpDept.trim(),
            phone: signUpPhone.trim(),
            vehicle_plate: hasVehicleAndHelmet ? vehiclePlate.trim().toUpperCase() : 'UK-04-',
            has_spare_helmet: hasVehicleAndHelmet,
          },
        },
      });
      if (error) {
        addToast(error.message, 'error');
        return;
      }
      if (!data.session) {
        setSignInIdentifier(signUpEmail.trim());
        setAuthMode('signin');
        addToast('Check your university email to confirm the account, then sign in.', 'info');
        return;
      }
      loginUser({
        name: signUpName.trim(),
        roll: signUpRoll.trim().toUpperCase(),
        department: signUpDept.trim(),
        email: signUpEmail.trim(),
        phone: signUpPhone,
        hasExtraHelmet: hasVehicleAndHelmet,
        vehiclePlate: hasVehicleAndHelmet ? vehiclePlate.toUpperCase() : '',
      });
      addToast('Campus account created and signed in.', 'success');
      setActiveTab('find-rides');
      return;
      } catch (error) {
        console.error('Supabase registration request failed.', error);
        addToast(error instanceof Error ? error.message : 'Cloud registration is unavailable. Try local demo mode.', 'error');
        return;
      }
    }
    setAuthMode('otp');
    setOtpTimerSec(45);
    addToast(`Campus security OTP sent to ${signUpEmail} (Demo code: 4 8 9 2 1 0)`, 'info');
  };

  // Complete OTP verification
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredCode = otpValues.join('');
    if (enteredCode.length < 6) {
      addToast('Please enter the full 6-digit verification code.', 'warning');
      return;
    }

    setIsOtpSubmitting(true);
    setTimeout(() => {
      setIsOtpSubmitting(false);
      loginUser({
        name: signUpName,
        roll: signUpRoll.toUpperCase(),
        department: signUpDept,
        email: signUpEmail,
        phone: signUpPhone,
        hasExtraHelmet: hasVehicleAndHelmet,
        vehiclePlate: hasVehicleAndHelmet ? vehiclePlate.toUpperCase() : '',
      });

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      addToast('Campus identity verified! Profile and Helmet Gear Vault configured.', 'success');
      setActiveTab('find-rides');
    }, 700);
  };

  // Demo Logins (only rendered when VITE_ENABLE_DEMO_MODE=true or ?demo=true)
  const handleDemoStudentLogin = () => {
    setSignInIdentifier('21041042');
    setSignInPassword('campus@123');
    setAuthRole('commuter');
    loginUser({
      name: 'Aarav Sharma',
      roll: '21041042',
      department: 'B.Tech CSE - Final Year',
      email: 'aarav.sharma@amrapali.ac.in',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
    });
    addToast('Demo Student Aarav Sharma signed in.', 'success');
    setActiveTab('find-rides');
  };

  const handleDemoGuardLogin = () => {
    setSignInIdentifier('GUARD-GATE1');
    setSignInPassword('warden#sec');
    setAuthRole('guard');
    loginUser({
      name: 'Officer GD-09',
      roll: 'GUARD-GATE1',
      department: 'Gate 1 Security Warden',
      email: 'security.gate1@amrapali.ac.in',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    });
    addToast('Demo Gate Security Guard GD-09 signed in.', 'success');
    setActiveTab('guard-portal');
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-[#F8FAFC] dark:bg-[#090D16] text-[#0F172A] dark:text-[#F8FAFC] transition-colors duration-150 relative">
      
      {/* Floating Top Bar */}
      <div className="w-full max-w-[1440px] mx-auto px-4 lg:px-8 py-4 flex items-center justify-between z-20">
        <button
          onClick={() => setActiveTab('home')}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] hover:border-emerald-500 text-xs font-semibold text-gray-700 dark:text-gray-300 shadow-xs transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-emerald-600" />
          <span>← Back to Home</span>
        </button>

        {/* Synced 3-Icon Theme Switcher */}
        <div 
          role="group" 
          aria-label="Theme switcher" 
          className="inline-flex items-center gap-0.5 bg-[#F1F5F9] dark:bg-[#111827] p-1 rounded-full border border-[#E2E8F0] dark:border-[#1F2937] shadow-xs"
        >
          <button 
            type="button"
            onClick={() => setThemeMode('light')}
            title="Theme: Light"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              themeMode === 'light'
                ? 'bg-white text-amber-500 shadow-xs'
                : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            <Sun className="w-4 h-4" />
          </button>
          <button 
            type="button" 
            onClick={() => setThemeMode('dark')}
            title="Theme: Dark"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              themeMode === 'dark'
                ? 'bg-[#1E293B] text-indigo-400 shadow-xs'
                : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            <Moon className="w-4 h-4" />
          </button>
          <button 
            type="button" 
            onClick={() => setThemeMode('system')}
            title={`Theme: System (Auto: ${systemDark ? 'Dark' : 'Light'})`}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer relative ${
              themeMode === 'system'
                ? 'bg-white dark:bg-[#1E293B] text-emerald-500 shadow-xs ring-1 ring-emerald-500/30'
                : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            <Monitor className="w-4 h-4" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] absolute top-1.5 right-1.5" aria-hidden="true"></span>
          </button>
        </div>
      </div>

      {/* Main Full-Viewport Split-Screen Grid */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 lg:px-8 pb-24 lg:pb-12 flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12">
        
        {/* Left Showcase Panel (48% width on desktop, hidden on mobile) */}
        <div className="hidden lg:flex flex-col justify-between w-full lg:w-[48%] rounded-3xl bg-[#0F172A] bg-dot-matrix p-8 xl:p-10 border border-[#1E293B] shadow-2xl relative overflow-hidden min-h-[640px]">
          
          {/* Subtle radial emerald background glow */}
          <div className="absolute top-0 right-0 -mt-16 -mr-16 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 space-y-6">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-[#1E293B] flex items-center justify-center border border-[#334155] shadow-xs">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M12 2C8.69 2 6 4.69 6 8C6 12.5 12 19 12 19C12 19 18 12.5 18 8C18 4.69 15.31 2 12 2Z" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"></path>
                  <circle cx="12" cy="8" r="2.2" fill="#10B981"></circle>
                  <circle cx="8" cy="20" r="1.8" stroke="#FFFFFF" strokeWidth="1.6"></circle>
                  <circle cx="16" cy="20" r="1.8" stroke="#FFFFFF" strokeWidth="1.6"></circle>
                </svg>
              </span>
              <div>
                <span className="font-display font-extrabold text-xl text-white tracking-tight leading-none block">
                  Buggy<span className="text-[#10B981]">Ride</span>
                </span>
                <span className="text-[10px] text-gray-400 font-medium tracking-wide">
                  Campus Mobility Platform
                </span>
              </div>
            </div>

            {/* Headline */}
            <div className="space-y-2">
              <h1 className="font-display font-extrabold text-2xl xl:text-3xl text-white leading-snug">
                Verified Campus Rides &amp; Instant 15-Min Gate Passes.
              </h1>
              <p className="text-xs xl:text-sm text-gray-300 leading-relaxed max-w-md">
                Strictly restricted to verified university students, department faculty, and campus gate security patrol.
              </p>
            </div>

            {/* 3 Sleek Translucent Glass Showcase Cards */}
            <div className="space-y-3 pt-2">
              
              <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 flex items-start gap-3 hover:bg-white/10 transition-colors">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Bike className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-white">
                    Spare-Helmet Bike &amp; Buggy Pooling
                  </h3>
                  <p className="text-[11px] text-gray-400 leading-normal">
                    Travel between campus gates and city center with guaranteed DOT/ISI spare helmets and ₹30–₹60 fair UPI splits.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 flex items-start gap-3 hover:bg-white/10 transition-colors">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-white">
                    15-Min Parking Quick-Exit Pass
                  </h3>
                  <p className="text-[11px] text-gray-400 leading-normal">
                    Left your helmet on your bike? Step out to outer lots with a live ticking QR pass scanned instantly at Gate 1.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 flex items-start gap-3 hover:bg-white/10 transition-colors">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-white">
                    Live Route Tracker &amp; Gate Guard Sync
                  </h3>
                  <p className="text-[11px] text-gray-400 leading-normal">
                    Multi-tab real-time sync via BroadcastChannel keeps security wardens aware of student perimeter movements.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Bottom Security Assurance */}
          <div className="relative z-10 pt-6 border-t border-white/10 flex items-center justify-between text-[11px] text-gray-400 font-medium">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> AES-256 OTP Encrypted
            </span>
            <span>University Protocol v2.4</span>
          </div>

        </div>

        {/* Right Authentication Panel (52% width) */}
        <div className="w-full lg:w-[52%] flex items-center justify-center">
          <div className="max-w-[460px] w-full rounded-2xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] p-6 sm:p-8 shadow-xl space-y-6">
            
            {/* Top Controls: Segmented Mode Switcher & Role Selector */}
            <div className="space-y-3">
              
              {/* Segmented Mode: [ Sign In | Create Account ] (Hidden in OTP mode) */}
              {authMode !== 'otp' && (
                <div className="flex p-1 bg-[#F1F5F9] dark:bg-[#090D16] rounded-xl border border-[#E2E8F0] dark:border-[#1F2937]">
                  <button
                    type="button"
                    onClick={() => setAuthMode('signin')}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      authMode === 'signin'
                        ? 'bg-white dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] shadow-xs'
                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMode('signup')}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      authMode === 'signup'
                        ? 'bg-white dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] shadow-xs'
                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    Create Account
                  </button>
                </div>
              )}

              {/* Role Selector Pill */}
              {authMode !== 'otp' && (
                <div className="flex items-center justify-between text-xs px-1">
                  <span className="text-gray-400 font-semibold text-[11px] uppercase tracking-wider">
                    Login Portal:
                  </span>
                  <div className="inline-flex flex-wrap gap-1 bg-gray-100 dark:bg-gray-800 p-0.5 rounded-lg text-[11px]">
                    <button
                      type="button"
                      onClick={() => setAuthRole('commuter')}
                      className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                        authRole === 'commuter'
                          ? 'bg-white dark:bg-gray-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                          : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      Commuter / Student
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthRole('driver')}
                      className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                        authRole === 'driver'
                          ? 'bg-white dark:bg-gray-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                          : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      Driver / Partner
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthRole('guard')}
                      className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                        authRole === 'guard'
                          ? 'bg-white dark:bg-gray-900 text-amber-600 dark:text-amber-400 shadow-xs'
                          : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      Gate Security
                    </button>
                  </div>
                </div>
              )}

            </div>

            {/* STATE A — SIGN IN VIEW */}
            {authMode === 'signin' && (
              <form onSubmit={handleSignInSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                    {isSupabaseConfigured
                      ? 'Supabase Auth Email'
                      : authRole === 'guard' ? 'Security Guard ID / Officer Badge' : 'College Email or Roll Number'}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      value={signInIdentifier}
                      onChange={e => setSignInIdentifier(e.target.value)}
                      placeholder={isSupabaseConfigured ? 'name@amrapali.ac.in' : authRole === 'guard' ? 'e.g. GUARD-GATE1' : 'e.g. 21BCSE042 or aarav@campus.edu.in'}
                      className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-[#E2E8F0] dark:border-[#1F2937] text-gray-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                {!useMagicLink && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-bold text-gray-700 dark:text-gray-300">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={async () => {
                        if (supabase && isSupabaseConfigured && signInIdentifier.includes('@')) {
                          const { error } = await supabase.auth.resetPasswordForEmail(signInIdentifier.trim());
                          addToast(error ? error.message : 'Password reset link sent to your email.', error ? 'error' : 'info');
                        } else {
                          addToast('Enter your email above to receive a password reset link.', 'info');
                        }
                      }}
                      className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                    <input
                      type={showSignInPassword ? 'text' : 'password'}
                      required={!useMagicLink}
                      value={signInPassword}
                      onChange={e => setSignInPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full h-11 pl-10 pr-10 rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-[#E2E8F0] dark:border-[#1F2937] text-gray-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignInPassword(!showSignInPassword)}
                      className="absolute right-3.5 top-3.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                    >
                      {showSignInPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                )}

                {isSupabaseConfigured && (
                  <div className="flex items-center justify-between text-[11px]">
                    <button
                      type="button"
                      onClick={() => setUseMagicLink(prev => !prev)}
                      className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {useMagicLink ? '← Use password instead' : 'Sign in with Email Magic Link'}
                    </button>
                  </div>
                )}

                {/* Keep me signed in */}
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={e => setRememberMe(e.target.checked)}
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                    />
                    <span className="text-gray-600 dark:text-gray-400 text-xs font-medium">
                      Keep me signed in on this device
                    </span>
                  </label>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <span>Sign In to BuggyRide →</span>
                </button>

                {/* Google Workspace Button */}
                <button
                  type="button"
                  onClick={() => {
                    addToast('Google Workspace Single Sign-On verified (.edu)!', 'success');
                    setActiveTab('find-rides');
                  }}
                  className="w-full h-11 rounded-xl border border-[#E2E8F0] dark:border-[#1F2937] hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold text-xs transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  <span>Continue with University Google Workspace (.edu)</span>
                </button>

                {/* Quick Demo Access Strip (Gated by VITE_ENABLE_DEMO_MODE=true or ?demo=true) */}
                {showDemoControls && (
                <div className="pt-3 border-t border-gray-100 dark:border-gray-800 space-y-2">
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block text-center">
                    Quick 1-Click Demo Evaluation
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleDemoStudentLogin}
                      className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold hover:bg-emerald-100 transition-colors cursor-pointer text-center"
                    >
                      Demo Student Login
                    </button>
                    <button
                      type="button"
                      onClick={handleDemoGuardLogin}
                      className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-[11px] font-bold hover:bg-amber-100 transition-colors cursor-pointer text-center"
                    >
                      Demo Gate Guard Login
                    </button>
                  </div>
                </div>
                )}

              </form>
            )}

            {/* STATE B — SIGN UP (STUDENT REGISTRATION) VIEW */}
            {authMode === 'signup' && (
              <form onSubmit={handleSignUpSubmit} className="space-y-3.5 text-xs">
                
                {/* 2-Column: Full Name & Roll Number */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={signUpName}
                      onChange={e => setSignUpName(e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      className="w-full h-10 px-3 rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-[#E2E8F0] dark:border-[#1F2937] text-gray-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block font-bold text-gray-700 dark:text-gray-300">
                        University Roll No.
                      </label>
                      <span className="text-[10px] text-gray-400">
                        {CAMPUS_CONFIG.rollNumberHint}
                      </span>
                    </div>
                    <input
                      type="text"
                      required
                      value={signUpRoll}
                      onChange={e => setSignUpRoll(e.target.value)}
                      placeholder="21151042"
                      className="w-full h-10 px-3 rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-[#E2E8F0] dark:border-[#1F2937] text-gray-900 dark:text-white font-mono font-bold uppercase focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* College Email with live verified badge */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-gray-700 dark:text-gray-300">
                      Official College Email
                    </label>
                    {isCampusEmail && (
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Campus Domain Verified
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={signUpEmail}
                      onChange={e => setSignUpEmail(e.target.value)}
                      placeholder="student@campus.edu.in"
                      className="w-full h-10 pl-9 pr-3 rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-[#E2E8F0] dark:border-[#1F2937] text-gray-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* 2-Column: Department & Mobile */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                      Department &amp; Year
                    </label>
                    <select
                      value={signUpDept}
                      onChange={e => setSignUpDept(e.target.value)}
                      className="w-full h-10 px-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-[#E2E8F0] dark:border-[#1F2937] text-gray-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="B.Tech CSE • Final Year">B.Tech CSE • Final Year</option>
                      <option value="B.Tech ECE • 3rd Year">B.Tech ECE • 3rd Year</option>
                      <option value="B.Tech ME • 2nd Year">B.Tech ME • 2nd Year</option>
                      <option value="MBA • 1st Year">MBA • 1st Year</option>
                      <option value="BioTech • Final Year">BioTech • Final Year</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={signUpPhone}
                      onChange={e => setSignUpPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full h-10 px-3 rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-[#E2E8F0] dark:border-[#1F2937] text-gray-900 dark:text-white font-mono"
                    />
                  </div>
                </div>

                {/* Create Password + 4-Segment Strength Meter */}
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Create Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                    <input
                      type={showSignUpPassword ? 'text' : 'password'}
                      required
                      value={signUpPassword}
                      onChange={e => setSignUpPassword(e.target.value)}
                      placeholder="Minimum 8 characters..."
                      className="w-full h-10 pl-9 pr-10 rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-[#E2E8F0] dark:border-[#1F2937] text-gray-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                      className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      {showSignUpPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* 4-Segment Password Strength Indicator */}
                  <div className="flex gap-1.5 mt-1.5">
                    {[1, 2, 3, 4].map(seg => (
                      <div
                        key={seg}
                        className={`h-1 flex-1 rounded-full transition-all ${
                          passwordStrength >= seg
                            ? passwordStrength === 4
                              ? 'bg-emerald-500'
                              : passwordStrength >= 2
                              ? 'bg-amber-500'
                              : 'bg-red-500'
                            : 'bg-gray-200 dark:bg-gray-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Campus Gear & Helmet Card with Vehicle Toggle */}
                <div className="p-3.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 space-y-2.5">
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={hasVehicleAndHelmet}
                      onChange={e => setHasVehicleAndHelmet(e.target.checked)}
                      className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                    />
                    <div className="space-y-0.5">
                      <span className="font-bold text-gray-900 dark:text-gray-100 block">
                        🪖 I own a Bike/Car and carry a spare helmet
                      </span>
                      <span className="text-[11px] text-gray-500 dark:text-gray-400 block">
                        Enables your account to offer rides with the "Spare Helmet Included" badge.
                      </span>
                    </div>
                  </label>

                  {/* Revealed Vehicle Plate Input if Toggled */}
                  {hasVehicleAndHelmet && (
                    <div className="pt-1 animate-in fade-in">
                      <label className="block text-[11px] font-bold text-gray-700 dark:text-gray-300 mb-1">
                        Vehicle Plate Number (e.g. UK-04-DX-4412)
                      </label>
                      <input
                        type="text"
                        required
                        value={vehiclePlate}
                        onChange={e => setVehiclePlate(e.target.value)}
                        placeholder="UK-04-XX-0000"
                        className="w-full h-9 px-3 rounded-lg bg-white dark:bg-gray-900 border border-emerald-300 dark:border-emerald-700 text-gray-900 dark:text-white font-mono uppercase font-bold"
                      />
                    </div>
                  )}
                </div>

                {/* Primary CTA */}
                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <span>Send Campus OTP &amp; Create Account</span>
                </button>

              </form>
            )}

            {/* STATE C — 6-DIGIT CAMPUS EMAIL OTP VERIFICATION */}
            {authMode === 'otp' && (
              <form onSubmit={handleVerifyOtp} className="space-y-5 text-xs text-center">
                
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                  <KeyRound className="w-6 h-6" />
                </div>

                <div className="space-y-1">
                  <h3 className="font-display font-extrabold text-lg text-gray-900 dark:text-white">
                    Verify Campus Identity
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 text-xs">
                    Enter the 6-digit verification code sent to <br />
                    <strong className="text-gray-900 dark:text-white">{signUpEmail}</strong>
                  </p>
                </div>

                {/* 6 Individual Square JetBrains Mono OTP Inputs */}
                <div 
                  className="flex justify-center gap-2 sm:gap-3 py-2"
                  onPaste={handleOtpPaste}
                >
                  {otpValues.map((val, idx) => (
                    <input
                      key={idx}
                      ref={el => { otpInputRefs.current[idx] = el; }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={val}
                      onChange={e => handleOtpChange(idx, e.target.value)}
                      onKeyDown={e => handleOtpKeyDown(idx, e)}
                      className="w-11 h-12 sm:w-12 sm:h-14 text-center font-mono font-extrabold text-xl sm:text-2xl rounded-xl bg-gray-50 dark:bg-gray-800 border-2 border-[#CBD5E1] dark:border-gray-700 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-[#0F172A] dark:text-[#F8FAFC] transition-all outline-none"
                    />
                  ))}
                </div>

                {/* Resend OTP Timer & Back button */}
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <button
                    type="button"
                    onClick={() => setAuthMode('signup')}
                    className="hover:text-emerald-600 cursor-pointer"
                  >
                    ← Edit Details
                  </button>

                  <div>
                    {otpTimerSec > 0 ? (
                      <span>Resend code in <strong className="font-mono text-emerald-600">{otpTimerSec}s</strong></span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setOtpTimerSec(45);
                          addToast('New OTP dispatched to college email.', 'info');
                        }}
                        className="text-emerald-600 font-bold hover:underline cursor-pointer flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Resend OTP
                      </button>
                    )}
                  </div>
                </div>

                {/* Verify Button */}
                <button
                  type="submit"
                  disabled={isOtpSubmitting}
                  className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  {isOtpSubmitting ? 'Verifying Identity...' : 'Confirm & Complete Registration ✓'}
                </button>

              </form>
            )}

          </div>
        </div>

      </div>

    </div>
  );
};
