import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-razorpay-signature',
};

async function computeHmacSha256(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function constantTimeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let i = 0; i < left.length; i += 1) {
    difference |= left.charCodeAt(i) ^ right.charCodeAt(i);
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
    const webhookSecret = Deno.env.get('RAZORPAY_WEBHOOK_SECRET');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!webhookSecret || !supabaseUrl || !serviceRoleKey) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Webhook or Supabase secrets not configured.' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const signature = req.headers.get('x-razorpay-signature') || '';
    const rawBody = await req.text();
    const expectedSignature = await computeHmacSha256(webhookSecret, rawBody);

    if (!signature || !constantTimeEqual(signature.toLowerCase(), expectedSignature.toLowerCase())) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Invalid Razorpay webhook signature.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const event = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            notes?: Record<string, string>;
          };
        };
      };
    };

    if (event.event !== 'payment.captured') {
      return new Response(
        JSON.stringify({ ok: true, ignored: event.event || 'unknown' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const payment = event.payload?.payment?.entity;
    const paymentId = payment?.id;
    const orderId = payment?.order_id;
    const bookingId = payment?.notes?.bookingId;

    if (!paymentId || (!orderId && !bookingId)) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Missing payment/order identifiers.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const endpoint = new URL('/rest/v1/ride_bookings', supabaseUrl);
    if (bookingId && /^[0-9a-f-]{36}$/i.test(bookingId)) {
      endpoint.searchParams.set('id', `eq.${bookingId}`);
    } else if (orderId) {
      endpoint.searchParams.set('razorpay_order_id', `eq.${orderId}`);
    }

    const res = await fetch(endpoint, {
      method: 'PATCH',
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        payment_status: 'PAID',
        booking_status: 'CONFIRMED',
        payment_method: 'RAZORPAY',
        razorpay_payment_id: paymentId,
        ...(orderId ? { razorpay_order_id: orderId } : {}),
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return new Response(
        JSON.stringify({ ok: false, error: errText || 'Failed to update booking.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ ok: true, paymentId, orderId }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: error instanceof Error ? error.message : 'Webhook processing failed.',
      }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
