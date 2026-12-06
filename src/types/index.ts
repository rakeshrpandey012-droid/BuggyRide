export type ThemeMode = 'light' | 'dark' | 'system';

export type VehicleType = 'bike' | 'buggy' | 'car' | 'auto';

export type UserRole = 'commuter' | 'driver' | 'guard' | 'admin';

export type PaymentMethod = 'RAZORPAY' | 'UPI_DIRECT';
export type PaymentStatus = 'PENDING' | 'UTR_SUBMITTED' | 'PAID' | 'REFUNDED';
export type BookingStatus = 'RESERVED' | 'CONFIRMED' | 'BOARDED' | 'COMPLETED' | 'CANCELLED';

export type CampusConditionMode = 'clear' | 'rain' | 'exam';

export interface Ride {
  id: string;
  driverName: string;
  driverAvatar: string;
  driverDept: string; // e.g. "B.Tech CSE - 6th Sem"
  driverPhone: string;
  driverUpi?: string;
  rating: number;
  vehicleType: VehicleType;
  vehicleModel: string;
  vehiclePlate: string;
  from: string;
  to: string;
  departureTime: string;
  totalSeats: number;
  availableSeats: number;
  spareHelmetIncluded: boolean;
  pricePerSeat: number; // in INR
  verified: boolean;
  isCovered?: boolean;
  isExamPunctual?: boolean;
  notes?: string;
  repeatDays?: string[];
}

export interface RecurringCommute {
  id: string;
  from: string;
  to: string;
  departureTime: string;
  vehicleType: VehicleType;
  seats: number;
  pricePerSeat: number;
  spareHelmet: boolean;
  days: string[];
  active: boolean;
}

export interface ActiveBooking {
  bookingId: string;
  bookingCode?: string;
  rideId: string;
  driverName: string;
  driverDept: string;
  driverUpi?: string;
  vehicleModel: string;
  vehiclePlate: string;
  from: string;
  to: string;
  startOtp: string; // 4-digit
  seatsBooked: number;
  needsHelmet?: boolean;
  priceTotal: number;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  utrReference?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  bookingStatus?: BookingStatus;
  status: 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  bookedAt: string;
}

export interface DriverBookingRecord {
  id: string;
  bookingCode: string;
  rideId: string;
  driverName?: string;
  route: string;
  passengerName: string;
  passengerPhone?: string;
  seatsBooked: number;
  amountInr: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  utrReference?: string;
  pickupOtp: string;
  bookingStatus: BookingStatus;
  createdAt: string;
}

export type GatePassReason = 
  | 'Forgot Helmet on Bike'
  | 'Left Bag/Laptop in Parking'
  | 'Vehicle Document Check'
  | 'Emergency Item Retrieval'
  | 'Other';

export interface GatePass {
  id: string; // e.g. "GP-8492"
  studentRoll: string; // e.g. "21BCSE042"
  studentName: string;
  studentDept: string;
  studentPhone: string;
  reason: GatePassReason;
  parkingZone: string;
  gateId?: string;
  vehiclePlate: string;
  hasSpareHelmet: boolean;
  createdAt: number; // unix timestamp ms
  expiresAt: number; // unix timestamp ms (+15m)
  status: 'active' | 'overdue' | 'returned' | 'rejected';
  exitApprovedAt?: number;
  returnedAt?: number;
  turnaroundMinutes?: number;
  returnProofPhoto?: string;
  isEscalated?: boolean;
  verifiedByGuard?: string;
}

export interface GateAuditLog {
  id: string;
  passCode: string;
  action: string;
  actorRole: string;
  actorName: string;
  notes?: string;
  createdAt: number;
}

export interface BuddyMessage {
  id: string;
  sender: 'user' | 'buddy';
  text: string;
  timestamp: string;
  isQuickChip?: boolean;
}

export interface Buddy {
  id: string;
  name: string;
  roll: string;
  dept: string;
  avatar: string;
  rating: number;
  dailyRoute: string;
  hasExtraHelmet: boolean;
  isConnected: boolean;
  lastActive: string;
  messages: BuddyMessage[];
  // AI Compatibility Metrics
  matchPercentage?: number;
  matchBreakdown?: {
    routeOverlap: number; // 50%
    deptMatch: number; // 30%
    scheduleAndHelmet: number; // 20%
    reason: string;
  };
}

export interface LeaderboardUser {
  rank: number;
  name: string;
  roll: string;
  department: string;
  avatar: string;
  co2SavedKg: number;
  ecoPoints: number;
  onTimeGatePercent: number;
  ridesPooled: number;
  badge: string;
}

export interface UserProfile {
  name: string;
  roll: string;
  role?: UserRole;
  department: string;
  email: string;
  phone: string;
  avatar: string;
  trustRating: number;
  completedRides: number;
  onTimeGatePercent: number;
  vehicleModel: string;
  vehiclePlate: string;
  licenseNo?: string;
  defaultParkingZone: string;
  hasExtraHelmet: boolean;
  spareHelmetsCount?: number;
  upiId: string;
  isVerified?: boolean;
  emergencyContact: {
    name: string;
    phone: string;
    relation: string;
  };
}
