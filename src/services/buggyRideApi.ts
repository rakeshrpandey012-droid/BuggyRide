import type { RealtimeChannel } from '@supabase/supabase-js';
import type { ActiveBooking, GateAuditLog, GatePass, Ride, UserProfile } from '../types';
import { INITIAL_GATE_PASSES, INITIAL_RIDES } from '../data/seedData';
import { dataService } from './dataService';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

type RideRow = {
  id: string;
  driver_id: string;
  driver_name: string;
  driver_roll: string | null;
  driver_department: string | null;
  driver_avatar: string | null;
  driver_phone: string | null;
  driver_upi: string | null;
  origin: string;
  destination: string;
  departure_time: string;
  vehicle_type: Ride['vehicleType'];
  vehicle_model: string | null;
  vehicle_plate: string;
  seats_total: number;
  seats_available: number;
  spare_helmets: number;
  total_fuel_cost: number;
  price_per_seat: number | null;
  commute_mode: string;
  status: 'OPEN' | 'FULL' | 'COMPLETED';
  notes: string | null;
  is_covered: boolean;
  is_exam_punctual: boolean;
  rating: number;
  verified: boolean;
};

type GatePassRow = {
  id: string;
  pass_code: string;
  student_id: string;
  student_name: string;
  roll_no: string;
  vehicle_plate: string;
  reason: string;
  status: 'ACTIVE' | 'OUT' | 'RETURNED' | 'OVERDUE' | 'ESCALATED';
  issued_at: string;
  expires_at: string;
  exit_stamped_at: string | null;
  returned_at: string | null;
  overdue_reason: string | null;
  overdue_proof_url: string | null;
  lat: number | null;
  lng: number | null;
  parking_zone: string;
  gate_id: string | null;
  student_department: string;
  student_phone: string;
  has_spare_helmet: boolean;
  turnaround_minutes: number | null;
  is_escalated: boolean;
  verified_by_guard?: string | null;
};

type GateAuditLogRow = {
  id: string;
  pass_id: string | null;
  pass_code: string | null;
  action: string;
  actor_role: string | null;
  actor_name: string | null;
  notes: string | null;
  created_at: string;
};

type BookingResult = {
  booking_id: string;
  pickup_otp: string;
  fuel_share: number;
  seats_available: number;
  spare_helmets: number;
};

type BookingRow = {
  id: string;
  ride_id: string;
  passenger_name: string;
  passenger_roll: string;
  needs_helmet: boolean;
  pickup_otp: string;
  fuel_share: number;
  booking_code: string | null;
  payment_method: ActiveBooking['paymentMethod'];
  payment_status: ActiveBooking['paymentStatus'];
  utr_reference: string | null;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  booking_status: ActiveBooking['bookingStatus'];
  created_at: string;
};

type ApiSubscriptionHandlers = {
  onRides?: (rides: Ride[]) => void;
  onGatePasses?: (passes: GatePass[]) => void;
  onActiveBooking?: (booking: ActiveBooking | null) => void;
  onBuddyMessages?: (messages: BuddyMessageRow[]) => void;
  onSosAlerts?: (alerts: SosAlertRow[]) => void;
  onConnectionChange?: (connected: boolean) => void;
};

export type BuddyMessageRow = {
  id: string;
  thread_id: string;
  sender_id: string;
  sender_name: string;
  recipient_name: string;
  content: string;
  created_at: string;
};

export type SosAlertRow = {
  id: string;
  student_id: string;
  student_name: string;
  roll_no: string;
  lat: number | null;
  lng: number | null;
  status: 'ACTIVE' | 'RESOLVED';
  created_at: string;
};

const isOffline = (error: unknown) =>
  typeof navigator !== 'undefined' && !navigator.onLine ||
  error instanceof TypeError ||
  (error instanceof Error && /fetch|network|offline/i.test(error.message));

const isMissingRpcError = (message: string | undefined) =>
  Boolean(message && /function .* does not exist|could not find the function|schema cache/i.test(message));

const localRead = <T>(key: string, fallback: T): T => dataService.getItem(key, fallback);

