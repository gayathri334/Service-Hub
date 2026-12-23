import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, PhoneCall, ShieldCheck, Heart, Mail, MapPin } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Emergency Action Bar */}
        <div className="bg-gradient-to-r from-red-950/60 to-slate-800 border border-red-500/30 rounded-2xl p-5 mb-14 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center animate-pulse">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <p className="text-white font-bold text-sm tracking-wide">Need Urgent Medical Assistance?</p>
              <p className="text-xs text-red-200">Connect with nearby ambulance & emergency healthcare units instantly.</p>
            </div>
          </div>
          <a
            href="tel:108"
            className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-black text-sm rounded-xl tracking-wider transition-colors shadow-lg shadow-red-600/30 whitespace-nowrap"
          >
            {t('emergencyAmbulance')}
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          {/* Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white">
                <Wrench className="w-5 h-5" />
              </div>
              <span className="text-2xl font-black text-white">
                Service<span className="text-brand-500">Hub</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Every Essential Service, All in One Place. Connect with trusted, background-verified professionals across Home Maintenance, Healthcare, and Everyday Essentials.
            </p>
            <div className="flex items-center gap-4 pt-2 text-xs text-slate-400">
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-400" /> 100% Verified Pros</span>
              <span className="flex items-center gap-1.5"><Heart className="w-4 h-4 text-red-400" /> Transparent Pricing</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Categories</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><Link to="/search?category=home-maintenance" className="hover:text-white transition-colors">Home Maintenance</Link></li>
              <li><Link to="/search?category=healthcare" className="hover:text-white transition-colors">Healthcare & Clinics</Link></li>
              <li><Link to="/search?category=other-essentials" className="hover:text-white transition-colors">Essentials & Packers</Link></li>
              <li><Link to="/search?subcategory=electricians" className="hover:text-white transition-colors">Electricians</Link></li>
              <li><Link to="/search?subcategory=plumbers" className="hover:text-white transition-colors">Plumbers</Link></li>
              <li><Link to="/search?subcategory=ac-appliance-repair" className="hover:text-white transition-colors">AC & Appliance Fix</Link></li>
            </ul>
          </div>

          {/* For Professionals */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">For Providers</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><Link to="/login?role=PROVIDER" className="hover:text-white transition-colors">Join as a Professional</Link></li>
              <li><Link to="/pricing" className="hover:text-white transition-colors">Subscription Plans</Link></li>
              <li><Link to="/provider/dashboard" className="hover:text-white transition-colors">Provider Dashboard</Link></li>
              <li><Link to="/provider/onboarding" className="hover:text-white transition-colors">Document Verification</Link></li>
              <li><Link to="/admin" className="hover:text-white transition-colors">Admin Portal</Link></li>
            </ul>
          </div>

          {/* Company & Support */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Company</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact Support</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li className="pt-2 text-slate-500">
                <span className="block text-slate-400 font-semibold">Support Desk:</span>
                support@servicehub.com
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Service Hub Technologies Pvt Ltd. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-slate-400">Privacy</Link>
            <Link to="/terms" className="hover:text-slate-400">Terms</Link>
            <Link to="/contact" className="hover:text-slate-400">Contact</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
