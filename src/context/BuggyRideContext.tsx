import React, { createContext, useContext, useEffect, useState, useMemo, useRef } from 'react';
import type { 
  ThemeMode, 
  Ride, 
  GatePass, 
  GateAuditLog,
  Buddy, 
  UserProfile, 
  ActiveBooking, 
  DriverBookingRecord,
  LeaderboardUser,
  GatePassReason,
  CampusConditionMode
} from '../types';
import { 
  INITIAL_USER, 
  INITIAL_RIDES, 
  INITIAL_GATE_PASSES, 
  INITIAL_BUDDIES, 
  INITIAL_LEADERBOARD 
} from '../data/seedData';
import { CAMPUS_CONFIG } from '../config/campusConfig';
import { dataService } from '../services/dataService';
import { buggyRideApi, isSupabaseConfigured } from '../services/buggyRideApi';
import { supabase } from '../lib/supabaseClient';
import confetti from 'canvas-confetti';

interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  message: string;
}

const toBuddyMessages = (messages: Awaited<ReturnType<typeof buggyRideApi.fetchBuddyMessages>>, userName: string) =>
  messages.map(message => ({
    threadId: message.thread_id,
    item: {
      id: message.id,
      sender: message.sender_name === userName ? 'user' as const : 'buddy' as const,
      text: message.content,
      timestamp: new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  }));

interface BuggyRideContextType {
  // Theme Engine
  themeMode: ThemeMode;
  systemDark: boolean;
  effectiveTheme: 'light' | 'dark';
  setThemeMode: (mode: ThemeMode) => void;

  // Bilingual UI Language ('en' | 'hi')
  language: 'en' | 'hi';
  setLanguage: (lang: 'en' | 'hi') => void;

  // Active navigation tab
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isCloudLive: boolean;
  isHydrating: boolean;
  isSupabaseConfigured: boolean;

  // Campus Conditions Mode (Clear / Rain / Exam Slot)
  campusCondition: CampusConditionMode;
  setCampusCondition: (mode: CampusConditionMode) => void;

  // User Profile & Authentication State
  user: UserProfile;
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  loginUser: (userData: Partial<UserProfile>) => void;
  logoutUser: () => void;
  updateUserProfile: (updates: Partial<UserProfile>) => void;

  // Rides & Carpools
  rides: Ride[];
  activeBooking: ActiveBooking | null;
  driverBookings: DriverBookingRecord[];
  bookRide: (rideId: string) => boolean;
  setActiveBooking: React.Dispatch<React.SetStateAction<ActiveBooking | null>>;
  submitBookingUtr: (bookingId: string, utrReference: string) => Promise<void>;
  markBookingRazorpayPaid: (bookingId: string, orderId: string, paymentId: string) => Promise<void>;
  approveDriverPayment: (bookingId: string) => Promise<void>;
  cancelBooking: () => void;
  completeRide: () => void;
  offerRide: (newRide: Omit<Ride, 'id' | 'driverName' | 'driverAvatar' | 'driverDept' | 'driverPhone' | 'rating' | 'verified' | 'availableSeats'>) => void;

  // 15-Minute Gate Pass
  gatePasses: GatePass[];
  gateAuditLogs: GateAuditLog[];
  activeGatePass: GatePass | null;
  remainingDailyPasses: number;
  createGatePass: (reason: GatePassReason, parkingZone: string, vehiclePlate: string, gateId?: string) => GatePass | null;
  returnGatePass: (passId: string, proofPhoto?: string) => void;
  approveGateExit: (passId: string) => void;
  confirmGuardReturn: (passId: string) => void;
  refreshGateAuditLogs: (passCode?: string) => Promise<GateAuditLog[]>;

  // Ride Buddies & Social
  buddies: Buddy[];
  toggleBuddyConnection: (buddyId: string) => void;
  sendMessageToBuddy: (buddyId: string, text: string, isQuickChip?: boolean) => void;

  // SOS Emergency
  isSosActive: boolean;
  sosTriggeredAt: number | null;
  triggerSos: () => void;
  cancelSos: () => void;

  // Leaderboard
  leaderboard: LeaderboardUser[];

  // Toast notifications
  toasts: ToastMessage[];
  addToast: (message: string, type?: 'success' | 'warning' | 'error' | 'info') => void;
  removeToast: (id: string) => void;

  // Evaluator / Viva Demo Controls
  fastForwardGatePassTo10s: () => void;
  simulateGateProximityDemo: () => void;
  resetAllDemoData: () => void;

  // Calculated Pulse Metrics
  pulseMetrics: {
    activeRides: number;
    spareHelmetsReady: number;
    avgGateTurnaroundMins: number;
    totalCo2SavedKg: number;
  };
}

const BuggyRideContext = createContext<BuggyRideContextType | undefined>(undefined);

export const BuggyRideProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Theme State
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    return dataService.getItem<ThemeMode>('buggyride_theme_mode', 'dark');
  });

  const [systemDark, setSystemDark] = useState<boolean>(() => {
    return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      setSystemDark(e.matches);
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const effectiveTheme: 'light' | 'dark' = useMemo(() => {
    if (themeMode === 'light') return 'light';
    if (themeMode === 'dark') return 'dark';
    return systemDark ? 'dark' : 'light';
  }, [themeMode, systemDark]);

  // Synchronize <html> root classes, attributes and colorScheme in real time
  useEffect(() => {
    const root = document.documentElement;
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (effectiveTheme === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
      root.style.colorScheme = 'dark';
      themeColor?.setAttribute('content', '#0A0F1E');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
      root.style.colorScheme = 'light';
      themeColor?.setAttribute('content', '#F8FAFC');
    }
  }, [effectiveTheme]);

  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
    dataService.setItem('buggyride_theme_mode', mode);
  };

  // 1b. Bilingual Language State ('en' | 'hi')
  const [language, setLanguageState] = useState<'en' | 'hi'>(() => {
    return dataService.getItem<'en' | 'hi'>('buggyride_lang', 'en');
  });

  const setLanguage = (lang: 'en' | 'hi') => {
    setLanguageState(lang);
    dataService.setItem('buggyride_lang', lang);
  };

  // 2. Navigation State
  const [activeTab, setActiveTab] = useState<string>(() => isSupabaseConfigured ? 'auth' : 'home');
  const [isCloudLive, setIsCloudLive] = useState(false);
  const [isHydrating, setIsHydrating] = useState(isSupabaseConfigured);
  const [hasCloudSession, setHasCloudSession] = useState(false);

  // 3. Campus Condition Mode ('clear' | 'rain' | 'exam')
  const [campusCondition, setCampusCondition] = useState<CampusConditionMode>(() => {
    return dataService.getItem<CampusConditionMode>('buggyride_campus_condition', 'clear');
  });

  useEffect(() => {
    dataService.setItem('buggyride_campus_condition', campusCondition);
  }, [campusCondition]);

  // 4. User Profile & Auth State
  const [user, setUser] = useState<UserProfile>(() => {
    return dataService.getItem<UserProfile>('buggyride_user', INITIAL_USER);
  });

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    return isSupabaseConfigured ? null : dataService.getItem<UserProfile | null>('buggyride_current_user', INITIAL_USER);
  });

  const isAuthenticated = !!currentUser;

  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) return;
    let active = true;
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setHasCloudSession(Boolean(session));
    });
    void supabase.auth.getUser().then(async ({ data, error }) => {
      if (!active) return;
      if (error) {
        if (!/session|auth session/i.test(error.message)) console.error('Unable to restore the Supabase session.', error);
        return;
      }
      if (!data.user) {
        setHasCloudSession(false);
        return;
      }
      setHasCloudSession(true);
      const { data: profile, error: profileError } = await supabase!
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();
      if (profileError) {
        console.error('Unable to load the signed-in campus profile.', profileError);
        return;
      }
      if (!profile || !active) return;
      const restoredUser: UserProfile = {
        ...INITIAL_USER,
        name: profile.full_name || profile.name || INITIAL_USER.name,
        roll: profile.roll_or_id || profile.roll_no || INITIAL_USER.roll,
        role: profile.role || 'commuter',
        department: profile.department || INITIAL_USER.department,
        email: profile.email || data.user.email || INITIAL_USER.email,
        phone: profile.phone || INITIAL_USER.phone,
        vehicleModel: profile.vehicle_model || INITIAL_USER.vehicleModel,
        vehiclePlate: profile.vehicle_plate || INITIAL_USER.vehiclePlate,
        licenseNo: profile.license_no || '',
        upiId: profile.upi_id || INITIAL_USER.upiId,
        spareHelmetsCount: profile.spare_helmets ?? 1,
        hasExtraHelmet: (profile.spare_helmets ?? 0) > 0,
        isVerified: Boolean(profile.is_verified || (profile.phone && profile.vehicle_plate && profile.upi_id)),
        avatar: profile.avatar_url || INITIAL_USER.avatar,
      };
      setUser(restoredUser);
      setCurrentUser(restoredUser);
      setActiveTab(profile.role === 'guard' ? 'guard-portal' : 'home');
      dataService.setItem('buggyride_user', restoredUser);
      dataService.setItem('buggyride_current_user', restoredUser);
    }).catch(error => {
      if (active) console.error('Unable to restore the Supabase session.', error);
    });
    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const loginUser = (userData: Partial<UserProfile>) => {
    const updated = { ...user, ...userData };
    setUser(updated);
    setCurrentUser(updated);
    dataService.setItem('buggyride_user', updated);
    dataService.setItem('buggyride_current_user', updated);
    dataService.broadcast({ type: 'USER_UPDATED', payload: updated });
    dataService.broadcast({ type: 'AUTH_UPDATED', payload: updated });
  };

  const logoutUser = () => {
    setCurrentUser(null);
    setActiveTab('auth');
    dataService.removeItem('buggyride_current_user');
    dataService.broadcast({ type: 'AUTH_UPDATED', payload: null });
    if (supabase && isSupabaseConfigured) {
      void supabase.auth.signOut().then(({ error }) => {
        if (error) console.error('Unable to sign out of Supabase.', error);
      }).catch(error => console.error('Unable to sign out of Supabase.', error));
    }
    addToast('Signed out of BuggyRide.', 'info');
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    setUser(prev => {
      const next = { ...prev, ...updates };
      const isVerified = Boolean(
        next.phone?.trim() &&
        next.vehiclePlate?.trim() &&
        next.upiId?.trim()
      );
      const updated = { ...next, isVerified };
      dataService.setItem('buggyride_user', updated);
      if (currentUser) {
        setCurrentUser(updated);
        dataService.setItem('buggyride_current_user', updated);
      }
      dataService.broadcast({ type: 'USER_UPDATED', payload: updated });

      if (supabase && isSupabaseConfigured && hasCloudSession) {
        void supabase.auth.getUser().then(({ data }) => {
          if (!data.user) return;
          void supabase!
            .from('profiles')
            .update({
              full_name: updated.name,
              name: updated.name,
              phone: updated.phone,
              emergency_contact: updated.emergencyContact.phone,
              department: updated.department,
              vehicle_model: updated.vehicleModel,
              vehicle_plate: updated.vehiclePlate,
              license_no: updated.licenseNo || null,
              upi_id: updated.upiId,
              spare_helmets: updated.spareHelmetsCount ?? (updated.hasExtraHelmet ? 1 : 0),
              is_verified: updated.isVerified,
              updated_at: new Date().toISOString(),
            })
            .eq('id', data.user.id);
        });
      }
      return updated;
    });
    addToast('Profile updated successfully!', 'success');
  };

  // 5. Rides & Booking
  const [rides, setRides] = useState<Ride[]>(() => {
    return dataService.getItem<Ride[]>('buggyride_rides', INITIAL_RIDES);
  });

  const [activeBooking, setActiveBooking] = useState<ActiveBooking | null>(() => {
    return dataService.getItem<ActiveBooking | null>('buggyride_active_booking', null);
  });
  const [driverBookings, setDriverBookings] = useState<DriverBookingRecord[]>(() => {
    return dataService.getItem<DriverBookingRecord[]>('buggyride_driver_bookings', []);
  });
  const cancelledPendingBookings = useRef(new Set<string>());

  // 6. Gate Passes & Immutable Audit Logs
  const [gatePasses, setGatePasses] = useState<GatePass[]>(() => {
    return dataService.getItem<GatePass[]>('buggyride_gate_passes', INITIAL_GATE_PASSES);
  });

  const [gateAuditLogs, setGateAuditLogs] = useState<GateAuditLog[]>(() => {
    return dataService.getItem<GateAuditLog[]>('buggyride_gate_audit_logs', []);
  });

  const refreshGateAuditLogs = async (passCode?: string): Promise<GateAuditLog[]> => {
    try {
      const logs = await buggyRideApi.fetchGateAuditLogs(passCode);
      if (!passCode) setGateAuditLogs(logs);
      return logs;
    } catch {
      return dataService.getItem<GateAuditLog[]>('buggyride_gate_audit_logs', []);
    }
  };

  // Current active pass for student
  const activeGatePass = useMemo(() => {
    return gatePasses.find(p => (p.status === 'active' || p.status === 'overdue') && p.studentRoll === user.roll) || null;
  }, [gatePasses, user.roll]);

  // Daily Quota Calculation: Max 2 passes per day
  const [todayStartMs] = useState(() => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    return todayStart.getTime();
  });

  const remainingDailyPasses = useMemo(() => {
    const passesToday = gatePasses.filter(
      p => p.studentRoll === user.roll && p.createdAt >= todayStartMs
    ).length;
    return Math.max(0, CAMPUS_CONFIG.dailyGatePassQuota - passesToday);
  }, [gatePasses, user.roll, todayStartMs]);

  // 7. Buddies & Messages
  const [buddies, setBuddies] = useState<Buddy[]>(() => {
    return dataService.getItem<Buddy[]>('buggyride_buddies', INITIAL_BUDDIES);
  });

  // 8. SOS State
  const [isSosActive, setIsSosActive] = useState<boolean>(() => {
    return dataService.getItem<boolean>('buggyride_sos_active', false);
  });
  const [sosTriggeredAt, setSosTriggeredAt] = useState<number | null>(() => {
    return dataService.getItem<number | null>('buggyride_sos_time', null);
  });

  // 9. Leaderboard
  const [leaderboard] = useState<LeaderboardUser[]>(() => {
    return INITIAL_LEADERBOARD;
  });

  // 10. Toast system
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastSeqRef = useRef(0);

  const addToast = (message: string, type: 'success' | 'warning' | 'error' | 'info' = 'info') => {
    toastSeqRef.current += 1;
    const id = `toast-${toastSeqRef.current}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  useEffect(() => {
    let active = true;
    const reportError = (operation: string) => (error: unknown) => {
      console.error(`BuggyRide ${operation} could not synchronize; local data is still available.`, error);
    };

    void Promise.allSettled([
      buggyRideApi.fetchRides()
        .then(items => { if (active && (items.length > 0 || isSupabaseConfigured)) setRides(items); })
        .catch(reportError('ride hydration')),
      buggyRideApi.fetchGatePasses()
        .then(items => { if (active && (items.length > 0 || isSupabaseConfigured)) setGatePasses(items); })
        .catch(reportError('gate-pass hydration')),
      buggyRideApi.fetchActiveBooking()
        .then(booking => { if (active) setActiveBooking(booking); })
        .catch(reportError('booking hydration')),
      buggyRideApi.fetchBuddyMessages()
        .then(messages => {
          if (!active || messages.length === 0) return;
          const formattedMessages = toBuddyMessages(messages, user.name);
          setBuddies(current => current.map(buddy => {
            const remoteMessages = formattedMessages
              .filter(message => message.threadId === buddy.id)
              .map(message => message.item);
            return remoteMessages.length ? { ...buddy, messages: remoteMessages } : buddy;
          }));
        })
        .catch(reportError('message hydration')),
      buggyRideApi.fetchActiveSosAlerts()
        .then(alerts => {
          if (!active) return;
          const latest = alerts[0];
          setIsSosActive(Boolean(latest));
          setSosTriggeredAt(latest ? new Date(latest.created_at).getTime() : null);
        })
        .catch(reportError('SOS hydration')),
    ]).finally(() => {
      if (active) setIsHydrating(false);
    });

    const unsubscribe = buggyRideApi.subscribeToLiveData({
      onRides: items => { if (active && (items.length > 0 || isSupabaseConfigured)) setRides(items); },
      onGatePasses: items => { if (active && (items.length > 0 || isSupabaseConfigured)) setGatePasses(items); },
      onActiveBooking: booking => { if (active) setActiveBooking(booking); },
      onBuddyMessages: messages => {
        if (!active) return;
        const formattedMessages = toBuddyMessages(messages, user.name);
        setBuddies(current => current.map(buddy => {
          const remoteMessages = formattedMessages
            .filter(message => message.threadId === buddy.id)
            .map(message => message.item);
          return remoteMessages.length ? { ...buddy, messages: remoteMessages } : buddy;
        }));
      },
      onSosAlerts: alerts => {
        if (!active) return;
        const latest = alerts[0];
        setIsSosActive(Boolean(latest));
        setSosTriggeredAt(latest ? new Date(latest.created_at).getTime() : null);
      },
      onConnectionChange: connected => { if (active) setIsCloudLive(connected); },
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [user.name, user.roll]);

  // Broadcast Listener for Multi-Tab Sync
  useEffect(() => {
    if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return;
    const channel = new BroadcastChannel('buggyride_sync');
    const handleMsg = (event: MessageEvent) => {
      const { type, payload } = event.data || {};
      if (type === 'GATE_PASSES_UPDATED') {
        setGatePasses(payload);
        dataService.setItem('buggyride_gate_passes', payload);
      } else if (type === 'RIDES_UPDATED') {
        setRides(payload);
        dataService.setItem('buggyride_rides', payload);
      } else if (type === 'BOOKING_UPDATED') {
        setActiveBooking(payload);
        dataService.setItem('buggyride_active_booking', payload);
      } else if (type === 'BUDDIES_UPDATED') {
        setBuddies(payload);
        dataService.setItem('buggyride_buddies', payload);
      } else if (type === 'SOS_UPDATED') {
        setIsSosActive(payload.active);
        setSosTriggeredAt(payload.time);
      } else if (type === 'USER_UPDATED' && payload) {
        setUser(payload);
        dataService.setItem('buggyride_user', payload);
      } else if (type === 'AUTH_UPDATED') {
        setCurrentUser(payload);
        if (payload) {
          dataService.setItem('buggyride_current_user', payload);
        } else {
          dataService.removeItem('buggyride_current_user');
        }
      }
    };
    channel.addEventListener('message', handleMsg);
    return () => {
      channel.removeEventListener('message', handleMsg);
      channel.close();
    };
  }, []);

  // Save states to dataService
  useEffect(() => {
    dataService.setItem('buggyride_rides', rides);
  }, [rides]);

  useEffect(() => {
    dataService.setItem('buggyride_active_booking', activeBooking);
  }, [activeBooking]);

  useEffect(() => {
    dataService.setItem('buggyride_gate_passes', gatePasses);
  }, [gatePasses]);

  useEffect(() => {
    dataService.setItem('buggyride_buddies', buddies);
  }, [buddies]);

  useEffect(() => {
    dataService.setItem('buggyride_sos_active', isSosActive);
    dataService.setItem('buggyride_sos_time', sosTriggeredAt);
  }, [isSosActive, sosTriggeredAt]);

  // Periodic timer: check overdue and supervisor escalation (>30m)
  useEffect(() => {
    const timer = setInterval(() => {
      const changedPasses: GatePass[] = [];
      setGatePasses(prev => {
        let hasChanges = false;
        const now = Date.now();
        const updated = prev.map(p => {
          let next = { ...p };
          if (next.status === 'active' && now > next.expiresAt) {
            hasChanges = true;
            next.status = 'overdue';
          }
          if ((next.status === 'active' || next.status === 'overdue') && now - next.createdAt > 30 * 60 * 1000 && !next.isEscalated) {
            hasChanges = true;
            next.isEscalated = true;
          }
          if (next.status !== p.status || next.isEscalated !== p.isEscalated) changedPasses.push(next);
          return next;
        });
        if (hasChanges) {
          dataService.setItem('buggyride_gate_passes', updated);
          dataService.broadcast({ type: 'GATE_PASSES_UPDATED', payload: updated });
          changedPasses.forEach(pass => {
            void buggyRideApi.updateGatePass(pass.id, pass)
              .catch(error => console.error('Cloud gate-pass timeout update failed; keeping the local update.', error));
          });
          return updated;
        }
        return prev;
      });
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  // Book a Ride
  const bookRide = (rideId: string): boolean => {
    const ride = rides.find(r => r.id === rideId);
    if (!ride || ride.availableSeats <= 0) {
      addToast('No seats available on this ride!', 'error');
      return false;
    }

    const startOtp = Math.floor(1000 + Math.random() * 9000).toString();
    const needsHelmet = ride.spareHelmetIncluded;
    const updatedRides = rides.map(r => {
      if (r.id === rideId) {
        return {
          ...r,
          availableSeats: r.availableSeats - 1,
          spareHelmetIncluded: needsHelmet ? false : r.spareHelmetIncluded,
        };
      }
      return r;
    });

    const bookingCode = `BR-${Math.floor(100000 + Math.random() * 900000)}`;
    const newBooking: ActiveBooking = {
      bookingId: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
      bookingCode,
      rideId: ride.id,
      driverName: ride.driverName,
      driverDept: ride.driverDept,
      driverUpi: ride.driverUpi || 'buggyride@upi',
      vehicleModel: ride.vehicleModel,
      vehiclePlate: ride.vehiclePlate,
      from: ride.from,
      to: ride.to,
      startOtp,
      seatsBooked: 1,
      needsHelmet,
      priceTotal: ride.pricePerSeat,
      paymentMethod: 'UPI_DIRECT',
      paymentStatus: 'PENDING',
      bookingStatus: 'RESERVED',
      status: 'confirmed',
      bookedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const driverRecord: DriverBookingRecord = {
      id: newBooking.bookingId,
      bookingCode,
      rideId: ride.id,
      route: `${ride.from} → ${ride.to}`,
      passengerName: user.name,
      passengerPhone: user.phone,
      seatsBooked: 1,
      amountInr: ride.pricePerSeat,
      paymentMethod: 'UPI_DIRECT',
      paymentStatus: 'PENDING',
      pickupOtp: startOtp,
      bookingStatus: 'RESERVED',
      createdAt: new Date().toISOString(),
    };

    setRides(updatedRides);
    setActiveBooking(newBooking);
    setDriverBookings(prev => {
      const next = [driverRecord, ...prev];
      dataService.setItem('buggyride_driver_bookings', next);
      return next;
    });
    dataService.setItem('buggyride_rides', updatedRides);
    dataService.setItem('buggyride_active_booking', newBooking);
    dataService.broadcast({ type: 'RIDES_UPDATED', payload: updatedRides });
    dataService.broadcast({ type: 'BOOKING_UPDATED', payload: newBooking });
    void buggyRideApi.bookRide(rideId, user, needsHelmet)
      .then(result => {
        if (!result) {
          cancelledPendingBookings.current.delete(newBooking.bookingId);
          return;
        }
        if (cancelledPendingBookings.current.delete(newBooking.bookingId)) {
          void buggyRideApi.cancelRideBooking(result.booking_id)
            .catch(error => console.error('Cloud cancellation for a pending booking failed.', error));
          return;
        }
        setActiveBooking(current => current?.rideId === rideId ? { ...current, bookingId: result.booking_id, startOtp: result.pickup_otp } : current);
        void buggyRideApi.fetchRides().then(setRides).catch(error => console.error('Unable to refresh rides after booking.', error));
      })
      .catch(error => {
        cancelledPendingBookings.current.delete(newBooking.bookingId);
        console.error('Cloud ride booking failed.', error);
        setRides(rides);
        setActiveBooking(current => current?.bookingId === newBooking.bookingId ? null : current);
        dataService.setItem('buggyride_rides', rides);
        dataService.removeItem('buggyride_active_booking');
        dataService.broadcast({ type: 'RIDES_UPDATED', payload: rides });
        dataService.broadcast({ type: 'BOOKING_UPDATED', payload: null });
        addToast('Cloud booking failed. The local seat hold was released; please retry.', 'error');
      });

    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.7 }
    });

    addToast(`Seat reserved! Complete UPI or Razorpay checkout to unlock your 4-digit OTP.`, 'info');
    return true;
  };

  const submitBookingUtr = async (bookingId: string, utrReference: string) => {
    setActiveBooking(curr => {
      if (!curr || curr.bookingId !== bookingId) return curr;
      const updated: ActiveBooking = {
        ...curr,
        paymentMethod: 'UPI_DIRECT',
        paymentStatus: 'UTR_SUBMITTED',
        utrReference,
        bookingStatus: 'CONFIRMED',
      };
      dataService.setItem('buggyride_active_booking', updated);
      dataService.broadcast({ type: 'BOOKING_UPDATED', payload: updated });
      return updated;
    });

    setDriverBookings(prev => {
      const next = prev.map(b =>
        b.id === bookingId
          ? { ...b, paymentMethod: 'UPI_DIRECT' as const, paymentStatus: 'UTR_SUBMITTED' as const, utrReference, bookingStatus: 'CONFIRMED' as const }
          : b
      );
      dataService.setItem('buggyride_driver_bookings', next);
      return next;
    });

    if (supabase && isSupabaseConfigured && hasCloudSession && /^[0-9a-f-]{36}$/i.test(bookingId)) {
      await supabase.rpc('confirm_booking_payment', {
        p_booking_id: bookingId,
        p_method: 'UPI_DIRECT',
        p_reference: utrReference,
        p_verified_by_driver: false,
      });
    }
    addToast(`UTR ${utrReference} submitted! Awaiting driver verification.`, 'success');
  };

  const markBookingRazorpayPaid = async (bookingId: string, orderId: string, paymentId: string) => {
    setActiveBooking(curr => {
      if (!curr || curr.bookingId !== bookingId) return curr;
      const updated: ActiveBooking = {
        ...curr,
        paymentMethod: 'RAZORPAY',
        paymentStatus: 'PAID',
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        bookingStatus: 'CONFIRMED',
      };
      dataService.setItem('buggyride_active_booking', updated);
      dataService.broadcast({ type: 'BOOKING_UPDATED', payload: updated });
      return updated;
    });

    setDriverBookings(prev => {
      const next = prev.map(b =>
        b.id === bookingId
          ? { ...b, paymentMethod: 'RAZORPAY' as const, paymentStatus: 'PAID' as const, utrReference: paymentId, bookingStatus: 'CONFIRMED' as const }
          : b
      );
      dataService.setItem('buggyride_driver_bookings', next);
      return next;
    });

    if (supabase && isSupabaseConfigured && hasCloudSession && /^[0-9a-f-]{36}$/i.test(bookingId)) {
      await supabase.rpc('confirm_booking_payment', {
        p_booking_id: bookingId,
        p_method: 'RAZORPAY',
        p_reference: paymentId,
        p_verified_by_driver: true,
      });
    }
    confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 } });
    addToast('Online payment verified! Your 4-digit boarding OTP is unlocked.', 'success');
  };

  const approveDriverPayment = async (bookingId: string) => {
    setDriverBookings(prev => {
      const next = prev.map(b =>
        b.id === bookingId ? { ...b, paymentStatus: 'PAID' as const, bookingStatus: 'CONFIRMED' as const } : b
      );
      dataService.setItem('buggyride_driver_bookings', next);
      return next;
    });

    setActiveBooking(curr => {
      if (!curr || curr.bookingId !== bookingId) return curr;
      const updated: ActiveBooking = { ...curr, paymentStatus: 'PAID', bookingStatus: 'CONFIRMED' };
      dataService.setItem('buggyride_active_booking', updated);
      dataService.broadcast({ type: 'BOOKING_UPDATED', payload: updated });
      return updated;
    });

    if (supabase && isSupabaseConfigured && hasCloudSession && /^[0-9a-f-]{36}$/i.test(bookingId)) {
      await supabase.rpc('confirm_booking_payment', {
        p_booking_id: bookingId,
        p_method: 'UPI_DIRECT',
        p_reference: 'DRIVER_APPROVED',
        p_verified_by_driver: true,
      });
    }
    addToast('Payment verified & approved! Passenger 4-digit OTP unlocked.', 'success');
  };

  const cancelBooking = () => {
    if (!activeBooking) return;
    if (activeBooking.bookingId.startsWith('BK-')) {
      cancelledPendingBookings.current.add(activeBooking.bookingId);
    }
    const updatedRides = rides.map(r => {
      if (r.id === activeBooking.rideId) {
        return {
          ...r,
          availableSeats: Math.min(r.totalSeats, r.availableSeats + 1),
          spareHelmetIncluded: r.spareHelmetIncluded || Boolean(activeBooking.needsHelmet),
        };
      }
      return r;
    });
    setRides(updatedRides);
    setActiveBooking(null);
    dataService.setItem('buggyride_rides', updatedRides);
    dataService.removeItem('buggyride_active_booking');
    dataService.broadcast({ type: 'RIDES_UPDATED', payload: updatedRides });
    dataService.broadcast({ type: 'BOOKING_UPDATED', payload: null });
    void buggyRideApi.cancelRideBooking(activeBooking.bookingId)
      .catch(error => {
        console.error('Cloud booking cancellation failed; keeping the local cancellation.', error);
        addToast('Booking cancelled locally, but the cloud update failed.', 'warning');
      });
    addToast('Booking cancelled.', 'info');
  };

  const completeRide = () => {
    if (!activeBooking) return;
    void buggyRideApi.completeRideBooking(activeBooking.bookingId)
      .catch(error => {
        console.error('Cloud ride completion failed; keeping the local completion.', error);
        addToast('Ride completed locally, but cloud sync failed.', 'warning');
      });
    setActiveBooking(null);
    dataService.removeItem('buggyride_active_booking');
    dataService.broadcast({ type: 'BOOKING_UPDATED', payload: null });
    setUser(prev => ({
      ...prev,
      completedRides: prev.completedRides + 1,
    }));
    addToast('Ride marked as completed! 4.2 kg CO2 saved.', 'success');
  };

  const offerRide = (newRideData: Omit<Ride, 'id' | 'driverName' | 'driverAvatar' | 'driverDept' | 'driverPhone' | 'rating' | 'verified' | 'availableSeats'>) => {
    const id = crypto.randomUUID();
    const newRide: Ride = {
      ...newRideData,
      id,
      driverName: user.name,
      driverAvatar: user.avatar,
      driverDept: user.department,
      driverPhone: user.phone,
      rating: 5.0,
      availableSeats: newRideData.totalSeats,
      verified: true,
      isCovered: newRideData.vehicleType !== 'bike',
      isExamPunctual: true,
    };

    const updated = [newRide, ...rides];
    setRides(updated);
    dataService.setItem('buggyride_rides', updated);
    dataService.broadcast({ type: 'RIDES_UPDATED', payload: updated });
    void buggyRideApi.createRide(newRide, user)
      .catch(error => {
        console.error('Cloud ride creation failed; keeping the local ride.', error);
        addToast('Ride saved on this device, but cloud sync failed.', 'warning');
      });
    addToast(`Ride offered successfully! Visible to campus peers now.`, 'success');
  };

  // Gate Pass Actions with Anti-Abuse Daily Quota
  const createGatePass = (reason: GatePassReason, parkingZone: string, vehiclePlate: string, gateId?: string): GatePass | null => {
    if (remainingDailyPasses <= 0) {
      addToast(`Daily quota reached (2/2 passes used today). Campus security policy allows max 2 passes per student daily.`, 'error');
      return null;
    }

    const passId = `GP-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = Date.now();
    const newPass: GatePass = {
      id: passId,
      studentRoll: user.roll,
      studentName: user.name,
      studentDept: user.department,
      studentPhone: user.phone,
      reason,
      parkingZone,
      gateId: gateId || 'GATE-1',
      vehiclePlate,
      hasSpareHelmet: user.hasExtraHelmet,
      createdAt: now,
      expiresAt: now + 15 * 60 * 1000,
      status: 'active',
      isEscalated: false,
    };

    const updated = [newPass, ...gatePasses.filter(p => p.id !== newPass.id)];
    setGatePasses(updated);
    dataService.setItem('buggyride_gate_passes', updated);
    dataService.broadcast({ type: 'GATE_PASSES_UPDATED', payload: updated });
    void buggyRideApi.createGatePass(newPass, user.roll)
      .then(serverPass => {
        if (serverPass && serverPass.id !== newPass.id) {
          setGatePasses(curr => {
            const synced = [serverPass, ...curr.filter(p => p.id !== newPass.id && p.id !== serverPass.id)];
            dataService.setItem('buggyride_gate_passes', synced);
            dataService.broadcast({ type: 'GATE_PASSES_UPDATED', payload: synced });
            return synced;
          });
        }
        void refreshGateAuditLogs();
      })
      .catch(error => {
        console.error('Cloud gate-pass creation failed; keeping the local pass.', error);
        addToast('Gate pass is available locally, but cloud sync failed.', 'warning');
      });
    addToast(`15-Min Gate Pass generated! Pass ID: ${passId}. ${remainingDailyPasses - 1} daily passes remaining.`, 'success');
    return newPass;
  };

  const returnGatePass = (passId: string, proofPhoto?: string) => {
    const now = Date.now();
    const updated = gatePasses.map(p => {
      if (p.id === passId) {
        const turnaround = Math.max(1, Math.round((now - p.createdAt) / (60 * 1000)));
        return {
          ...p,
          status: 'returned' as const,
          returnedAt: now,
          turnaroundMinutes: turnaround,
          returnProofPhoto: proofPhoto || p.returnProofPhoto,
        };
      }
      return p;
    });

    setGatePasses(updated);
    dataService.setItem('buggyride_gate_passes', updated);
    dataService.broadcast({ type: 'GATE_PASSES_UPDATED', payload: updated });
    const returnedPass = updated.find(pass => pass.id === passId);
    if (returnedPass) void buggyRideApi.updateGatePass(passId, returnedPass)
      .catch(error => {
        console.error('Cloud gate-pass return failed; keeping the local update.', error);
        addToast('Pass return saved locally, but cloud sync failed.', 'warning');
      });
    
    confetti({
      particleCount: 50,
      spread: 50,
      origin: { y: 0.6 }
    });

    addToast(`Gate Pass closed! Returned safely. High campus trust maintained.`, 'success');
  };

  const approveGateExit = (passId: string) => {
    const updated = gatePasses.map(p => {
      if (p.id === passId) {
        return {
          ...p,
          exitApprovedAt: Date.now(),
        };
      }
      return p;
    });
    setGatePasses(updated);
    dataService.setItem('buggyride_gate_passes', updated);
    dataService.broadcast({ type: 'GATE_PASSES_UPDATED', payload: updated });
    const approvedPass = updated.find(pass => pass.id === passId);
    if (approvedPass) {
      void buggyRideApi.verifyGatePass(passId, 'OUT', user.name || 'Officer GD-09', 'Gate 1 Exit Stamped')
        .then(serverPass => {
          if (!serverPass) {
            return buggyRideApi.updateGatePass(passId, { ...approvedPass, status: 'active' });
          }
          void refreshGateAuditLogs();
          return undefined;
        })
        .catch(error => {
          console.error('Cloud exit approval failed; keeping the local update.', error);
          addToast('Exit stamp saved locally, but cloud sync failed.', 'warning');
        });
    }
    setGateAuditLogs(dataService.getItem<GateAuditLog[]>('buggyride_gate_audit_logs', []));
    addToast(`Exit approved by Security Guard for pass ${passId}.`, 'info');
  };

  const confirmGuardReturn = (passId: string) => {
    returnGatePass(passId);
    void buggyRideApi.verifyGatePass(passId, 'RETURNED', user.name || 'Officer GD-09', 'Guard Confirmed Return')
      .then(() => refreshGateAuditLogs())
      .catch(() => undefined);
    setGateAuditLogs(dataService.getItem<GateAuditLog[]>('buggyride_gate_audit_logs', []));
    addToast(`Security confirmed item return and closed pass ${passId}.`, 'success');
  };

  // Buddy Actions
  const toggleBuddyConnection = (buddyId: string) => {
    const updated = buddies.map(b => {
      if (b.id === buddyId) {
        return { ...b, isConnected: !b.isConnected };
      }
      return b;
    });
    setBuddies(updated);
    dataService.setItem('buggyride_buddies', updated);
    dataService.broadcast({ type: 'BUDDIES_UPDATED', payload: updated });
    const buddy = buddies.find(b => b.id === buddyId);
    if (buddy) {
      addToast(
        !buddy.isConnected ? `Added ${buddy.name} to Ride Circle!` : `Removed ${buddy.name} from Circle.`,
        'info'
      );
    }
  };

  const sendMessageToBuddy = (buddyId: string, text: string, isQuickChip?: boolean) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = {
      id: `msg-${Date.now()}`,
      sender: 'user' as const,
      text,
      timestamp: nowTime,
      isQuickChip,
    };

    let updated = buddies.map(b => {
      if (b.id === buddyId) {
        return {
          ...b,
          messages: [...b.messages, userMsg],
        };
      }
      return b;
    });

    setBuddies(updated);
    dataService.setItem('buggyride_buddies', updated);
    dataService.broadcast({ type: 'BUDDIES_UPDATED', payload: updated });
    const buddy = buddies.find(item => item.id === buddyId);
    if (buddy) void buggyRideApi.sendBuddyMessage(
      buddyId, user.roll, user.name, buddy.roll, buddy.name, text,
    ).catch(error => {
      console.error('Cloud buddy message failed; keeping the local message.', error);
      addToast('Message saved locally, but cloud delivery failed.', 'warning');
    });

    setTimeout(() => {
      const responses = [
        "Got it! Meeting you at the gate in 3 mins.",
        "Sure thing, see you at Amrapali Gate 1 parking lot!",
        "Perfect! Extra helmet is ready on the bike.",
        "Received! Thanks for pooling together.",
        "Awesome! Let me know when you reach Lamachaur."
      ];
      const replyText = responses[Math.floor(Math.random() * responses.length)];
      const replyMsg = {
        id: `msg-reply-${Date.now()}`,
        sender: 'buddy' as const,
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setBuddies(currentBuddies => {
        const withReply = currentBuddies.map(b => {
          if (b.id === buddyId) {
            return {
              ...b,
              messages: [...b.messages, replyMsg],
            };
          }
          return b;
        });
        dataService.setItem('buggyride_buddies', withReply);
        dataService.broadcast({ type: 'BUDDIES_UPDATED', payload: withReply });
        return withReply;
      });
    }, 1200);
  };

  // SOS Emergency Actions
  const triggerSos = () => {
    const now = Date.now();
    setIsSosActive(true);
    setSosTriggeredAt(now);
    dataService.setItem('buggyride_sos_active', true);
    dataService.setItem('buggyride_sos_time', now);
    dataService.broadcast({ type: 'SOS_UPDATED', payload: { active: true, time: now } });
    void buggyRideApi.createSosAlert(user)
      .catch(error => {
        console.error('Cloud SOS creation failed; keeping the local alert.', error);
        addToast('SOS is active locally, but the cloud alert failed.', 'error');
      });
    addToast('CAMPUS SOS ACTIVATED! Live coordinates dispatched to Main Gate Security.', 'error');
  };

  const cancelSos = () => {
    setIsSosActive(false);
    setSosTriggeredAt(null);
    dataService.setItem('buggyride_sos_active', false);
    dataService.removeItem('buggyride_sos_time');
    dataService.broadcast({ type: 'SOS_UPDATED', payload: { active: false, time: null } });
    void buggyRideApi.cancelSosAlert(user.roll)
      .catch(error => {
        console.error('Cloud SOS cancellation failed; keeping the local cancellation.', error);
        addToast('SOS cancelled locally, but cloud sync failed.', 'warning');
      });
    addToast('SOS Emergency Alert cancelled.', 'info');
  };

  // Evaluator Demo Controls (Fast-Forward, Proximity Simulation, Reset)
  const fastForwardGatePassTo10s = () => {
    if (!activeGatePass) {
      addToast('No active gate pass to fast-forward. Create one on Gate Pass page first.', 'warning');
      return;
    }
    const updated = gatePasses.map(p => {
      if (p.id === activeGatePass.id) {
        return {
          ...p,
          expiresAt: Date.now() + 10 * 1000,
        };
      }
      return p;
    });
    setGatePasses(updated);
    dataService.setItem('buggyride_gate_passes', updated);
    dataService.broadcast({ type: 'GATE_PASSES_UPDATED', payload: updated });
    const fastForwardedPass = updated.find(pass => pass.id === activeGatePass.id);
    if (fastForwardedPass) void buggyRideApi.updateGatePass(activeGatePass.id, fastForwardedPass)
      .catch(error => console.error('Cloud gate-pass timer update failed; keeping the local update.', error));
    addToast('Gate Pass Fast-Forwarded to 00:10! Watch countdown expire into Overdue + Photo Proof requirement.', 'warning');
  };

  const simulateGateProximityDemo = () => {
    addToast(`Indoor viva simulation override: Set location to Amrapali Main Gate (30m away).`, 'success');
  };

  const resetAllDemoData = () => {
    localStorage.clear();
    setRides(INITIAL_RIDES);
    setGatePasses(INITIAL_GATE_PASSES);
    setBuddies(INITIAL_BUDDIES);
    setUser(INITIAL_USER);
    setActiveBooking(null);
    setIsSosActive(false);
    setCampusCondition('clear');
    dataService.setItem('buggyride_rides', INITIAL_RIDES);
    dataService.setItem('buggyride_gate_passes', INITIAL_GATE_PASSES);
    dataService.setItem('buggyride_buddies', INITIAL_BUDDIES);
    dataService.setItem('buggyride_user', INITIAL_USER);
    dataService.broadcast({ type: 'GATE_PASSES_UPDATED', payload: INITIAL_GATE_PASSES });
    dataService.broadcast({ type: 'RIDES_UPDATED', payload: INITIAL_RIDES });
    addToast('All campus demo seed data successfully restored!', 'success');
  };

  // Pulse Metrics calculation
  const pulseMetrics = useMemo(() => {
    const activeRidesCount = rides.filter(r => r.availableSeats > 0).length;
    const spareHelmets = rides.filter(r => r.spareHelmetIncluded && r.availableSeats > 0).length + (user.hasExtraHelmet ? 1 : 0);
    const returnedPasses = gatePasses.filter(p => p.turnaroundMinutes !== undefined);
    const avgTurnaround = returnedPasses.length > 0 
      ? Math.round(returnedPasses.reduce((acc, p) => acc + (p.turnaroundMinutes || 8), 0) / returnedPasses.length)
      : 8;
    const totalCo2 = Math.round(leaderboard.reduce((acc, u) => acc + u.co2SavedKg, 0) + (user.completedRides * 4.2));

    return {
      activeRides: activeRidesCount,
      spareHelmetsReady: spareHelmets,
      avgGateTurnaroundMins: avgTurnaround,
      totalCo2SavedKg: totalCo2,
    };
  }, [rides, gatePasses, leaderboard, user]);

  return (
    <BuggyRideContext.Provider
      value={{
        themeMode,
        systemDark,
        effectiveTheme,
        setThemeMode,
        language,
        setLanguage,
        activeTab,
        setActiveTab,
        isCloudLive: isCloudLive && hasCloudSession,
        isHydrating,
        isSupabaseConfigured,
        campusCondition,
        setCampusCondition,
        user,
        currentUser,
        isAuthenticated,
        loginUser,
        logoutUser,
        updateUserProfile,
        rides,
        activeBooking,
        driverBookings,
        bookRide,
        setActiveBooking,
        submitBookingUtr,
        markBookingRazorpayPaid,
        approveDriverPayment,
        cancelBooking,
        completeRide,
        offerRide,
        gatePasses,
        gateAuditLogs,
        activeGatePass,
        remainingDailyPasses,
        createGatePass,
        returnGatePass,
        approveGateExit,
        confirmGuardReturn,
        refreshGateAuditLogs,
        buddies,
        toggleBuddyConnection,
        sendMessageToBuddy,
        isSosActive,
        sosTriggeredAt,
        triggerSos,
        cancelSos,
        leaderboard,
        toasts,
        addToast,
        removeToast,
        fastForwardGatePassTo10s,
        simulateGateProximityDemo,
        resetAllDemoData,
        pulseMetrics,
      }}
    >
      {children}
    </BuggyRideContext.Provider>
  );
};

export const useBuggyRide = () => {
  const context = useContext(BuggyRideContext);
  if (!context) {
    throw new Error('useBuggyRide must be used within a BuggyRideProvider');
  }
  return context;
};
