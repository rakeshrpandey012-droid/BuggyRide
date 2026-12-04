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
        JSON.stringify({ error: 'Razorpay credentials not configured on Supabase Edge Function.' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const body: { bookingId?: unknown } = await req.json();
    if (
      typeof body.bookingId !== 'string' ||
      !/^[0-9a-f-]{36}$/i.test(body.bookingId)
    ) {
      return new Response(
        JSON.stringify({ error: 'A valid booking ID is required.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const passengerId = await getAuthenticatedUserId(req);
    if (!passengerId) {
      return new Response(
        JSON.stringify({ error: 'A valid signed-in passenger session is required.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const booking = await getBookingPayment(body.bookingId);
    if (!booking || booking.passenger_id !== passengerId) {
      return new Response(
        JSON.stringify({ error: 'Booking not found for the signed-in passenger.' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }
    if (
      booking.status !== 'CONFIRMED' ||
      !['RESERVED', 'CONFIRMED'].includes(booking.booking_status) ||
      booking.completed_at !== null ||
      booking.payment_status !== 'PENDING'
    ) {
      return new Response(
        JSON.stringify({ error: 'This booking is not awaiting payment.' }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const amountInr = Number(booking.amount_inr ?? booking.fuel_share);
    if (!Number.isFinite(amountInr) || amountInr <= 0) {
      return new Response(
        JSON.stringify({ error: 'The booking has no valid payable fare.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }
    const amountPaise = Math.round(amountInr * 100);
    if (amountPaise < 100) {
      return new Response(
        JSON.stringify({ error: 'The booking fare is below Razorpay’s minimum charge.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const authHeader = 'Basic ' + btoa(`${keyId}:${keySecret}`);
    if (booking.razorpay_order_id) {
      const existingOrderResponse = await fetch(
        `https://api.razorpay.com/v1/orders/${encodeURIComponent(booking.razorpay_order_id)}`,
        { headers: { Authorization: authHeader } },
      );
      const existingOrder = await existingOrderResponse.json();
      if (
        existingOrderResponse.ok &&
        ['created', 'attempted'].includes(existingOrder.status) &&
        existingOrder.amount === amountPaise &&
        existingOrder.currency === 'INR'
      ) {
        return new Response(JSON.stringify({
          id: existingOrder.id,
          amount: existingOrder.amount,
          currency: existingOrder.currency,
        }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      return new Response(
        JSON.stringify({ error: 'This booking already has a payment attempt that cannot be reused.' }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const orderRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: `BR-${booking.id}`,
        notes: { platform: 'BuggyRide', bookingId: booking.id },
      }),
    });

    const orderData = await orderRes.json();
    if (
      !orderRes.ok ||
      typeof orderData?.id !== 'string' ||
      typeof orderData?.amount !== 'number' ||
      orderData.currency !== 'INR'
    ) {
      return new Response(JSON.stringify({ error: orderData?.error?.description || 'Failed to create Razorpay order' }), {
        status: orderRes.ok ? 502 : orderRes.status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const saved = await updateBookingPayment(
      booking.id,
      passengerId,
      {
        payment_status: 'eq.PENDING',
        status: 'eq.CONFIRMED',
        booking_status: 'in.(RESERVED,CONFIRMED)',
        completed_at: 'is.null',
        razorpay_order_id: 'is.null',
      },
      {
        amount_inr: amountInr,
        payment_method: 'RAZORPAY',
        razorpay_order_id: orderData.id,
      },
    );
    if (!saved) {
      return new Response(
        JSON.stringify({ error: 'Booking changed before the payment order could be saved.' }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    return new Response(JSON.stringify({
      id: orderData.id,
      amount: orderData.amount,
      currency: orderData.currency,
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unexpected server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