const toGateAuditLog = (row: GateAuditLogRow): GateAuditLog => ({
  id: row.id,
  passCode: row.pass_code || '',
  action: row.action,
  actorRole: row.actor_role || 'system',
  actorName: row.actor_name || 'System',
  notes: row.notes || undefined,
  createdAt: new Date(row.created_at).getTime(),
});

const appendLocalAuditLog = (entry: Omit<GateAuditLog, 'id' | 'createdAt'>): GateAuditLog => {
  const existing = localRead<GateAuditLog[]>('buggyride_gate_audit_logs', []);
  const next: GateAuditLog = {
    ...entry,
    id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    createdAt: Date.now(),
  };
  dataService.setItem('buggyride_gate_audit_logs', [next, ...existing].slice(0, 100));
  return next;
};

const toRide = (row: RideRow): Ride => ({
  id: row.id,
  driverName: row.driver_name,
  driverAvatar: row.driver_avatar || '',
  driverDept: row.driver_department || '',
  driverPhone: row.driver_phone || '',
  driverUpi: row.driver_upi || undefined,
  rating: Number(row.rating),
  vehicleType: row.vehicle_type,
  vehicleModel: row.vehicle_model || row.vehicle_type,
  vehiclePlate: row.vehicle_plate,
  from: row.origin,
  to: row.destination,
  departureTime: row.departure_time,
  totalSeats: row.seats_total,
  availableSeats: row.seats_available,
  spareHelmetIncluded: row.spare_helmets > 0,
  pricePerSeat: Number(row.price_per_seat || 0),
  verified: row.verified,
  isCovered: row.is_covered,
  isExamPunctual: row.is_exam_punctual,
  notes: row.notes || undefined,
});

const toActiveBooking = (row: BookingRow, ride: Ride): ActiveBooking => ({
  bookingId: row.id,
  bookingCode: row.booking_code || undefined,
  rideId: row.ride_id,
  driverName: ride.driverName,
  driverDept: ride.driverDept,
  driverUpi: ride.driverUpi,
  vehicleModel: ride.vehicleModel,
  vehiclePlate: ride.vehiclePlate,
  from: ride.from,
  to: ride.to,
  startOtp: row.pickup_otp,
  seatsBooked: 1,
  needsHelmet: row.needs_helmet,
  priceTotal: Number(row.fuel_share),
  paymentMethod: row.payment_method,
  paymentStatus: row.payment_status,
  utrReference: row.utr_reference || undefined,
  razorpayOrderId: row.razorpay_order_id || undefined,
  razorpayPaymentId: row.razorpay_payment_id || undefined,
  bookingStatus: row.booking_status,
  status: 'confirmed',
  bookedAt: new Date(row.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
});

const toGatePass = (row: GatePassRow): GatePass => ({
  id: row.pass_code,
  studentRoll: row.roll_no,
  studentName: row.student_name,
  studentDept: row.student_department,
  studentPhone: row.student_phone,
  reason: row.reason as GatePass['reason'],
  parkingZone: row.parking_zone,
  gateId: row.gate_id || undefined,
  vehiclePlate: row.vehicle_plate,
  hasSpareHelmet: row.has_spare_helmet,
  createdAt: new Date(row.issued_at).getTime(),
  expiresAt: new Date(row.expires_at).getTime(),
  status: row.status === 'RETURNED' ? 'returned' : row.status === 'OVERDUE' || row.status === 'ESCALATED' ? 'overdue' : 'active',
  exitApprovedAt: row.exit_stamped_at ? new Date(row.exit_stamped_at).getTime() : undefined,
  returnedAt: row.returned_at ? new Date(row.returned_at).getTime() : undefined,
  turnaroundMinutes: row.turnaround_minutes ?? undefined,
  returnProofPhoto: row.overdue_proof_url || undefined,
  isEscalated: row.is_escalated || row.status === 'ESCALATED',
  verifiedByGuard: row.verified_by_guard || undefined,
});

const logCloudError = (operation: string, error: unknown) => {
  console.error(`BuggyRide ${operation} failed; preserving local demo data.`, error);
};

const hasCloudSession = async (): Promise<boolean> => {
  if (!supabase || !isSupabaseConfigured || (typeof navigator !== 'undefined' && !navigator.onLine)) return false;
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    if (isOffline(error)) return false;
    throw error;
  }
  return Boolean(data.session);
};

