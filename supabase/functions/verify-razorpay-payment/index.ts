import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import {
  getAuthenticatedUserId,
  getBookingPayment,
  updateBookingPayment,
} from '../_shared/bookingPayment.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function computeHmacSha256(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function constantTimeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: corsHeaders });
  }

  try {
    const keyId = Deno.env.get('RAZORPAY_KEY_ID');
    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET');
    if (!keyId || !keySecret) {
      return new Response(
        JSON.stringify({ verified: false, error: 'Razorpay credentials are not configured.' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const body: {
      bookingId?: unknown;
      razorpay_order_id?: unknown;
      razorpay_payment_id?: unknown;
      razorpay_signature?: unknown;
    } = await req.json();
    if (
      typeof body.bookingId !== 'string' ||
      !/^[0-9a-f-]{36}$/i.test(body.bookingId) ||
      typeof body.razorpay_order_id !== 'string' ||
      typeof body.razorpay_payment_id !== 'string' ||
      typeof body.razorpay_signature !== 'string'
    ) {
      return new Response(
        JSON.stringify({ verified: false, error: 'Invalid payment verification request.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const passengerId = await getAuthenticatedUserId(req);
    if (!passengerId) {
      return new Response(
        JSON.stringify({ verified: false, error: 'A valid signed-in passenger session is required.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const booking = await getBookingPayment(body.bookingId);
    if (
      !booking ||
      booking.passenger_id !== passengerId ||
      booking.razorpay_order_id !== body.razorpay_order_id
    ) {
      return new Response(
        JSON.stringify({ verified: false, error: 'Payment order does not belong to this booking.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const expected = await computeHmacSha256(
      keySecret,
      `${body.razorpay_order_id}|${body.razorpay_payment_id}`,
    );
    const verified = constantTimeEqual(expected, body.razorpay_signature);
    if (!verified) {
      return new Response(JSON.stringify({ verified: false }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (
      booking.payment_status === 'PAID' &&
      booking.razorpay_payment_id === body.razorpay_payment_id
    ) {
      return new Response(JSON.stringify({ verified: true }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (
      booking.payment_status !== 'PENDING' ||
      booking.status !== 'CONFIRMED' ||
      !['RESERVED', 'CONFIRMED'].includes(booking.booking_status) ||
      booking.completed_at !== null
    ) {
      return new Response(
        JSON.stringify({ verified: false, error: 'This booking is not awaiting payment.' }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const paymentResponse = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(body.razorpay_payment_id)}`,
      {
        headers: {
          Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}`,
        },
      },
    );
    const payment: {
      amount?: number;
      currency?: string;
      order_id?: string;
      status?: string;
    } = await paymentResponse.json();
    const amountInr = Number(booking.amount_inr ?? booking.fuel_share);
    if (
      !paymentResponse.ok ||
      payment.status !== 'captured' ||
      payment.order_id !== body.razorpay_order_id ||
      payment.currency !== 'INR' ||
      payment.amount !== Math.round(amountInr * 100)
    ) {
      return new Response(
        JSON.stringify({ verified: false, error: 'Razorpay payment is not captured for the expected amount.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const saved = await updateBookingPayment(
      booking.id,
      passengerId,
      {
        payment_status: 'eq.PENDING',
        status: 'eq.CONFIRMED',
        booking_status: 'in.(RESERVED,CONFIRMED)',
        completed_at: 'is.null',
        razorpay_order_id: `eq.${body.razorpay_order_id}`,
      },
      {
        payment_method: 'RAZORPAY',
        payment_status: 'PAID',
        razorpay_payment_id: body.razorpay_payment_id,
        booking_status: 'CONFIRMED',
      },
    );
    if (!saved) {
      return new Response(
        JSON.stringify({ verified: false, error: 'Booking payment state changed during verification.' }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    return new Response(JSON.stringify({ verified: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ verified: false, error: error instanceof Error ? error.message : 'Verification failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
