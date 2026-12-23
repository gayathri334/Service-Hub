import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import {
  ShieldCheck,
  Users,
  Briefcase,
  DollarSign,
  TrendingUp,
  FileCheck,
  Check,
  X,
  AlertTriangle,
  FolderPlus,
  Star,
  Eye,
  EyeOff,
  UserX,
  UserCheck,
  Clock,
  Layers
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function AdminPanel() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview'); // overview, providers, categories, reviews, users
  const [analytics, setAnalytics] = useState(null);
  const [providers, setProviders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Verification action modal state
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [verifying, setVerifying] = useState(false);

  // New Category Modal Form
  const [newCatName, setNewCatName] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('Wrench');
  const [newCatDesc, setNewCatDesc] = useState('');

  // New Subcategory Modal Form
  const [subCatParentId, setSubCatParentId] = useState('');
  const [newSubName, setNewSubName] = useState('');
  const [newSubSlug, setNewSubSlug] = useState('');
  const [newSubIcon, setNewSubIcon] = useState('Tag');

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') {
      navigate('/login');
      return;
    }
    loadAdminData();
  }, [user]);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [resAnalytics, resProviders, resCats, resReviews, resUsers] = await Promise.all([
        axios.get('/api/admin/analytics'),
        axios.get('/api/admin/providers'),
        axios.get('/api/categories/admin'),
        axios.get('/api/admin/reviews'),
        axios.get('/api/admin/users')
      ]);

      if (resAnalytics.data.success) setAnalytics(resAnalytics.data.analytics);
      if (resProviders.data.success) setProviders(resProviders.data.providers);
      if (resCats.data.success) {
        setCategories(resCats.data.categories);
        if (resCats.data.categories[0]) setSubCatParentId(resCats.data.categories[0].id);
      }
      if (resReviews.data.success) setReviews(resReviews.data.reviews);
      if (resUsers.data.success) setUsers(resUsers.data.users);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyProvider = async (providerId, status) => {
    setVerifying(true);
    try {
      const res = await axios.patch(`/api/admin/providers/${providerId}/verify`, {
        status,
        rejectionReason: rejectReason || undefined
      });
      if (res.data.success) {
        alert(`Provider marked as ${status}!`);
        setSelectedProvider(null);
        setRejectReason('');
        loadAdminData();
      }
    } catch (err) {
      alert('Failed to update provider status.');
    } finally {
      setVerifying(false);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/categories', {
        name: newCatName,
        slug: newCatSlug || newCatName.toLowerCase().replace(/\s+/g, '-'),
        icon: newCatIcon,
        description: newCatDesc
      });
      if (res.data.success) {
        alert('Category created dynamically!');
        setNewCatName('');
        setNewCatSlug('');
        setNewCatDesc('');
        loadAdminData();
      }
    } catch (e) {
      alert('Failed to create category.');
    }
  };

  const handleCreateSubcategory = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/categories/subcategory', {
        categoryId: subCatParentId,
        name: newSubName,
        slug: newSubSlug || newSubName.toLowerCase().replace(/\s+/g, '-'),
        icon: newSubIcon
      });
      if (res.data.success) {
        alert('Subcategory added dynamically!');
        setNewSubName('');
        setNewSubSlug('');
        loadAdminData();
      }
    } catch (e) {
      alert('Failed to add subcategory.');
    }
  };

  const handleToggleSuspension = async (userId) => {
    try {
      const res = await axios.patch(`/api/admin/users/${userId}/suspend`);
      if (res.data.success) {
        alert(res.data.message);
        loadAdminData();
      }
    } catch (e) {
      alert('Cannot suspend administrator.');
    }
  };

  const handleModerateReview = async (reviewId, isModerated) => {
    try {
      const res = await axios.patch(`/api/admin/reviews/${reviewId}/moderate`, { isModerated });
      if (res.data.success) {
        setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, isModerated } : r));
      }
    } catch (e) {
      alert('Failed to update review moderation.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/70 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Admin Header */}
        <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Admin Command Center
            </span>
            <h1 className="text-2xl font-black text-white mt-1">Platform Operations & Analytics</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Provider document verifications, dynamic taxonomy, review audits & commission tracking.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-emerald-400 font-bold bg-emerald-950/60 border border-emerald-500/30 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Live Platform
            </span>
          </div>
        </div>

        {/* Admin Tabs */}
        <div className="flex flex-wrap border-b border-slate-200 mb-6 gap-2">
          {[
            { id: 'overview', label: 'Overview & Revenue' },
            { id: 'providers', label: `Provider Verification (${providers.filter(p => p.verificationStatus === 'PENDING').length} Pending)` },
            { id: 'categories', label: 'Dynamic Categories' },
            { id: 'reviews', label: `Review Moderation (${reviews.length})` },
            { id: 'users', label: `Users & Suspension (${users.length})` }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Overview & Revenue */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Platform Revenue</span>
                <p className="text-2xl font-black text-indigo-600 mt-1">₹{analytics?.platformRevenue || 0}</p>
                <span className="text-[11px] text-slate-500 font-medium">Commissions + Convenience fees</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Gross Booking Volume</span>
                <p className="text-2xl font-black text-slate-900 mt-1">₹{analytics?.grossVolume || 0}</p>
                <span className="text-[11px] text-emerald-600 font-semibold">Total processed GMV</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Bookings</span>
                <p className="text-2xl font-black text-slate-900 mt-1">{analytics?.totalBookings || 0}</p>
                <span className="text-[11px] text-slate-500 font-semibold">{analytics?.completedBookings} completed</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Professionals</span>
                <p className="text-2xl font-black text-slate-900 mt-1">{analytics?.totalProviders || 0}</p>
                <span className="text-[11px] text-amber-600 font-semibold">{analytics?.pendingVerifications} in review</span>
              </div>

            </div>

            {/* Recent Orders List */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
              <h3 className="text-base font-bold text-slate-900 mb-4">Recent Bookings Across Platform</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                      <th className="pb-3">Customer</th>
                      <th className="pb-3">Service</th>
                      <th className="pb-3">Provider</th>
                      <th className="pb-3">Amount</th>
                      <th className="pb-3">Payment</th>
                      <th className="pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {analytics?.recentBookings?.map(b => (
                      <tr key={b.id} className="hover:bg-slate-50">
                        <td className="py-3 font-semibold text-slate-900">{b.customer?.name}</td>
                        <td className="py-3 text-slate-700">{b.serviceItem?.name}</td>
                        <td className="py-3 text-brand-600 font-medium">{b.provider?.businessName}</td>
                        <td className="py-3 font-bold text-slate-900">₹{b.totalAmount}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                            b.payment?.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {b.payment?.status || 'PENDING'}
                          </span>
                        </td>
                        <td className="py-3">
                          <span className="font-bold text-slate-700">{b.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Provider Verification Workflow */}
        {activeTab === 'providers' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Registered Providers Verification Queue</h3>
              <span className="text-xs text-slate-500">{providers.length} total profiles</span>
            </div>

            <div className="space-y-3">
              {providers.map(prov => (
                <div
                  key={prov.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2.5">
                      <h4 className="font-bold text-sm text-slate-900">{prov.businessName}</h4>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                        prov.verificationStatus === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                        prov.verificationStatus === 'MORE_DOCS_NEEDED' ? 'bg-amber-100 text-amber-800' :
                        prov.verificationStatus === 'REJECTED' ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {prov.verificationStatus}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500">
                      User: <strong>{prov.user?.name}</strong> • {prov.user?.email} • {prov.user?.phone}
                    </p>
                    <p className="text-xs text-slate-600">
                      Location: {prov.area}, {prov.city} ({prov.pincode}) • {prov.experienceYears} yrs exp
                    </p>
                    {prov.qualifications && (
                      <p className="text-xs text-indigo-600 font-medium">
                        Certifications: {prov.qualifications}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* View Profile */}
                    <Link
                      to={`/provider/${prov.id}`}
                      target="_blank"
                      className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl"
                    >
                      Inspect Profile
                    </Link>

                    {prov.verificationStatus !== 'APPROVED' && (
                      <button
                        onClick={() => handleVerifyProvider(prov.id, 'APPROVED')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve & Verify</span>
                      </button>
                    )}

                    <button
                      onClick={() => setSelectedProvider(prov)}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl"
                    >
                      Request Docs / Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Dynamic Category Management */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Create Forms */}
            <div className="space-y-6 lg:col-span-1">
              {/* Add Category */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                <h4 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <FolderPlus className="w-4 h-4 text-indigo-600" />
                  Create Category
                </h4>
                <form onSubmit={handleCreateCategory} className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Category Name (e.g. Legal)"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Lucide Icon (e.g. Scale, Zap, Tv)"
                    value={newCatIcon}
                    onChange={(e) => setNewCatIcon(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  />
                  <textarea
                    rows={2}
                    placeholder="Short description"
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-indigo-600 text-white font-bold text-xs rounded-xl hover:bg-indigo-700"
                  >
                    Save Category
                  </button>
                </form>
              </div>

              {/* Add Subcategory */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                <h4 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-brand-600" />
                  Add Subcategory
                </h4>
                <form onSubmit={handleCreateSubcategory} className="space-y-3">
                  <select
                    value={subCatParentId}
                    onChange={(e) => setSubCatParentId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Subcategory Name (e.g. Dentists)"
                    value={newSubName}
                    onChange={(e) => setNewSubName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Lucide Icon (e.g. Smile)"
                    value={newSubIcon}
                    onChange={(e) => setNewSubIcon(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-brand-600 text-white font-bold text-xs rounded-xl hover:bg-brand-700"
                  >
                    Add Subcategory
                  </button>
                </form>
              </div>
            </div>

            {/* List existing dynamic taxonomy */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-base font-bold text-slate-900">Current Dynamic Taxonomy</h3>
              <div className="space-y-4">
                {categories.map(cat => (
                  <div key={cat.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-sm text-slate-900">{cat.name}</span>
                        <span className="text-xs text-slate-400 font-mono">({cat.slug})</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700">
                        Icon: {cat.icon}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">{cat.description}</p>
                    
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      {cat.subcategories?.map(sub => (
                        <span key={sub.id} className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700">
                          {sub.name}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* Tab 4: Review Moderation */}
        {activeTab === 'reviews' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900 mb-2">Review Moderation Queue</h3>
            <div className="space-y-3">
              {reviews.map(rev => (
                <div key={rev.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{rev.customer?.name}</span>
                      <span className="text-xs text-slate-400">reviewed</span>
                      <span className="text-xs font-bold text-brand-600">{rev.provider?.businessName}</span>
                      <span className="text-amber-500 font-bold text-xs flex items-center">
                        <Star className="w-3 h-3 fill-current" /> {rev.rating}/5
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 italic">"{rev.comment}"</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleModerateReview(rev.id, !rev.isModerated)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                        rev.isModerated
                          ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                          : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                      }`}
                    >
                      {rev.isModerated ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{rev.isModerated ? 'Hide Review' : 'Show Review'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: Users & Suspension */}
        {activeTab === 'users' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900 mb-2">Platform Users & Account Status</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="pb-3">Name</th>
                    <th className="pb-3">Email</th>
                    <th className="pb-3">Role</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="py-3 font-semibold text-slate-900">{u.name}</td>
                      <td className="py-3 text-slate-600">{u.email}</td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-slate-100 text-slate-700">
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                          u.isSuspended ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                        }`}>
                          {u.isSuspended ? 'Suspended' : 'Active'}
                        </span>
                      </td>
                      <td className="py-3">
                        {u.role !== 'ADMIN' && (
                          <button
                            onClick={() => handleToggleSuspension(u.id)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                              u.isSuspended ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-red-50 text-red-600 hover:bg-red-100'
                            }`}
                          >
                            {u.isSuspended ? 'Restore' : 'Suspend'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* Reject / Request Docs Modal */}
      {selectedProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white max-w-md w-full p-6 rounded-3xl shadow-2xl border border-slate-100 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">
              Provider Review: {selectedProvider.businessName}
            </h3>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Reason / Additional Document Request Notes
              </label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Please provide a clearer scan of trade licence with seal visible..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs"
              />
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleVerifyProvider(selectedProvider.id, 'MORE_DOCS_NEEDED')}
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl"
              >
                Request More Documents
              </button>
              <button
                type="button"
                onClick={() => handleVerifyProvider(selectedProvider.id, 'REJECTED')}
                className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl"
              >
                Reject Application
              </button>
              <button
                type="button"
                onClick={() => setSelectedProvider(null)}
                className="w-full py-2 text-slate-500 text-xs font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
