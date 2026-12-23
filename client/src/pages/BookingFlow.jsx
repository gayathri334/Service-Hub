import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Calendar, Clock, MapPin, User, Phone, FileText, ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function BookingFlow() {
  const { serviceId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Booking fields
  const [scheduledDate, setScheduledDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1); // default to tomorrow
    return d.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState('10:00 AM - 12:00 PM');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [serviceAddress, setServiceAddress] = useState('');
  const [city, setCity] = useState('Chennai');
  const [pincode, setPincode] = useState('600017');
  const [notes, setNotes] = useState('');

  const slots = [
    '08:00 AM - 10:00 AM',
    '10:00 AM - 12:00 PM',
    '01:00 PM - 03:00 PM',
    '03:00 PM - 05:00 PM',
    '05:00 PM - 07:00 PM'
  ];

  useEffect(() => {
    // If not logged in, prompt user
    if (!user && !loading) {
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
    }
  }, [user, loading]);

  useEffect(() => {
    // Fetch service info
    axios.get(`/api/providers/search`)
      .then(res => {
        if (res.data.success) {
          let foundService = null;
          let foundProvider = null;
          for (const prov of res.data.providers) {
            const match = prov.services.find(s => s.id === serviceId);
            if (match) {
              foundService = match;
              foundProvider = prov;
              break;
            }
          }
          if (foundService) {
            setService({ ...foundService, provider: foundProvider });
            if (foundProvider.city) setCity(foundProvider.city);
            if (foundProvider.pincode) setPincode(foundProvider.pincode);
          }
        }
      })
      .finally(() => setLoading(false));
  }, [serviceId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    if (!serviceAddress.trim()) {
      alert('Please enter your full doorstep address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await axios.post('/api/bookings', {
        serviceItemId: service.id,
        scheduledDate,
        timeSlot,
        customerName: customerName || user.name,
        customerPhone: customerPhone || user.phone || '9876543210',
        serviceAddress,
        city,
        pincode,
        notes,
        paymentMethod: 'RAZORPAY'
      });

      if (res.data.success) {
        // Navigate straight to checkout with booking ID
        navigate(`/checkout/${res.data.booking.id}`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create booking.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <h2 className="text-lg font-bold text-slate-800">Service not found</h2>
        <Link to="/search" className="mt-4 px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold">
          Back to Services
        </Link>
      </div>
    );
  }

  const basePrice = service.price;
  const convenienceFee = 49.0;
  const totalAmount = basePrice + convenienceFee;

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Step Header */}
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">Step 1 of 2</span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
            Schedule Your Service
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Choose your preferred time slot and enter delivery instructions.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Booking Form Fields */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Service Summary Card */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 flex items-center gap-4">
              <img
                src={service.provider?.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(service.provider?.businessName || 'Pro')}`}
                alt={service.provider?.businessName}
                className="w-14 h-14 rounded-2xl object-cover border border-slate-200"
              />
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold uppercase text-brand-600 tracking-wider">
                  {service.provider?.businessName}
                </span>
                <h3 className="text-base font-bold text-slate-900 truncate">{service.name}</h3>
                <p className="text-xs text-slate-500">{service.durationMinutes} mins estimated duration</p>
              </div>
              <div className="text-right">
                <span className="text-lg font-black text-slate-900">₹{service.price}</span>
              </div>
            </div>

            {/* Date & Time Slot Selection */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-brand-600" />
                Select Date & Time Slot
              </h2>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">Scheduled Date</label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-800 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-2">Available Time Slot</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {slots.map(s => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => setTimeSlot(s)}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all text-left flex items-center justify-between ${
                        timeSlot === s
                          ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-xs ring-1 ring-brand-600'
                          : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      <span>{s}</span>
                      {timeSlot === s && <CheckCircle2 className="w-4 h-4 text-brand-600" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Address & Contact Details */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-600" />
                Service Location & Contact
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Customer Name</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-800 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Contact Phone</label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-800 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Doorstep Address / House No.</label>
                <textarea
                  rows={2}
                  required
                  value={serviceAddress}
                  onChange={(e) => setServiceAddress(e.target.value)}
                  placeholder="e.g. Flat 3B, Emerald Residency, 4th Cross Street"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-medium text-slate-800 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">PIN Code</label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Special Instructions (Optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Ring bell twice, landmark opposite metro station"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-hidden"
                />
              </div>
            </div>

          </div>

          {/* Right Col: Price Breakdown & Checkout Button */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-lg sticky top-24 space-y-5">
              <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
                Order Breakdown
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>{service.name}</span>
                  <span className="font-semibold text-slate-800">₹{basePrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Platform Convenience Fee</span>
                  <span className="font-semibold text-slate-800">₹{convenienceFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Taxes (GST Included)</span>
                  <span className="font-semibold text-emerald-600">₹0.00</span>
                </div>

                <div className="border-t border-slate-200 pt-3 flex justify-between text-sm">
                  <span className="font-bold text-slate-900">Total Payable</span>
                  <span className="font-black text-brand-600 text-lg">₹{totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold text-sm rounded-2xl shadow-lg shadow-brand-600/30 transition-all flex items-center justify-center gap-2"
              >
                <span>{submitting ? 'Confirming...' : 'Proceed to Checkout'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-[11px] text-slate-400 text-center space-y-1">
                <p>🔒 256-Bit SSL Encrypted Checkout</p>
                <p>Free cancellation up to 2 hours before scheduled slot.</p>
              </div>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
}