const runCloud = async <T>(
  operation: string,
  request: () => PromiseLike<{ data: T | null; error: { message: string } | null }>,
  fallback: () => T,
  allowNull = false,
): Promise<T> => {
  if (!supabase || !isSupabaseConfigured) return fallback();
  try {
    if (!(await hasCloudSession())) return fallback();
    const { data, error } = await request();
    if (error) throw new Error(error.message);
    if (data === null) {
      if (allowNull) return null as T;
      throw new Error(`${operation} returned no data`);
    }
    return data;
  } catch (error) {
    logCloudError(operation, error);
    if (isOffline(error)) return fallback();
    throw error;
  }
};

const mapGatePassPatch = (updates: Partial<GatePass>) => {
  const patch: Record<string, unknown> = {};
  if (updates.status !== undefined) {
    patch.status = updates.status === 'returned'
      ? 'RETURNED'
      : updates.isEscalated
        ? 'ESCALATED'
        : updates.status === 'overdue'
          ? 'OVERDUE'
          : 'OUT';
  }
  if (updates.expiresAt !== undefined) patch.expires_at = new Date(updates.expiresAt).toISOString();
  if (updates.exitApprovedAt !== undefined) patch.exit_stamped_at = new Date(updates.exitApprovedAt).toISOString();
  if (updates.returnedAt !== undefined) patch.returned_at = new Date(updates.returnedAt).toISOString();
  if (updates.returnProofPhoto !== undefined) patch.overdue_proof_url = updates.returnProofPhoto;
  if (updates.reason !== undefined) patch.overdue_reason = updates.reason;
  if (updates.turnaroundMinutes !== undefined) patch.turnaround_minutes = updates.turnaroundMinutes;
  if (updates.isEscalated !== undefined) patch.is_escalated = updates.isEscalated;
  return patch;
};

const getCoordinates = (): Promise<{ lat: number | null; lng: number | null }> =>
  new Promise(resolve => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve({ lat: null, lng: null });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      position => resolve({ lat: position.coords.latitude, lng: position.coords.longitude }),
      () => resolve({ lat: null, lng: null }),
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 30_000 },
    );
  });

const resolveAuthId = async (localId: string): Promise<string> => {
  if (!supabase || !isSupabaseConfigured || (typeof navigator !== 'undefined' && !navigator.onLine)) return localId;
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    if (isOffline(error)) return localId;
    if (/session/i.test(error.message)) return localId;
    throw error;
  }
  if (!data.user) return localId;
  return data.user.id;
};

