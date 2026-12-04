import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

export const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID?.trim() || '';
export const isRazorpayConfigured = Boolean(RAZORPAY_KEY_ID);

export function buildUpiIntentUri(params: {
  upiId: string;
  driverName: string;
  amountInr: number;
  bookingCode: string;
}): string {
  const pa = encodeURIComponent(params.upiId || 'buggyride@upi');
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
  amountInr: number;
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

  const loaded = await loadRazorpayScript();
  if (!loaded) {
    params.onError('Unable to load Razorpay Checkout SDK.');
    return;
  }

  let orderId = `order_${Date.now()}`;
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase.functions.invoke('create-razorpay-order', {
      body: { amountInr: params.amountInr, bookingCode: params.bookingCode },
    });
    if (error || !data?.id) {
      params.onError(error?.message || 'Unable to create Razorpay order.');
      return;
    }
    orderId = data.id;
  }

  const RazorpayCtor = (window as unknown as { Razorpay: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay;
  const rzp = new RazorpayCtor({
    key: RAZORPAY_KEY_ID,
    amount: Math.round(params.amountInr * 100),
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
      if (supabase && isSupabaseConfigured) {
        const { data: verifyData, error: verifyError } = await supabase.functions.invoke('verify-razorpay-payment', {
          body: response,
        });
        if (verifyError || !verifyData?.verified) {
          params.onError('Payment signature verification failed.');
          return;
        }
      }
      params.onSuccess(response.razorpay_order_id || orderId, response.razorpay_payment_id);
    },
  });

  rzp.open();
}
