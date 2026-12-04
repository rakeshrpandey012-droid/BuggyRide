import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

export const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID?.trim() || '';
export const isRazorpayConfigured = Boolean(RAZORPAY_KEY_ID);
export const isRazorpayCheckoutAvailable =
  isRazorpayConfigured && isSupabaseConfigured && Boolean(supabase);

export function buildUpiIntentUri(params: {
  upiId: string;
  driverName: string;
  amountInr: number;
  bookingCode: string;
}): string {
  const pa = encodeURIComponent(params.upiId.trim());
  const pn = encodeURIComponent(params.driverName || 'BuggyRide Partner');
  const am = params.amountInr.toFixed(2);
  const tn = encodeURIComponent(params.bookingCode || 'BuggyRideSeat');
  return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&cu=INR&tn=${tn}`;
}

export function isValidUtr(utr: string): boolean {
  return /^[A-Za-z0-9]{12,22}$/.test(utr.trim());
}

export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if ((window as unknown as { Razorpay?: unknown }).Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function initiateRazorpayCheckout(params: {
  bookingId: string;
  bookingCode: string;
  passengerName: string;
  passengerEmail: string;
  passengerPhone: string;
  onSuccess: (orderId: string, paymentId: string) => void;
  onError: (message: string) => void;
}): Promise<void> {
  if (!isRazorpayConfigured) {
    params.onError('Razorpay key is not configured (VITE_RAZORPAY_KEY_ID). Use Direct UPI + UTR below.');
    return;
  }
  const supabaseClient = supabase;
  if (!supabaseClient || !isSupabaseConfigured) {
    params.onError(
      'Razorpay checkout requires configured Supabase order creation and verification. Use Direct UPI + UTR below.'
    );
    return;
  }
  if (!/^[0-9a-f-]{36}$/i.test(params.bookingId)) {
    params.onError('A valid cloud booking is required for Razorpay checkout.');
    return;
  }

  let orderId: string;
  let orderAmount: number;
  try {
    const { data, error } = await supabaseClient.functions.invoke(
      'create-razorpay-order',
      { body: { bookingId: params.bookingId } }
    );
    if (
      error ||
      typeof data?.id !== 'string' ||
      typeof data.amount !== 'number' ||
      data.amount <= 0 ||
      data.currency !== 'INR'
    ) {
      params.onError(error?.message || 'Unable to create Razorpay order.');
      return;
    }
    orderId = data.id;
    orderAmount = data.amount;
  } catch (error) {
    console.error('Razorpay order creation failed.', error);
    params.onError(
      error instanceof Error ? error.message : 'Unable to create Razorpay order.'
    );
    return;
  }

  const loaded = await loadRazorpayScript();
  if (!loaded) {
    params.onError('Unable to load Razorpay Checkout SDK.');
    return;
  }

  const RazorpayCtor = (
    window as unknown as {
      Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
    }
  ).Razorpay;
  if (!RazorpayCtor) {
    params.onError('Razorpay Checkout SDK did not initialize.');
    return;
  }

  try {
    const rzp = new RazorpayCtor({
      key: RAZORPAY_KEY_ID,
      amount: orderAmount,
      currency: 'INR',
      name: 'BuggyRide Mobility',
      description: `Seat Booking ${params.bookingCode}`,
      order_id: orderId,
      prefill: {
        name: params.passengerName,
        email: params.passengerEmail,
        contact: params.passengerPhone,
      },
      theme: { color: '#10B981' },
      handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        try {
          if (response.razorpay_order_id !== orderId) {
            params.onError('Razorpay returned a different payment order.');
            return;
          }
          const { data: verifyData, error: verifyError } =
            await supabaseClient.functions.invoke('verify-razorpay-payment', {
              body: { ...response, bookingId: params.bookingId },
            });
          if (verifyError || !verifyData?.verified) {
            params.onError(
              verifyError?.message || 'Payment verification failed.'
            );
            return;
          }
          params.onSuccess(response.razorpay_order_id || orderId, response.razorpay_payment_id);
        } catch (error) {
          console.error('Razorpay payment verification failed.', error);
          params.onError(
            error instanceof Error
              ? error.message
              : 'Unable to verify Razorpay payment.'
          );
        }
      }
    });

    rzp.open();
  } catch (error) {
    console.error('Razorpay checkout could not be opened.', error);
    params.onError(
      error instanceof Error ? error.message : 'Unable to open Razorpay Checkout.'
    );
  }
}