export const buggyRideApi = {
  async fetchRides(): Promise<Ride[]> {
    if (!supabase || !isSupabaseConfigured) {
      return localRead('buggyride_rides', INITIAL_RIDES);
    }
    return runCloud(
      'fetch rides',
      async () => {
        const { data, error } = await supabase!.from('rides').select('*').order('created_at', { ascending: false });
        return { data: data?.map(row => toRide(row as RideRow)) ?? null, error };
      },
      () => localRead('buggyride_rides', INITIAL_RIDES),
    );
  },

  async createRide(ride: Ride, user: UserProfile): Promise<void> {
    const userId = await resolveAuthId(user.roll);
    const row = {
      id: ride.id,
      driver_id: userId,
      driver_name: user.name,
      driver_roll: user.roll,
      driver_department: user.department,
      driver_avatar: user.avatar,
      driver_phone: user.phone,
      driver_upi: user.upiId || null,
      origin: ride.from,
      destination: ride.to,
      departure_time: ride.departureTime,
      vehicle_type: ride.vehicleType,
      vehicle_model: ride.vehicleModel,
      vehicle_plate: ride.vehiclePlate,
      seats_total: ride.totalSeats,
      seats_available: ride.availableSeats,
      spare_helmets: ride.spareHelmetIncluded ? 1 : 0,
      total_fuel_cost: ride.pricePerSeat * ride.totalSeats,
      price_per_seat: ride.pricePerSeat,
      commute_mode: 'CAMPUS',
      status: ride.availableSeats === 0 ? 'FULL' : 'OPEN',
      notes: ride.notes || null,
      is_covered: Boolean(ride.isCovered),
      is_exam_punctual: Boolean(ride.isExamPunctual),
      rating: ride.rating,
      verified: ride.verified,
    };
    await runCloud(
      'create ride',
      async () => {
        const { error } = await supabase!.from('rides').insert(row);
        return { data: true, error };
      },
      () => {
        const rides = localRead('buggyride_rides', INITIAL_RIDES);
        dataService.setItem('buggyride_rides', [ride, ...rides.filter(item => item.id !== ride.id)]);
        return true;
      },
    );
  },

  async bookRide(rideId: string, passenger: UserProfile, needsHelmet: boolean): Promise<BookingResult | null> {
    if (!supabase || !isSupabaseConfigured) return null;
    if (!(await hasCloudSession())) return null;
    const passengerId = await resolveAuthId(passenger.roll);
    try {
      const { data, error } = await supabase.rpc('book_ride_seat', {
        p_ride_id: rideId,
        p_passenger_id: passengerId,
        p_passenger_name: passenger.name,
        p_passenger_roll: passenger.roll,
        p_needs_helmet: needsHelmet,
      });
      if (error) {
        if (isMissingRpcError(error.message) || isOffline(error)) {
          return null;
        }
        throw new Error(error.message);
      }
      if (!data) return null;
      const booking = data as Partial<BookingResult>;
      if (
        typeof booking.booking_id !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(booking.booking_id) ||
        typeof booking.pickup_otp !== 'string' ||
        !/^\d{4}$/.test(booking.pickup_otp) ||
        typeof booking.fuel_share !== 'number' ||
        !Number.isFinite(booking.fuel_share) ||
        booking.fuel_share < 0
      ) {
        throw new Error('Booking service returned an invalid reservation record.');
      }
      return booking as BookingResult;
    } catch (error) {
      logCloudError('book ride', error);
      if (isOffline(error)) return null;
      throw error;
    }
  },

  async fetchActiveBooking(): Promise<ActiveBooking | null> {
    return runCloud<ActiveBooking | null>(
      'fetch active booking',
      async () => {
        const { data: auth, error: authError } = await supabase!.auth.getUser();
        if (authError) return { data: null, error: authError };
        if (!auth.user) return { data: null, error: null };
        const { data: booking, error } = await supabase!
          .from('ride_bookings')
          .select('id, ride_id, passenger_name, passenger_roll, needs_helmet, pickup_otp, fuel_share, booking_code, payment_method, payment_status, utr_reference, razorpay_order_id, razorpay_payment_id, booking_status, created_at')
          .eq('passenger_id', auth.user.id)
          .eq('status', 'CONFIRMED')
          .is('completed_at', null)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        if (error || !booking) return { data: null, error };
        const { data: ride, error: rideError } = await supabase!.from('rides').select('*').eq('id', booking.ride_id).maybeSingle();
        if (rideError) return { data: null, error: rideError };
        if (!ride) return { data: null, error: null };
        const rideData = toRide(ride as RideRow);
        const row = booking as BookingRow;
        return { data: toActiveBooking(row, rideData), error: null };
      },
      () => localRead<ActiveBooking | null>('buggyride_active_booking', null),
      true,
    );
  },

  async fetchCompletedBookings(): Promise<ActiveBooking[]> {
    return runCloud(
      'fetch completed bookings',
      async () => {
        const { data: auth, error: authError } = await supabase!.auth.getUser();
        if (authError) return { data: null, error: authError };
        if (!auth.user) return { data: [], error: null };

        const { data, error } = await supabase!
          .from('ride_bookings')
          .select('id, ride_id, passenger_name, passenger_roll, needs_helmet, pickup_otp, fuel_share, booking_code, payment_method, payment_status, utr_reference, razorpay_order_id, razorpay_payment_id, booking_status, created_at')
          .eq('passenger_id', auth.user.id)
          .eq('status', 'CONFIRMED')
          .not('completed_at', 'is', null)
          .order('completed_at', { ascending: false })
          .limit(20);
        if (error) return { data: null, error };

        const bookings: (ActiveBooking | null)[] = await Promise.all(
          (data || []).map(async (item) => {
            const row = item as BookingRow;
            const { data: ride, error: rideError } = await supabase!
              .from('rides')
              .select('*')
              .eq('id', row.ride_id)
              .maybeSingle();
            if (rideError) throw new Error(rideError.message);
            return ride
              ? { ...toActiveBooking(row, toRide(ride as RideRow)), status: 'completed' as const }
              : null;
          })
        );
        return { data: bookings.filter((booking): booking is ActiveBooking => booking !== null), error: null };
      },
      () => localRead<ActiveBooking[]>('buggyride_completed_bookings', []),
    );
  },

  async cancelRideBooking(bookingId: string): Promise<void> {
    if (!supabase || !isSupabaseConfigured || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(bookingId)) return;
    if (!(await hasCloudSession())) return;
    await resolveAuthId('local-passenger');
    const { error } = await supabase.rpc('cancel_ride_booking', { p_booking_id: bookingId });
    if (error) {
      logCloudError('cancel ride booking', error);
      throw new Error(error.message);
    }
  },

  async completeRideBooking(bookingId: string): Promise<void> {
    if (!supabase || !isSupabaseConfigured || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(bookingId)) return;
    if (!(await hasCloudSession())) return;
    const { error } = await supabase.rpc('complete_ride_booking', { p_booking_id: bookingId });
    if (error) {
      logCloudError('complete ride booking', error);
      throw new Error(error.message);
    }
  },

  async fetchGatePasses(): Promise<GatePass[]> {
    if (!supabase || !isSupabaseConfigured) {
      return localRead('buggyride_gate_passes', INITIAL_GATE_PASSES);
    }
    return runCloud(
      'fetch gate passes',
      async () => {
        const { data, error } = await supabase!.from('gate_passes').select('*').order('issued_at', { ascending: false });
        return { data: data?.map(row => toGatePass(row as GatePassRow)) ?? null, error };
      },
      () => localRead('buggyride_gate_passes', INITIAL_GATE_PASSES),
    );
  },

  async createGatePass(pass: GatePass, studentId: string): Promise<GatePass | null> {
    const authId = await resolveAuthId(studentId);
    const coordinates = await getCoordinates();
    appendLocalAuditLog({
      passCode: pass.id,
      action: 'ISSUED',
      actorRole: 'student',
      actorName: pass.studentName,
      notes: `Issued 15-min pass for: ${pass.reason}`,
    });

    if (!supabase || !isSupabaseConfigured || !(await hasCloudSession())) {
      const passes = localRead('buggyride_gate_passes', INITIAL_GATE_PASSES);
      dataService.setItem('buggyride_gate_passes', [pass, ...passes.filter(item => item.id !== pass.id)]);
      return pass;
    }

    try {
      const { data, error } = await supabase.rpc('issue_gate_pass', {
        p_student_id: authId,
        p_student_name: pass.studentName,
        p_roll_no: pass.studentRoll,
        p_vehicle_plate: pass.vehiclePlate,
        p_reason: pass.reason,
        p_lat: coordinates.lat,
        p_lng: coordinates.lng,
        p_parking_zone: pass.parkingZone,
        p_gate_id: pass.gateId || 'GATE-1',
        p_student_department: pass.studentDept,
        p_student_phone: pass.studentPhone,
        p_has_spare_helmet: pass.hasSpareHelmet,
      });
      if (error) {
        if (isMissingRpcError(error.message) || isOffline(error)) {
          const passes = localRead('buggyride_gate_passes', INITIAL_GATE_PASSES);
          dataService.setItem('buggyride_gate_passes', [pass, ...passes.filter(item => item.id !== pass.id)]);
          return pass;
        }
        throw new Error(error.message);
      }
      return data ? toGatePass(data as GatePassRow) : pass;
    } catch (error) {
      logCloudError('create gate pass', error);
      if (isOffline(error)) return pass;
      throw error;
    }
  },

  async verifyGatePass(
    passCode: string,
    action: 'OUT' | 'RETURNED' | 'ESCALATED',
    guardName: string,
    notes?: string,
  ): Promise<GatePass | null> {
    appendLocalAuditLog({
      passCode,
      action,
      actorRole: 'guard',
      actorName: guardName,
      notes,
    });

    if (!supabase || !isSupabaseConfigured || !(await hasCloudSession())) {
      return null;
    }

    try {
      const { data, error } = await supabase.rpc('verify_gate_pass', {
        p_pass_code: passCode,
        p_action: action,
        p_guard_name: guardName,
        p_notes: notes ?? null,
      });
      if (error) {
        if (isMissingRpcError(error.message) || isOffline(error)) return null;
        throw new Error(error.message);
      }
      return data ? toGatePass(data as GatePassRow) : null;
    } catch (error) {
      logCloudError('verify gate pass', error);
      if (isOffline(error)) return null;
      throw error;
    }
  },

  async fetchGateAuditLogs(passCode?: string): Promise<GateAuditLog[]> {
    const localFallback = () => {
      const logs = localRead<GateAuditLog[]>('buggyride_gate_audit_logs', []);
      return passCode ? logs.filter(log => log.passCode === passCode) : logs;
    };

    if (!supabase || !isSupabaseConfigured) return localFallback();

    return runCloud(
      'fetch gate audit logs',
      async () => {
        let query = supabase!.from('gate_audit_logs').select('*').order('created_at', { ascending: false }).limit(50);
        if (passCode) query = query.eq('pass_code', passCode);
        const { data, error } = await query;
        return { data: data?.map(row => toGateAuditLog(row as GateAuditLogRow)) ?? null, error };
      },
      localFallback,
    );
  },

  async updateGatePass(passId: string, updates: Partial<GatePass>): Promise<void> {
    const patch = mapGatePassPatch(updates);
    await runCloud(
      'update gate pass',
      async () => {
        const { data, error } = await supabase!.from('gate_passes').update(patch).eq('pass_code', passId).select('id').maybeSingle();
        if (!error && !data) throw new Error(`Gate pass ${passId} was not found or is not accessible to this account.`);
        return { data: true, error };
      },
      () => {
        const passes = localRead('buggyride_gate_passes', INITIAL_GATE_PASSES);
        dataService.setItem('buggyride_gate_passes', passes.map(pass => pass.id === passId ? { ...pass, ...updates } : pass));
        return true;
      },
    );
  },

  async fetchBuddyMessages(): Promise<BuddyMessageRow[]> {
    return runCloud(
      'fetch buddy messages',
      () => supabase!.from('buddy_messages').select('*').order('created_at', { ascending: true }),
      () => localRead<BuddyMessageRow[]>('buggyride_api_buddy_messages', []),
    );
  },

  async sendBuddyMessage(
    threadId: string,
    senderId: string,
    senderName: string,
    recipientId: string,
    recipientName: string,
    content: string,
  ): Promise<void> {
    const authId = await resolveAuthId(senderId);
    if (!(await hasCloudSession())) {
      const localMessages = localRead<BuddyMessageRow[]>('buggyride_api_buddy_messages', []);
      dataService.setItem('buggyride_api_buddy_messages', [...localMessages, {
        id: `local-${Date.now()}`, thread_id: threadId, sender_id: authId, sender_name: senderName,
        recipient_name: recipientName, content, created_at: new Date().toISOString(),
      }]);
      return;
    }
    const { data: recipients, error: recipientError } = await supabase!.rpc(
      'resolve_campus_profile',
      { p_roll_no: recipientId },
    );
    if (recipientError) throw new Error(recipientError.message);
    const recipient = recipients?.[0] as { id: string } | undefined;
    if (!recipient) throw new Error(`No registered campus profile found for roll number ${recipientId}.`);
    const row = { thread_id: threadId, sender_id: authId, sender_name: senderName, recipient_id: recipient.id, recipient_name: recipientName, content };
    await runCloud(
      'send buddy message',
      async () => {
        const { error } = await supabase!.from('buddy_messages').insert(row);
        return { data: true, error };
      },
      () => {
        const messages = localRead<BuddyMessageRow[]>('buggyride_api_buddy_messages', []);
        dataService.setItem('buggyride_api_buddy_messages', [...messages, { ...row, id: `local-${Date.now()}`, created_at: new Date().toISOString() }]);
        return true;
      },
    );
  },

  async createSosAlert(student: UserProfile): Promise<void> {
    const authId = await resolveAuthId(student.roll);
    const coordinates = await getCoordinates();
    const row = { student_id: authId, student_name: student.name, roll_no: student.roll, ...coordinates };
    await runCloud(
      'create SOS alert',
      async () => {
        const { error } = await supabase!.from('sos_alerts').insert(row);
        return { data: true, error };
      },
      () => {
        const alerts = localRead<SosAlertRow[]>('buggyride_api_sos_alerts', []);
        dataService.setItem('buggyride_api_sos_alerts', [...alerts, { ...row, id: `local-${Date.now()}`, status: 'ACTIVE', created_at: new Date().toISOString() }]);
        return true;
      },
    );
  },

  async cancelSosAlert(studentId: string): Promise<void> {
    const authId = await resolveAuthId(studentId);
    await runCloud(
      'cancel SOS alert',
      async () => {
        const { error } = await supabase!.from('sos_alerts').update({ status: 'RESOLVED' }).eq('student_id', authId).eq('status', 'ACTIVE');
        return { data: true, error };
      },
      () => {
        const alerts = localRead<SosAlertRow[]>('buggyride_api_sos_alerts', []);
        dataService.setItem('buggyride_api_sos_alerts', alerts.map(alert => alert.student_id === studentId ? { ...alert, status: 'RESOLVED' } : alert));
        return true;
      },
    );
  },

  async fetchActiveSosAlerts(): Promise<SosAlertRow[]> {
    return runCloud(
      'fetch SOS alerts',
      () => supabase!.from('sos_alerts').select('*').eq('status', 'ACTIVE').order('created_at', { ascending: false }),
      () => localRead<SosAlertRow[]>('buggyride_api_sos_alerts', []).filter(alert => alert.status === 'ACTIVE'),
    );
  },

  subscribeToLiveData(handlers: ApiSubscriptionHandlers): () => void {
    if (!supabase || !isSupabaseConfigured) {
      handlers.onConnectionChange?.(false);
      return () => undefined;
    }

    let active = true;
    const channel: RealtimeChannel = supabase
      .channel('buggyride-live-data')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rides' }, () => {
        void this.fetchRides().then(rows => handlers.onRides?.(rows)).catch(error => logCloudError('receive ride updates', error));
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gate_passes' }, () => {
        void this.fetchGatePasses().then(rows => handlers.onGatePasses?.(rows)).catch(error => logCloudError('receive gate-pass updates', error));
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ride_bookings' }, () => {
        void this.fetchActiveBooking().then(booking => handlers.onActiveBooking?.(booking)).catch(error => logCloudError('receive booking updates', error));
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'buddy_messages' }, () => {
        void this.fetchBuddyMessages().then(rows => handlers.onBuddyMessages?.(rows)).catch(error => logCloudError('receive buddy messages', error));
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sos_alerts' }, () => {
        void this.fetchActiveSosAlerts().then(rows => handlers.onSosAlerts?.(rows)).catch(error => logCloudError('receive SOS updates', error));
      })
      .subscribe(status => {
        if (active) handlers.onConnectionChange?.(status === 'SUBSCRIBED');
      });

    return () => {
      active = false;
      void supabase?.removeChannel(channel);
    };
  },
};

export { isSupabaseConfigured };
