import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  CheckCircle2,
  CreditCard,
  ExternalLink,
  IndianRupee,
  Printer,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type { ActiveBooking, UserProfile } from '../types';
import {
  buildUpiIntentUri,
  initiateRazorpayCheckout,
  isRazorpayCheckoutAvailable,
  isRazorpayConfigured,
  isValidUtr,
} from '../services/paymentService';
import { useBuggyRide } from '../context/useBuggyRide';
import { isDemoModeEnabled } from '../utils/demoMode';

interface BookingCheckoutModalProps {
  booking: ActiveBooking | null;
  user: UserProfile;
  isOpen: boolean;
  onClose: () => void;
}

export const BookingCheckoutModal: React.FC<BookingCheckoutModalProps> = ({
  booking,
  user,
  isOpen,
  onClose,
}) => {
  const {
    submitBookingUtr,
    markBookingRazorpayPaid,
    addToast,
    hasCloudSession,
  } = useBuggyRide();
  const [utrInput, setUtrInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen || !booking) return null;

  const showDemoHelper = isDemoModeEnabled();
  const bookingCode = booking.bookingCode || booking.bookingId;
  const hasCloudBooking =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      booking.bookingId
    );
  const canUseRazorpay =
    isRazorpayCheckoutAvailable && hasCloudSession && hasCloudBooking;

  const effectiveDriverUpi =
    booking.driverUpi?.trim() ||
    (showDemoHelper ? 'buggyride.campus@okicici' : '');
  const upiUri = effectiveDriverUpi
    ? buildUpiIntentUri({
        upiId: effectiveDriverUpi,
        driverName: booking.driverName,
        amountInr: booking.priceTotal,
        bookingCode,
      })
    : null;

  const isPaid = booking.paymentStatus === 'PAID';
  const isUtrSubmitted = booking.paymentStatus === 'UTR_SUBMITTED';

  const handleUtrSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidUtr(utrInput)) {
      addToast('Enter a valid 12-digit UPI UTR Transaction ID.', 'warning');
      return;
    }
    setIsProcessing(true);
    try {
      await submitBookingUtr(booking.bookingId, utrInput.trim().toUpperCase());
      setUtrInput('');
    } catch (error) {
      console.error('UPI reference submission failed.', error);
      addToast(
        error instanceof Error ? error.message : 'Unable to submit the UPI reference.',
        'error'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRazorpay = async () => {
    if (!canUseRazorpay) {
      addToast(
        'Razorpay online gateway requires a signed-in cloud booking. Use Direct UPI + UTR below.',
        'warning'
      );
      return;
    }
    setIsProcessing(true);
    try {
      await initiateRazorpayCheckout({
        bookingId: booking.bookingId,
        bookingCode,
        passengerName: user.name,
        passengerEmail: user.email,
        passengerPhone: user.phone,
        onSuccess: (orderId, paymentId) => {
          void markBookingRazorpayPaid(booking.bookingId, orderId, paymentId);
          setIsProcessing(false);
        },
        onError: (msg) => {
          addToast(msg, 'warning');
          setIsProcessing(false);
        },
      });
    } catch (error) {
      console.error('Razorpay checkout failed.', error);
      addToast(
        error instanceof Error ? error.message : 'Razorpay checkout failed.',
        'error'
      );
      setIsProcessing(false);
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/75 p-4 backdrop-blur-md animate-fade-in"
    >
      <div className="relative my-auto max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[2rem] border border-slate-200/80 bg-white/95 p-6 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-[#0B1120]/95 animate-modal-in space-y-5">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-4 dark:border-white/10">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-500">
              <IndianRupee className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                {isPaid ? 'Digital Booking Receipt' : 'Secure Ride Checkout'}
              </h3>
              <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {bookingCode} &bull; {booking.from} → {booking.to}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout modal"
            className="cursor-pointer rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Digital Fare Receipt when PAID or UTR_SUBMITTED */}
        {(isPaid || isUtrSubmitted) && (
          <div className="space-y-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                {isPaid ? 'Payment Verified (PAID)' : 'UTR Submitted — Pending Driver Approval'}
              </span>
              <span className="font-mono text-sm font-extrabold text-slate-900 dark:text-white">
                ₹{booking.priceTotal}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 border-t border-emerald-500/20 pt-2.5 text-[11px]">
              <div>
                <span className="block text-slate-500 dark:text-slate-400">Passenger</span>
                <strong className="text-slate-900 dark:text-white">{user.name}</strong>
              </div>
              <div>
                <span className="block text-slate-500 dark:text-slate-400">Driver &amp; Plate</span>
                <strong className="font-mono text-slate-900 dark:text-white">
                  {booking.driverName} ({booking.vehiclePlate})
                </strong>
              </div>
              <div>
                <span className="block text-slate-500 dark:text-slate-400">Payment Ref / UTR</span>
                <strong className="font-mono text-slate-900 dark:text-white">
                  {booking.razorpayPaymentId || booking.utrReference || 'PENDING'}
                </strong>
              </div>
              <div>
                <span className="block text-slate-500 dark:text-slate-400">Booked At</span>
                <strong className="text-slate-900 dark:text-white">{booking.bookedAt}</strong>
              </div>
            </div>

            {isPaid ? (
              <div className="rounded-xl border border-emerald-400/40 bg-white p-3.5 text-center dark:bg-[#090D16]">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                  4-Digit Boarding OTP Unlocked
                </span>
                <span className="mt-1 block font-mono text-3xl font-extrabold tracking-[0.25em] text-slate-900 dark:text-white">
                  {booking.startOtp}
                </span>
              </div>
            ) : (
              <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                Driver will verify your UTR in their Earnings Drawer to unlock your 4-digit boarding OTP.
              </p>
            )}

            <button
              type="button"
              onClick={handlePrintReceipt}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white transition-colors hover:bg-slate-800 dark:bg-white/10 dark:hover:bg-white/15"
            >
              <Printer className="h-4 w-4" />
              <span>Download / Print Receipt</span>
            </button>
          </div>
        )}

        {/* Payment Methods (when not yet PAID) */}
        {!isPaid && (
          <div className="space-y-4">
            {/* Option A: Instant Razorpay Checkout */}
            <div className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-[#FAF7F0] p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <CreditCard className="h-4 w-4 text-emerald-500" />
                  Option A: Instant Online Checkout (Razorpay)
                </span>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  {canUseRazorpay
                    ? 'Ready'
                    : isRazorpayConfigured
                      ? 'Cloud Sign-In Needed'
                      : 'Optional'}
                </span>
              </div>
              <button
                type="button"
                disabled={isProcessing || !canUseRazorpay}
                onClick={handleRazorpay}
                className="btn-shimmer w-full cursor-pointer rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-sm transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isProcessing
                  ? 'Processing...'
                  : canUseRazorpay
                    ? `Pay ₹${booking.priceTotal} via Razorpay (Cards / UPI / NetBanking)`
                    : 'Use Direct UPI + UTR below for instant zero-fee fuel split'}
              </button>
            </div>

            {/* Option B: Direct Verified UPI Intent + UTR */}
            <div className="space-y-3 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <ShieldCheck className="h-4 w-4 text-amber-500" />
                  Option B: Direct UPI + UTR (0% Fee)
                </span>
                <span className="font-mono text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                  ₹{booking.priceTotal}
                </span>
              </div>

              {effectiveDriverUpi && upiUri ? (
                <>
                  <div className="flex flex-col items-center gap-4 sm:flex-row">
                    <div className="shrink-0 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs">
                      <QRCodeSVG
                        value={upiUri}
                        size={116}
                        level="M"
                        bgColor="#FFFFFF"
                        fgColor="#0F172A"
                      />
                    </div>
                    <div className="flex-1 space-y-2 text-xs">
                      <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                        Scan with GPay, PhonePe, or Paytm to pay{' '}
                        <strong className="font-mono text-slate-900 dark:text-white">
                          {effectiveDriverUpi}
                        </strong>
                        , then enter your 12-digit UTR below.
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={upiUri}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-[11px] font-extrabold text-slate-950 transition-colors hover:bg-amber-400"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Open UPI App</span>
                        </a>
                        {showDemoHelper && (
                          <button
                            type="button"
                            onClick={() => setUtrInput('432198765432')}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[11px] font-bold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                          >
                            <Sparkles className="h-3 w-3" />
                            <span>Fill Sample UTR</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleUtrSubmit} className="flex gap-2 pt-1">
                    <input
                      type="text"
                      required
                      maxLength={22}
                      value={utrInput}
                      onChange={(e) => setUtrInput(e.target.value)}
                      placeholder="Enter 12-digit UPI UTR (e.g. 432198765432)"
                      className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-white/10 dark:bg-[#090D16] dark:text-white"
                    />
                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="shrink-0 cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-slate-800 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                    >
                      Submit UTR
                    </button>
                  </form>
                </>
              ) : (
                <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-200">
                  This ride partner has not configured a UPI ID in their profile yet. Ask the driver to add their UPI ID in Profile Settings.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};