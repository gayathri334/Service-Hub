import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import {
  Briefcase,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  DollarSign,
  Star,
  Plus,
  Trash2,
  ShieldCheck,
  MessageCircle,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import InAppChatModal from '../components/chat/InAppChatModal';

export default function ProviderDashboard() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('bookings'); // bookings, services, reviews, settings
  const [bookings, setBookings] = useState([]);
  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Service Form
  const [newServiceName, setNewServiceName] = useState('');
  const [newSubId, setNewSubId] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newPriceType, setNewPriceType] = useState('FIXED');
  const [newDuration, setNewDuration] = useState('60');
  const [newDesc, setNewDesc] = useState('');
  const [addingService, setAddingService] = useState(false);

  // Review reply
  const [replyingReviewId, setReplyingReviewId] = useState(null);
  const [replyText, setReplyText] = useState('');

  // Chat
  const [chatCustomer, setChatCustomer] = useState(null);
  const [chatBookingRef, setChatBookingRef] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login?role=PROVIDER');
      return;
    }
    loadProviderData();
  }, [user]);

  const loadProviderData = async () => {
    setLoading(true);
    try {
      const [resBookings, resProfile, resCats] = await Promise.all([
        axios.get('/api/bookings/provider'),
        axios.get('/api/auth/me'),
        axios.get('/api/categories')
      ]);

      if (resBookings.data.success) {
        setBookings(resBookings.data.bookings);
      }
      if (resProfile.data.success && resProfile.data.user.providerProfile) {
        setProfile(resProfile.data.user.providerProfile);
      }
      if (resCats.data.success) {
        setCategories(resCats.data.categories);
        // Default subcategory
        if (resCats.data.categories[0]?.subcategories[0]) {
          setNewSubId(resCats.data.categories[0].subcategories[0].id);
        }
      }
    } catch (err) {
      console.error('Error loading provider data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      const res = await axios.patch(`/api/bookings/${bookingId}/status`, { status: newStatus });
      if (res.data.success) {
        setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: newStatus } : b));
      }
    } catch (err) {
      alert('Failed to update booking status.');
    }
  };

  const handleToggleAvailability = async () => {
    if (!profile) return;
    try {
      const res = await axios.put('/api/providers/profile', {
        isAvailableToday: !profile.isAvailableToday
      });
      if (res.data.success) {
        setProfile(prev => ({ ...prev, isAvailableToday: !prev.isAvailableToday }));
      }
    } catch (err) {
      alert('Could not update availability.');
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    if (!newServiceName.trim()) return;
    setAddingService(true);
    try {
      const res = await axios.post('/api/providers/services', {
        name: newServiceName,
        subcategoryId: newSubId,
        price: parseFloat(newPrice) || 0,
        priceType: newPriceType,
        durationMinutes: parseInt(newDuration) || 60,
        description: newDesc
      });
      if (res.data.success) {
        alert('Service added successfully!');
        setNewServiceName('');
        setNewPrice('');
        setNewDesc('');
        loadProviderData();
      }
    } catch (err) {
      alert('Failed to add service.');
    } finally {
      setAddingService(false);
    }
  };

  const handleDeleteService = async (serviceId) => {
    if (!window.confirm('Are you sure you want to remove this service?')) return;
    try {
      const res = await axios.delete(`/api/providers/services/${serviceId}`);
      if (res.data.success) {
        loadProviderData();
      }
    } catch (err) {
      alert('Could not remove service.');
    }
  };

  const handleSendReviewReply = async (reviewId) => {
    if (!replyText.trim()) return;
    try {
      const res = await axios.post(`/api/reviews/${reviewId}/reply`, { reply: replyText });
      if (res.data.success) {
        alert('Reply posted!');
        setReplyingReviewId(null);
        setReplyText('');
        loadProviderData();
      }
    } catch (err) {
      alert('Failed to post reply.');
    }
  };

  // Calculations
  const completedBookings = bookings.filter(b => b.status === 'COMPLETED');
  const pendingBookings = bookings.filter(b => b.status === 'PENDING');
  const totalEarnings = completedBookings.reduce((sum, b) => sum + (b.basePrice * (1 - b.commissionRate)), 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Verification Alert Banner if Pending or More Docs Needed */}
        {profile?.verificationStatus !== 'APPROVED' && (
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-amber-600 shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-amber-900">
                  Verification Status: {profile?.verificationStatus || 'PENDING'}
                </h4>
                <p className="text-xs text-amber-700">
                  {profile?.rejectionReason || 'Your credentials and licence proof are in review by the admin team. Once approved, your profile will be publicly discoverable.'}
                </p>
              </div>
            </div>
            <Link
              to="/provider/onboarding"
              className="px-4 py-2 bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs hover:bg-amber-700 whitespace-nowrap"
            >
              Upload Documents
            </Link>
          </div>
        )}

        {/* Top Header Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.businessName || user?.name)}`}
              alt={profile?.businessName}
              className="w-16 h-16 rounded-2xl object-cover border border-slate-200"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-slate-900">{profile?.businessName}</h1>
                {profile?.isVerified && (
                  <span className="p-1 bg-emerald-600 text-white rounded-full" title="Verified">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </span>
                )}
                {profile?.isFeatured && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-amber-100 text-amber-800">
                    Featured
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">{user?.email} • {profile?.city}, {profile?.area}</p>
              <p className="text-xs text-brand-600 font-semibold mt-0.5">Plan: {profile?.subscriptionTier || 'FREE'}</p>
            </div>
          </div>

          {/* Quick Availability Toggle */}
          <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-2xl border border-slate-200">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Today's Availability</span>
              <span className={`text-xs font-bold ${profile?.isAvailableToday ? 'text-emerald-600' : 'text-slate-500'}`}>
                {profile?.isAvailableToday ? 'Open for Bookings' : 'Paused / Off Duty'}
              </span>
            </div>
            <button
              onClick={handleToggleAvailability}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                profile?.isAvailableToday
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-slate-300 text-slate-700 hover:bg-slate-400'
              }`}
            >
              Toggle
            </button>
          </div>
        </div>

        {/* 4 Stat Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Net Earnings</span>
            <p className="text-2xl font-black text-slate-900 mt-1">₹{Math.round(totalEarnings)}</p>
            <span className="text-[11px] text-emerald-600 font-semibold">After 10% platform commission</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Completed Orders</span>
            <p className="text-2xl font-black text-slate-900 mt-1">{completedBookings.length}</p>
            <span className="text-[11px] text-slate-400 font-semibold">Successful deliveries</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Pending Requests</span>
            <p className="text-2xl font-black text-amber-500 mt-1">{pendingBookings.length}</p>
            <span className="text-[11px] text-amber-600 font-semibold">Awaiting acceptance</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Average Rating</span>
            <p className="text-2xl font-black text-slate-900 mt-1 flex items-center gap-1.5">
              <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
              <span>{profile?.ratingAvg?.toFixed(1) || '5.0'}</span>
            </p>
            <span className="text-[11px] text-slate-400 font-semibold">From {profile?.ratingCount || 0} reviews</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 mb-6 gap-2">
          {['bookings', 'services', 'reviews'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-brand-600 text-brand-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab === 'bookings' && `Bookings Queue (${bookings.length})`}
              {tab === 'services' && `My Services (${profile?.services?.length || 0})`}
              {tab === 'reviews' && 'Customer Reviews'}
            </button>
          ))}
        </div>

        {/* Tab 1: Bookings Management */}
        {activeTab === 'bookings' && (
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center">
                <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900">No booking requests yet</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Once customers search your area, new requests will appear here in real-time.
                </p>
              </div>
            ) : (
              bookings.map(b => (
                <div
                  key={b.id}
                  className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-black text-slate-900">#{b.bookingNumber}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        b.status === 'PENDING' ? 'bg-amber-100 text-amber-800' :
                        b.status === 'ACCEPTED' ? 'bg-blue-100 text-blue-800' :
                        b.status === 'IN_PROGRESS' ? 'bg-purple-100 text-purple-800' :
                        b.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {b.status}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900">{b.serviceItem?.name}</h3>
                    
                    <div className="text-xs text-slate-600 space-y-1">
                      <p><strong>Customer:</strong> {b.customerName} ({b.customerPhone})</p>
                      <p><strong>Address:</strong> {b.serviceAddress}, {b.city} - {b.pincode}</p>
                      {b.notes && <p className="italic text-slate-500">Note: "{b.notes}"</p>}
                      <p><strong>Scheduled:</strong> {new Date(b.scheduledDate).toLocaleDateString()} at {b.timeSlot}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between border-t lg:border-t-0 pt-4 lg:pt-0 gap-3">
                    <div className="text-right">
                      <span className="text-xs text-slate-400 block font-medium">Service Fee</span>
                      <span className="text-lg font-black text-slate-900">₹{b.basePrice}</span>
                      <span className="text-[10px] text-slate-500 block">Net Payout: ₹{b.basePrice * 0.9}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => {
                          setChatCustomer(b.customer);
                          setChatBookingRef(b.bookingNumber);
                        }}
                        className="px-3 py-1.5 border border-slate-200 text-slate-700 hover:border-brand-500 hover:text-brand-600 rounded-xl text-xs font-bold flex items-center gap-1.5"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Chat Customer</span>
                      </button>

                      {b.status === 'PENDING' && (
                        <>
                          <button
                            onClick={() => handleUpdateStatus(b.id, 'ACCEPTED')}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(b.id, 'CANCELLED')}
                            className="px-3 py-1.5 border border-red-200 text-red-600 hover:bg-red-50 rounded-xl text-xs font-bold"
                          >
                            Decline
                          </button>
                        </>
                      )}

                      {b.status === 'ACCEPTED' && (
                        <button
                          onClick={() => handleUpdateStatus(b.id, 'IN_PROGRESS')}
                          className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold"
                        >
                          Start Service
                        </button>
                      )}

                      {b.status === 'IN_PROGRESS' && (
                        <button
                          onClick={() => handleUpdateStatus(b.id, 'COMPLETED')}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold"
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Manage Services */}
        {activeTab === 'services' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Add Service Form */}
            <div className="lg:col-span-1 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-brand-600" />
                Add New Service
              </h3>

              <form onSubmit={handleAddService} className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Service Name</label>
                  <input
                    type="text"
                    required
                    value={newServiceName}
                    onChange={(e) => setNewServiceName(e.target.value)}
                    placeholder="e.g. Inverter Wiring, Tap Replacement"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Subcategory</label>
                  <select
                    value={newSubId}
                    onChange={(e) => setNewSubId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-hidden"
                  >
                    {categories.flatMap(c => c.subcategories).map(sub => (
                      <option key={sub.id} value={sub.id}>{sub.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Price Type</label>
                    <select
                      value={newPriceType}
                      onChange={(e) => setNewPriceType(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                    >
                      <option value="FIXED">Fixed Price</option>
                      <option value="QUOTE_ONLY">Quotation Only</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Base Price (₹)</label>
                    <input
                      type="number"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      placeholder="499"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Duration (Mins)</label>
                  <input
                    type="number"
                    value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Short description of what is included"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800"
                  />
                </div>

                <button
                  type="submit"
                  disabled={addingService}
                  className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
                >
                  {addingService ? 'Saving...' : 'Add Service'}
                </button>
              </form>
            </div>

            {/* Existing Services List */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 mb-2">
                Active Listings ({profile?.services?.length || 0})
              </h3>
              {profile?.services?.map(s => (
                <div
                  key={s.id}
                  className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-4"
                >
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">{s.name}</h4>
                    <p className="text-xs text-slate-500">{s.description || 'No description provided'}</p>
                    <span className="text-[11px] text-slate-400">Duration: {s.durationMinutes} mins • {s.priceType}</span>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-base font-extrabold text-slate-900">
                      {s.priceType === 'QUOTE_ONLY' ? 'Quotation' : `₹${s.price}`}
                    </span>
                    <button
                      onClick={() => handleDeleteService(s.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                      title="Delete Service"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Reviews & Replies */}
        {activeTab === 'reviews' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900 mb-2">Customer Feedback & Replies</h3>
            {profile?.reviewsReceived?.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">No customer reviews yet.</p>
            ) : (
              profile?.reviewsReceived?.map(rev => (
                <div key={rev.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{rev.customer?.name}</span>
                    <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{rev.rating}/5</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700">"{rev.comment}"</p>

                  {rev.providerReply ? (
                    <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs">
                      <span className="font-bold text-brand-600 block text-[11px]">Your Reply:</span>
                      <p className="text-slate-600">{rev.providerReply}</p>
                    </div>
                  ) : replyingReviewId === rev.id ? (
                    <div className="space-y-2">
                      <textarea
                        rows={2}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write your professional reply..."
                        className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => setReplyingReviewId(null)}
                          className="px-3 py-1.5 border border-slate-200 text-xs font-bold rounded-lg"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleSendReviewReply(rev.id)}
                          className="px-3 py-1.5 bg-brand-600 text-white text-xs font-bold rounded-lg"
                        >
                          Post Reply
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setReplyingReviewId(rev.id);
                        setReplyText('');
                      }}
                      className="text-xs text-brand-600 hover:underline font-bold"
                    >
                      Reply to Review
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

      </div>

      {/* In-App Chat Modal */}
      {chatCustomer && (
        <InAppChatModal
          isOpen={Boolean(chatCustomer)}
          onClose={() => setChatCustomer(null)}
          partnerUser={chatCustomer}
          bookingRef={chatBookingRef}
        />
      )}

    </div>
  );
}
