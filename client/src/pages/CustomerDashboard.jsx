import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Star,
  MessageCircle,
  Phone,
  RotateCcw,
  Heart,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import InAppChatModal from '../components/chat/InAppChatModal';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('bookings'); // bookings, favorites
  const [bookings, setBookings] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  // Review modal
  const [reviewBooking, setReviewBooking] = useState(null);
  const [ratingVal, setRatingVal] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Chat modal
  const [chatPartner, setChatPartner] = useState(null);
  const [chatBookingRef, setChatBookingRef] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [resBookings, resFavs] = await Promise.all([
        axios.get('/api/bookings/customer'),
        axios.get('/api/auth/me')
      ]);

      if (resBookings.data.success) {
        setBookings(resBookings.data.bookings);
      }
      if (resFavs.data.success && resFavs.data.user.favorites) {
        setFavorites(resFavs.data.user.favorites);
      }
    } catch (e) {
      console.error('Customer dashboard load error:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      const res = await axios.patch(`/api/bookings/${bookingId}/status`, { status: 'CANCELLED' });
      if (res.data.success) {
        setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'CANCELLED' } : b));
      }
    } catch (err) {
      alert('Could not cancel booking.');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewBooking) return;
    setSubmittingReview(true);
    try {
      const res = await axios.post('/api/reviews', {
        bookingId: reviewBooking.id,
        rating: ratingVal,
        comment: reviewComment
      });

      if (res.data.success) {
        alert('Review submitted successfully!');
        setReviewBooking(null);
        setReviewComment('');
        loadData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">Pending Acceptance</span>;
      case 'ACCEPTED':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800">Provider Confirmed</span>;
      case 'IN_PROGRESS':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800">In Progress</span>;
      case 'COMPLETED':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">Completed</span>;
      case 'CANCELLED':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-100 text-red-800">Cancelled</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-800">{status}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* User Welcome Header */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}`}
              alt={user?.name}
              className="w-16 h-16 rounded-2xl object-cover border border-slate-200"
            />
            <div>
              <h1 className="text-xl font-black text-slate-900">{user?.name}</h1>
              <p className="text-xs text-slate-500">{user?.email} • {user?.phone || 'No phone added'}</p>
              <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-100 text-brand-700">
                Customer Account
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('bookings')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                activeTab === 'bookings'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              My Bookings ({bookings.length})
            </button>
            <button
              onClick={() => setActiveTab('favorites')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                activeTab === 'favorites'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Saved Providers ({favorites.length})
            </button>
          </div>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="py-20 flex justify-center">
            <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : activeTab === 'bookings' ? (
          /* Bookings Tab */
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center max-w-md mx-auto">
                <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900">No bookings found</h3>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  Explore our essential service categories to schedule your first appointment.
                </p>
                <Link
                  to="/search"
                  className="px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-brand-700 transition-colors inline-block"
                >
                  Explore Services
                </Link>
              </div>
            ) : (
              bookings.map(b => (
                <div
                  key={b.id}
                  className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs hover:border-brand-200 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                >
                  
                  {/* Left: Service details & provider */}
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs font-black text-slate-900">#{b.bookingNumber}</span>
                      {getStatusBadge(b.status)}
                      <span className="text-xs text-slate-400">
                        Placed on {new Date(b.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">{b.serviceItem?.name}</h3>
                      <p className="text-xs text-brand-600 font-semibold mt-0.5">
                        Provider: {b.provider?.businessName}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {new Date(b.scheduledDate).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {b.timeSlot}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {b.serviceAddress}, {b.city}
                      </span>
                    </div>
                  </div>

                  {/* Right: Payment & Action Buttons */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between border-t lg:border-t-0 pt-4 lg:pt-0 gap-3 shrink-0">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block leading-none">Total Amount</span>
                      <span className="text-xl font-black text-slate-900">₹{b.totalAmount.toFixed(2)}</span>
                      <span className="block text-[11px] font-semibold text-emerald-600 mt-0.5">
                        {b.payment?.status === 'PAID' ? '✓ Paid Online' : 'Payment Due at Doorstep'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* In-App Chat button */}
                      <button
                        onClick={() => {
                          setChatPartner(b.provider.user);
                          setChatBookingRef(b.bookingNumber);
                        }}
                        className="px-3 py-1.5 border border-slate-200 hover:border-brand-500 text-slate-700 hover:text-brand-600 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Chat</span>
                      </button>

                      {/* Review Button: ONLY for COMPLETED bookings */}
                      {b.status === 'COMPLETED' && !b.review && (
                        <button
                          onClick={() => setReviewBooking(b)}
                          className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                        >
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>Leave Review</span>
                        </button>
                      )}

                      {b.review && (
                        <span className="px-2.5 py-1 bg-amber-50 text-amber-700 text-xs rounded-xl font-bold flex items-center gap-1">
                          <Star className="w-3 h-3 fill-current" /> {b.review.rating}/5 Reviewed
                        </span>
                      )}

                      {/* Cancel Booking: only allowed if PENDING or ACCEPTED */}
                      {(b.status === 'PENDING' || b.status === 'ACCEPTED') && (
                        <button
                          onClick={() => handleCancelBooking(b.id)}
                          className="px-3 py-1.5 border border-red-200 text-red-600 hover:bg-red-50 rounded-xl text-xs font-bold transition-colors"
                        >
                          Cancel
                        </button>
                      )}

                      {/* Re-book */}
                      <Link
                        to={`/book/${b.serviceItemId}`}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Re-book</span>
                      </Link>
                    </div>
                  </div>

                </div>
              ))
            )}
          </div>
        ) : (
          /* Favorites Tab */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {favorites.length === 0 ? (
              <div className="col-span-3 bg-white p-12 rounded-3xl border border-slate-200 text-center max-w-md mx-auto">
                <Heart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900">No saved favorites yet</h3>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  Browse providers and tap the heart icon to save your trusted professionals.
                </p>
                <Link to="/search" className="px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold">
                  Discover Providers
                </Link>
              </div>
            ) : (
              favorites.map(f => (
                <div key={f.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={f.provider?.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(f.provider?.businessName || 'Pro')}`}
                      alt={f.provider?.businessName}
                      className="w-12 h-12 rounded-xl object-cover"
                    />
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{f.provider?.businessName}</h4>
                      <p className="text-xs text-slate-500">{f.provider?.city}</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-xs">
                    <span className="font-bold text-amber-500 flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-current" /> {f.provider?.ratingAvg}
                    </span>
                    <Link
                      to={`/provider/${f.providerId}`}
                      className="text-brand-600 hover:text-brand-700 font-bold"
                    >
                      View Profile →
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

      </div>

      {/* Review Modal */}
      {reviewBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white max-w-md w-full p-6 rounded-3xl shadow-2xl border border-slate-100 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Leave a Review</h3>
            <p className="text-xs text-slate-500">
              Share your verified experience for <strong>{reviewBooking.serviceItem?.name}</strong> by {reviewBooking.provider?.businessName}.
            </p>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-2">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRatingVal(star)}
                      className={`p-2 rounded-xl transition-colors ${
                        ratingVal >= star ? 'text-amber-400 bg-amber-50' : 'text-slate-300 bg-slate-100'
                      }`}
                    >
                      <Star className="w-6 h-6 fill-current" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Written Feedback</label>
                <textarea
                  rows={4}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="How was the service punctuality, cleanliness, and quality?"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-hidden"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewBooking(null)}
                  className="flex-1 py-2.5 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="flex-1 py-2.5 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl"
                >
                  {submittingReview ? 'Submitting...' : 'Post Verified Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Chat Modal */}
      {chatPartner && (
        <InAppChatModal
          isOpen={Boolean(chatPartner)}
          onClose={() => setChatPartner(null)}
          partnerUser={chatPartner}
          bookingRef={chatBookingRef}
        />
      )}

    </div>
  );
}
