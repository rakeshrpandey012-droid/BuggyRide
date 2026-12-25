import { createContext } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type {
  ActiveBooking,
  Buddy,
  CampusConditionMode,
  DriverBookingRecord,
  GateAuditLog,
  GatePass,
  GatePassReason,
  LeaderboardUser,
  Ride,
  ThemeMode,
  UserProfile,
} from '../types';

export interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  message: string;
}

export interface BuggyRideContextType {
  themeMode: ThemeMode;
  systemDark: boolean;
  effectiveTheme: 'light' | 'dark';
  setThemeMode: (mode: ThemeMode) => void;
  language: 'en' | 'hi';
  setLanguage: (lang: 'en' | 'hi') => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isCloudLive: boolean;
  isHydrating: boolean;
  hasCloudSession: boolean;
  isSupabaseConfigured: boolean;
  campusCondition: CampusConditionMode;
  setCampusCondition: (mode: CampusConditionMode) => void;
  user: UserProfile;
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  /** False until the stored cloud session has been checked once. */
  isAuthReady: boolean;
  loginUser: (userData: Partial<UserProfile>) => void;
  logoutUser: () => void;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  rides: Ride[];
  activeBooking: ActiveBooking | null;
  completedBookings: ActiveBooking[];
  driverBookings: DriverBookingRecord[];
  bookRide: (rideId: string) => Promise<boolean>;
  setActiveBooking: Dispatch<SetStateAction<ActiveBooking | null>>;
  submitBookingUtr: (bookingId: string, utrReference: string) => Promise<void>;
  markBookingRazorpayPaid: (bookingId: string, orderId: string, paymentId: string) => Promise<void>;
  approveDriverPayment: (bookingId: string) => Promise<void>;
  cancelBooking: () => void;
  completeRide: () => void;
  offerRide: (newRide: Omit<Ride, 'id' | 'driverName' | 'driverAvatar' | 'driverDept' | 'driverPhone' | 'rating' | 'verified' | 'availableSeats'>) => void;
  gatePasses: GatePass[];
  gateAuditLogs: GateAuditLog[];
  activeGatePass: GatePass | null;
  remainingDailyPasses: number;
  createGatePass: (reason: GatePassReason, parkingZone: string, vehiclePlate: string, gateId?: string) => GatePass | null;
  returnGatePass: (passId: string, proofPhoto?: string) => void;
  approveGateExit: (passId: string) => void;
  confirmGuardReturn: (passId: string) => void;
  refreshGateAuditLogs: (passCode?: string) => Promise<GateAuditLog[]>;
  buddies: Buddy[];
  toggleBuddyConnection: (buddyId: string) => void;
  sendMessageToBuddy: (buddyId: string, text: string, isQuickChip?: boolean) => void;
  isSosActive: boolean;
  sosTriggeredAt: number | null;
  triggerSos: () => void;
  cancelSos: () => void;
  leaderboard: LeaderboardUser[];
  toasts: ToastMessage[];
  addToast: (message: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
  fastForwardGatePassTo10s: () => void;
  simulateGateProximityDemo: () => void;
  resetAllDemoData: () => void;
  pulseMetrics: {
    activeRides: number;
    spareHelmetsReady: number;
    avgGateTurnaroundMins: number;
    totalCo2SavedKg: number;
  };
}

export const BuggyRideContext = createContext<BuggyRideContextType | undefined>(undefined);
