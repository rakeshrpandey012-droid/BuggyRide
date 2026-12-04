export type BookingPaymentRow = {
  id: string;
  passenger_id: string;
  fuel_share: number | string;
  amount_inr: number | string | null;
  payment_status: string;
  booking_status: string;
  status: string;
  completed_at: string | null;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
};

function getSupabaseConfig() {
  const url = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !anonKey || !serviceRoleKey) {
    throw new Error('Supabase payment service credentials are not configured.');
  }
  return { url, anonKey, serviceRoleKey };
}

export async function getAuthenticatedUserId(req: Request): Promise<string | null> {
  const authorization = req.headers.get('Authorization');
  if (!authorization) return null;

  const { url, anonKey } = getSupabaseConfig();
  const response = await fetch(new URL('/auth/v1/user', url), {
    headers: { apikey: anonKey, Authorization: authorization },
  });
  if (!response.ok) return null;

  const user: { id?: unknown } = await response.json();
  return typeof user.id === 'string' ? user.id : null;
}

export async function getBookingPayment(
  bookingId: string
): Promise<BookingPaymentRow | null> {
  const { url, serviceRoleKey } = getSupabaseConfig();
  const endpoint = new URL('/rest/v1/ride_bookings', url);
  endpoint.searchParams.set('id', `eq.${bookingId}`);
  endpoint.searchParams.set(
    'select',
    'id,passenger_id,fuel_share,amount_inr,payment_status,booking_status,status,completed_at,razorpay_order_id,razorpay_payment_id'
  );
  const response = await fetch(endpoint, {
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
    },
  });
  if (!response.ok) throw new Error('Unable to load the ride booking.');

  const bookings: BookingPaymentRow[] = await response.json();
  return bookings[0] ?? null;
}

export async function updateBookingPayment(
  bookingId: string,
  passengerId: string,
  filters: Record<string, string>,
  updates: Record<string, unknown>
): Promise<boolean> {
  const { url, serviceRoleKey } = getSupabaseConfig();
  const endpoint = new URL('/rest/v1/ride_bookings', url);
  endpoint.searchParams.set('id', `eq.${bookingId}`);
  endpoint.searchParams.set('passenger_id', `eq.${passengerId}`);
  Object.entries(filters).forEach(([key, value]) => {
    endpoint.searchParams.set(key, value);
  });

  const response = await fetch(endpoint, {
    method: 'PATCH',
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error('Unable to update the ride payment.');

  const updatedRows: unknown[] = await response.json();
  return updatedRows.length > 0;
}
