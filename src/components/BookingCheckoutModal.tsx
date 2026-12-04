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
  const { submitBookingUtr, markBookingRazorpayPaid, addToast } = useBuggyRide();
  const [utrInput, setUtrInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen || !booking) return null;

  const bookingCode = booking.bookingCode || booking.bookingId;
  const driverUpi = booking.driverUpi?.trim();
  const upiUri = driverUpi
    ? buildUpiIntentUri({
        upiId: driverUpi,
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/65 backdrop-blur-sm animate-fade-in"
    >
      <div className="bg-white/95 dark:bg-[#111827]/95 backdrop-blur-xl border border-[#E2E8F0] dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative animate-modal-in max-h-[90vh] overflow-y-auto space-y-5 my-auto">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600">
              <IndianRupee className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-display font-bold text-base text-gray-900 dark:text-white">
                {isPaid ? 'Digital Booking Receipt' : 'Secure Ride Checkout'}
              </h3>
              <p className="text-[11px] font-mono text-gray-500 dark:text-gray-400">
                {bookingCode} &bull; {booking.from} → {booking.to}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Digital Fare Receipt when PAID or UTR_SUBMITTED */}
        {(isPaid || isUtrSubmitted) && (
          <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                {isPaid ? 'Payment Verified (PAID)' : 'UTR Submitted — Pending Driver Approval'}
              </span>
              <span className="font-mono font-bold text-gray-900 dark:text-white">₹{booking.priceTotal}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-emerald-200/70 dark:border-emerald-800/50">
              <div>
                <span className="text-gray-400 block">Passenger</span>
                <strong className="text-gray-900 dark:text-white">{user.name}</strong>
              </div>
              <div>
                <span className="text-gray-400 block">Driver &amp; Plate</span>
                <strong className="text-gray-900 dark:text-white font-mono">
                  {booking.driverName} ({booking.vehiclePlate})
                </strong>
              </div>
              <div>
                <span className="text-gray-400 block">Payment Ref / UTR</span>
                <strong className="font-mono text-gray-900 dark:text-white">
                  {booking.razorpayPaymentId || booking.utrReference || 'PENDING'}
                </strong>
              </div>
              <div>
                <span className="text-gray-400 block">Booked At</span>
                <strong className="text-gray-900 dark:text-white">{booking.bookedAt}</strong>
              </div>
            </div>

            {isPaid ? (
              <div className="p-3 rounded-xl bg-white dark:bg-[#090D16] border border-emerald-300 dark:border-emerald-700 text-center">
                <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 block">
                  4-Digit Boarding OTP Unlocked
                </span>
                <span className="font-mono text-2xl font-extrabold tracking-widest text-gray-900 dark:text-white">
                  {booking.startOtp}
                </span>
              </div>
            ) : (
              <p className="text-[11px] text-amber-700 dark:text-amber-300 font-medium">
                Driver will verify your UTR in their Earnings Drawer to unlock your 4-digit boarding OTP.
              </p>
            )}

            <button
              type="button"
              onClick={handlePrintReceipt}
              className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Download / Print Receipt</span>
            </button>
          </div>
        )}

        {/* Payment Methods (when not yet PAID) */}
        {!isPaid && (
          <div className="space-y-4">
            {/* Option A: Instant Razorpay Checkout */}
            <div className="p-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-900/60 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-gray-900 dark:text-white flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-emerald-600" />
                  Option A: Instant Online Checkout (Razorpay)
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold">
                  {isRazorpayCheckoutAvailable
                    ? 'Configured'
                    : isRazorpayConfigured
                      ? 'Backend Required'
                      : 'Key Required'}
                </span>
              </div>
              <button
                type="button"
                disabled={isProcessing || !isRazorpayCheckoutAvailable}
                onClick={handleRazorpay}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs shadow-sm cursor-pointer"
              >
                {isProcessing
                  ? 'Processing...'
                  : isRazorpayCheckoutAvailable
                    ? `Pay ₹${booking.priceTotal} via Razorpay (Cards / UPI / NetBanking)`
                    : isRazorpayConfigured
                      ? 'Razorpay requires configured Supabase payment functions'
                      : 'Razorpay key required; use Direct UPI if available'}
              </button>
            </div>

            {/* Option B: Direct Verified UPI Intent + UTR */}
            <div className="p-4 rounded-2xl border border-amber-300/60 dark:border-amber-800/60 bg-amber-50/40 dark:bg-amber-950/20 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-gray-900 dark:text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-600" />
                  Option B: Direct UPI + UTR (0% Fee)
                </span>
                <span className="font-mono font-extrabold text-sm text-emerald-600 dark:text-emerald-400">
                  ₹{booking.priceTotal}
                </span>
              </div>

              {driverUpi && upiUri ? (
                <>
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <div className="bg-white p-2.5 rounded-xl border border-gray-200 shrink-0">
                      <QRCodeSVG value={upiUri} size={116} level="M" bgColor="#FFFFFF" fgColor="#0F172A" />
                    </div>
                    <div className="space-y-2 text-xs flex-1">
                      <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                        Scan with GPay, PhonePe, or Paytm to pay <strong className="font-mono">{driverUpi}</strong>, then enter your 12-digit UTR below.
                      </p>
                      <a
                        href={upiUri}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-[11px]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open UPI App</span>
                      </a>
                    </div>
                  </div>

                  <form onSubmit={handleUtrSubmit} className="flex gap-2 pt-1">
                    <input
                      type="text"
                      required
                      value={utrInput}
                      onChange={e => setUtrInput(e.target.value)}
                      placeholder="Enter 12-digit UPI UTR (e.g. 432198765432)"
                      className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-xs font-mono text-gray-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer shrink-0"
                    >
                      Submit UTR
                    </button>
                  </form>
                </>
              ) : (
                <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-200">
                  Direct UPI is unavailable because this ride partner has not configured a UPI ID. Use Razorpay checkout instead.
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
