import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Check, Sparkles, ShieldCheck, Zap, Star, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function PricingPlans() {
  const { user, isProvider, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [billingCycle, setBillingCycle] = useState('monthly'); // monthly, yearly
  const [upgrading, setUpgrading] = useState(false);

  const handleSelectPlan = async (tier, isFeatured = false) => {
    if (!user) {
      navigate('/login?role=PROVIDER');
      return;
    }
    if (!isProvider) {
      alert('Subscription plans are designed for Service Providers. Please register as a provider.');
      return;
    }

    setUpgrading(true);
    try {
      const res = await axios.post('/api/providers/subscription', {
        tier,
        isFeatured
      });
      if (res.data.success) {
        alert(res.data.message);
        refreshUser();
        navigate('/provider/dashboard');
      }
    } catch (err) {
      alert('Subscription upgrade failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setUpgrading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">Grow Your Professional Business</span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-1">
            Flexible Plans for High-Performing Professionals
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            Get more local leads, verified trust badges, lower commission rates, and priority ranking.
          </p>

          {/* Billing Switch */}
          <div className="mt-6 inline-flex bg-slate-200/80 p-1 rounded-2xl">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                billingCycle === 'monthly' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                billingCycle === 'yearly' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Annual (Save 20%)
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          
          {/* Free Starter */}
          <div className="bg-white p-7 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Starter</span>
              <h3 className="text-xl font-black text-slate-900 mt-1">Free Basic</h3>
              <p className="text-xs text-slate-500 mt-1">Standard listing for independent contractors.</p>

              <div className="mt-4 mb-6">
                <span className="text-3xl font-black text-slate-900">₹0</span>
                <span className="text-xs text-slate-400"> / forever</span>
              </div>

              <ul className="space-y-3 text-xs text-slate-600 mb-8">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Up to 3 Service Listings</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Standard Search Placement</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> In-App Direct Chat</li>
                <li className="flex items-center gap-2 text-slate-400"><span className="w-4 h-4 text-slate-300">✕</span> Featured Listing Badge</li>
                <li className="flex items-center gap-2 text-slate-400"><span className="w-4 h-4 text-slate-300">✕</span> Zero-Commission Bookings</li>
              </ul>
            </div>

            <button
              onClick={() => handleSelectPlan('FREE', false)}
              disabled={upgrading}
              className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors"
            >
              Current Basic Plan
            </button>
          </div>

          {/* Pro Growth (Recommended) */}
          <div className="bg-white p-7 rounded-3xl border-2 border-brand-500 shadow-xl flex flex-col justify-between relative">
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-brand-600 text-white rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm">
              Most Popular
            </span>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-600">Growth</span>
              <h3 className="text-xl font-black text-slate-900 mt-1">Pro Professional</h3>
              <p className="text-xs text-slate-500 mt-1">High visibility and dedicated booking dispatch.</p>

              <div className="mt-4 mb-6">
                <span className="text-3xl font-black text-slate-900">
                  ₹{billingCycle === 'yearly' ? '799' : '999'}
                </span>
                <span className="text-xs text-slate-400"> / month</span>
              </div>

              <ul className="space-y-3 text-xs text-slate-600 mb-8">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Unlimited Service Listings</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Priority Category Ranking</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Verified Trust Shield Badge</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Direct WhatsApp & Call Buttons</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Customer Analytics & Insights</li>
              </ul>
            </div>

            <button
              onClick={() => handleSelectPlan('PRO', true)}
              disabled={upgrading}
              className="w-full py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
            >
              {upgrading ? 'Upgrading...' : 'Upgrade to Pro'}
            </button>
          </div>

          {/* Premium Enterprise */}
          <div className="bg-white p-7 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">Enterprise</span>
              <h3 className="text-xl font-black text-slate-900 mt-1">Premium Partner</h3>
              <p className="text-xs text-slate-500 mt-1">For clinics, agencies, and large service teams.</p>

              <div className="mt-4 mb-6">
                <span className="text-3xl font-black text-slate-900">
                  ₹{billingCycle === 'yearly' ? '1999' : '2499'}
                </span>
                <span className="text-xs text-slate-400"> / month</span>
              </div>

              <ul className="space-y-3 text-xs text-slate-600 mb-8">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Guaranteed Homepage Featured Slot</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> 0% Platform Commission on all orders</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Multi-Team Member Dispatch</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Dedicated Account Manager</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> 24/7 Priority Emergency Lead Alerts</li>
              </ul>
            </div>

            <button
              onClick={() => handleSelectPlan('PREMIUM', true)}
              disabled={upgrading}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors"
            >
              {upgrading ? 'Upgrading...' : 'Activate Premium'}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
