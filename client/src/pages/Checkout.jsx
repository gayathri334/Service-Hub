import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import {
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Receipt,
  Lock,
  Wallet
} from 'lucide-react';

export default function Checkout() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [checkoutData, setCheckoutData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('RAZORPAY');
  const [processing, setProcessing] = useState(false);
  const [paidSuccess, setPaidSuccess] = useState(false);
  const [receiptData, setReceiptData] = useState(null);

  useEffect(() => {
    axios.post('/api/payments/checkout-session', { bookingId })
      .then(res => {
        if (res.data.success) {
          setCheckoutData(res.data.checkout);
          if (res.data.checkout.paymentStatus === 'PAID') {
            setPaidSuccess(true);
          }
        }
      })
      .catch(err => {
        console.error('Checkout error:', err);
      })
      .finally(() => setLoading(false));
  }, [bookingId]);

  const handlePay = async (e) => {
    e.preventDefault();
    setProcessing(true);

    try {
      // Simulate realistic payment gateway processing delay
      await new Promise(r => setTimeout(r, 1200));

      const res = await axios.post('/api/payments/verify', {
        bookingId,
        paymentMethod,
        transactionId: `pay_${paymentMethod.toLowerCase()}_${Date.now()}`
      });

      if (res.data.success) {
        setPaidSuccess(true);
        setReceiptData(res.data.payment);
      }
    } catch (err) {
      alert('Payment processing failed. Please retry or pick another method.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!checkoutData) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <h2 className="text-lg font-bold text-slate-800">Checkout session not found</h2>
        <Link to="/customer/dashboard" className="mt-4 px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold">
          View Bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        
        {paidSuccess ? (
          /* Payment Success Receipt Screen */
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl text-center space-y-5 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <h1 className="text-2xl font-black text-slate-900">Payment Confirmed!</h1>
              <p className="text-xs text-slate-500">
                Your booking <strong className="text-slate-800">#{checkoutData.bookingNumber}</strong> has been confirmed with {checkoutData.providerName}.
              </p>
            </div>

            {/* Receipt Summary Box */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-xs space-y-2.5 text-left">
              <div className="flex justify-between">
                <span className="text-slate-500">Service</span>
                <span className="font-bold text-slate-900">{checkoutData.serviceName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Paid</span>
                <span className="font-extrabold text-slate-900">₹{checkoutData.totalAmount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Gateway</span>
                <span className="font-semibold text-brand-600">{paymentMethod} Verified</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Transaction ID</span>
                <span className="font-mono text-slate-700">{receiptData?.transactionId || `pay_rzp_${Date.now()}`}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-3">
              <Link
                to="/customer/dashboard"
                className="flex-1 py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
              >
                Track Booking Status
              </Link>
              <Link
                to="/"
                className="flex-1 py-3.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl transition-colors"
              >
                Back to Homepage
              </Link>
            </div>
          </div>
        ) : (
          /* Payment Processing Screen */
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600">Secure Payment</span>
                <h1 className="text-xl font-black text-slate-900">Complete Your Booking</h1>
                <p className="text-xs text-slate-500">Booking #{checkoutData.bookingNumber}</p>
              </div>
              <Lock className="w-5 h-5 text-slate-400" />
            </div>

            {/* Price breakdown */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">{checkoutData.serviceName}</span>
                <span className="font-semibold text-slate-900">₹{checkoutData.basePrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Platform Convenience Fee</span>
                <span className="font-semibold text-slate-900">₹{checkoutData.convenienceFee.toFixed(2)}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold">
                <span className="text-slate-900">Total Amount Due</span>
                <span className="text-brand-600 font-black">₹{checkoutData.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                Select Payment Method
              </label>

              <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                paymentMethod === 'RAZORPAY'
                  ? 'border-brand-600 bg-brand-50/50 shadow-xs ring-1 ring-brand-600'
                  : 'border-slate-200 hover:border-slate-300'
              }`}>
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="method"
                    value="RAZORPAY"
                    checked={paymentMethod === 'RAZORPAY'}
                    onChange={() => setPaymentMethod('RAZORPAY')}
                    className="text-brand-600 focus:ring-brand-500"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-900">Razorpay (UPI, GPay, PhonePe, Cards, NetBanking)</p>
                    <p className="text-[11px] text-slate-500">Instant verification with 100% buyer protection</p>
                  </div>
                </div>
                <CreditCard className="w-5 h-5 text-brand-600" />
              </label>

              <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                paymentMethod === 'STRIPE'
                  ? 'border-brand-600 bg-brand-50/50 shadow-xs ring-1 ring-brand-600'
                  : 'border-slate-200 hover:border-slate-300'
              }`}>
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="method"
                    value="STRIPE"
                    checked={paymentMethod === 'STRIPE'}
                    onChange={() => setPaymentMethod('STRIPE')}
                    className="text-brand-600 focus:ring-brand-500"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-900">Stripe (International Cards & Visa/Mastercard)</p>
                    <p className="text-[11px] text-slate-500">Global debit and credit cards</p>
                  </div>
                </div>
                <Wallet className="w-5 h-5 text-indigo-600" />
              </label>

              <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                paymentMethod === 'CASH_ON_DELIVERY'
                  ? 'border-brand-600 bg-brand-50/50 shadow-xs ring-1 ring-brand-600'
                  : 'border-slate-200 hover:border-slate-300'
              }`}>
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="method"
                    value="CASH_ON_DELIVERY"
                    checked={paymentMethod === 'CASH_ON_DELIVERY'}
                    onChange={() => setPaymentMethod('CASH_ON_DELIVERY')}
                    className="text-brand-600 focus:ring-brand-500"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-900">Pay After Service (Cash / Direct UPI)</p>
                    <p className="text-[11px] text-slate-500">Pay directly to the technician once work is done</p>
                  </div>
                </div>
                <Receipt className="w-5 h-5 text-emerald-600" />
              </label>
            </div>

            <button
              onClick={handlePay}
              disabled={processing}
              className="w-full py-4 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold text-sm rounded-2xl shadow-lg shadow-brand-600/30 transition-all flex items-center justify-center gap-2"
            >
              {processing ? (
                <span>Securing Payment...</span>
              ) : (
                <>
                  <span>Pay ₹{checkoutData.totalAmount.toFixed(2)} with {paymentMethod}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="text-center text-[11px] text-slate-400">
              <p>🔒 End-to-end encrypted sandbox gateway. Safe test payments enabled.</p>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
