import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Search,
  MapPin,
  LocateFixed,
  ShieldCheck,
  CheckCircle2,
  Star,
  Sparkles,
  ArrowRight,
  Clock,
  ThumbsUp,
  CreditCard,
  PhoneCall,
  UserCheck
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import IconRenderer from '../components/common/IconRenderer';
import ProviderCard from '../components/cards/ProviderCard';
import InAppChatModal from '../components/chat/InAppChatModal';

export default function Home() {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [featuredProviders, setFeaturedProviders] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('Chennai');
  const [userCoords, setUserCoords] = useState(null);
  const [locating, setLocating] = useState(false);
  const [chatProvider, setChatProvider] = useState(null);

  useEffect(() => {
    // Fetch dynamic categories
    axios.get('/api/categories')
      .then(res => {
        if (res.data.success) {
          setCategories(res.data.categories);
        }
      })
      .catch(() => {});

    // Fetch featured/top providers
    axios.get('/api/providers/search?sortBy=relevance')
      .then(res => {
        if (res.data.success) {
          setFeaturedProviders(res.data.providers.slice(0, 4));
        }
      })
      .catch(() => {});
  }, []);

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
        setLocationQuery('Current Location');
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        alert('Could not determine your exact location. You can enter your PIN code or city.');
      }
    );
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.append('keyword', searchQuery.trim());
    if (locationQuery.trim() && locationQuery !== 'Current Location') {
      params.append('location', locationQuery.trim());
    }
    if (userCoords) {
      params.append('lat', userCoords.lat);
      params.append('lng', userCoords.lng);
    }
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-900 via-slate-900 to-slate-950 text-white pt-16 pb-24 lg:pt-24 lg:pb-32">
        {/* Subtle decorative circles */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-brand-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 rounded-full bg-blue-600/10 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-300 text-xs font-semibold tracking-wide uppercase">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Trusted On-Demand Marketplace
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
              Every Essential Service, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-sky-300">
                All in One Place.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 font-normal max-w-2xl mx-auto leading-relaxed">
              Book certified electricians, plumbers, doctors, AC mechanics, tutors, and cleaners in minutes. Verified professionals, transparent prices, guaranteed satisfaction.
            </p>
          </div>

          {/* Prominent Search Bar */}
          <div className="mt-10 max-w-4xl mx-auto">
            <form
              onSubmit={handleSearchSubmit}
              className="bg-white p-3 rounded-3xl shadow-2xl shadow-black/30 border border-white/20 flex flex-col md:flex-row items-center gap-2"
            >
              {/* Service query input */}
              <div className="flex-1 flex items-center gap-3 w-full px-4 py-2 border-b md:border-b-0 md:border-r border-slate-200">
                <Search className="w-5 h-5 text-brand-600 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full text-slate-900 placeholder:text-slate-400 text-sm font-medium focus:outline-hidden"
                />
              </div>

              {/* Location input with Geolocation button */}
              <div className="flex-1 flex items-center gap-2 w-full px-4 py-2">
                <MapPin className="w-5 h-5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={locationQuery}
                  onChange={(e) => {
                    setLocationQuery(e.target.value);
                    setUserCoords(null);
                  }}
                  placeholder={t('locationPlaceholder')}
                  className="w-full text-slate-900 placeholder:text-slate-400 text-sm font-medium focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={handleUseLocation}
                  disabled={locating}
                  className="p-2 text-slate-500 hover:text-brand-600 rounded-lg hover:bg-slate-100 transition-colors shrink-0 flex items-center gap-1 text-xs font-semibold"
                  title="Detect GPS Location"
                >
                  <LocateFixed className={`w-4 h-4 ${locating ? 'animate-spin text-brand-600' : ''}`} />
                  <span className="hidden sm:inline">GPS</span>
                </button>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                className="w-full md:w-auto px-8 py-4 bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm rounded-2xl shadow-lg shadow-brand-600/30 transition-all flex items-center justify-center gap-2 shrink-0"
              >
                <span>{t('findServices')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick popular tags */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
              <span className="font-semibold text-slate-300">Popular:</span>
              <button onClick={() => navigate('/search?subcategory=electricians')} className="hover:text-white underline">Electricians</button>
              <span>•</span>
              <button onClick={() => navigate('/search?subcategory=plumbers')} className="hover:text-white underline">Plumbers</button>
              <span>•</span>
              <button onClick={() => navigate('/search?subcategory=ac-appliance-repair')} className="hover:text-white underline">AC Repair</button>
              <span>•</span>
              <button onClick={() => navigate('/search?subcategory=doctors-specialists')} className="hover:text-white underline">Home Doctors</button>
              <span>•</span>
              <button onClick={() => navigate('/search?subcategory=cleaning-professionals')} className="hover:text-white underline">Deep Cleaning</button>
            </div>
          </div>

          {/* Quick Platform Metrics */}
          <div className="mt-14 pt-10 border-t border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <p className="text-2xl sm:text-3xl font-black text-white">100%</p>
              <p className="text-xs text-slate-400 font-medium mt-1">Verified Backgrounds</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-white">4.9 / 5</p>
              <p className="text-xs text-slate-400 font-medium mt-1">Average Customer Rating</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-white">30 Min</p>
              <p className="text-xs text-slate-400 font-medium mt-1">Doorstep Response Time</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-white">₹0 Hidden</p>
              <p className="text-xs text-slate-400 font-medium mt-1">Upfront Transparent Pricing</p>
            </div>
          </div>

        </div>
      </section>

      {/* Dynamic Categories Section */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {t('categoriesTitle')}
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            {t('categoriesSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {categories.map((cat, idx) => (
            <div
              key={cat.id}
              className="bg-white rounded-3xl border border-slate-200/80 p-7 shadow-xs hover:shadow-xl hover:border-brand-200 transition-all duration-300 flex flex-col"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-md ${
                  idx === 0 ? 'bg-blue-600 shadow-blue-500/20' :
                  idx === 1 ? 'bg-emerald-600 shadow-emerald-500/20' :
                  'bg-indigo-600 shadow-indigo-500/20'
                }`}>
                  <IconRenderer name={cat.icon} className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{cat.name}</h3>
                  <p className="text-xs text-slate-500">{cat.subcategories?.length} essential specialties</p>
                </div>
              </div>

              <p className="text-xs text-slate-600 mb-6 leading-relaxed">
                {cat.description}
              </p>

              {/* Subcategories pills */}
              <div className="space-y-2 mb-6 flex-1">
                {cat.subcategories?.map(sub => (
                  <Link
                    key={sub.id}
                    to={`/search?subcategory=${sub.slug}`}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 text-xs font-semibold text-slate-700 transition-colors group"
                  >
                    <span className="flex items-center gap-2">
                      <IconRenderer name={sub.icon} className="w-4 h-4 text-slate-400 group-hover:text-brand-600 transition-colors" />
                      <span>{sub.name}</span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all" />
                  </Link>
                ))}
              </div>

              <Link
                to={`/search?category=${cat.slug}`}
                className="w-full py-3 bg-slate-100 hover:bg-brand-50 hover:text-brand-600 text-slate-800 text-xs font-bold rounded-xl text-center transition-colors block"
              >
                Explore all {cat.name} →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Featured / Top Rated Providers */}
      <section className="py-16 bg-slate-100/70 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 mb-2">
                <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                Top Rated & Verified
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Recommended Service Experts
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                High satisfaction scores and background-cleared documentation.
              </p>
            </div>

            <Link
              to="/search"
              className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
            >
              <span>View all professionals</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProviders.map(prov => (
              <ProviderCard
                key={prov.id}
                provider={prov}
                onOpenChat={(p) => setChatProvider(p)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4-Step User Flow: How It Works */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">Simple 4-Step Process</span>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            How Service Hub Works
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            No endless phone calls or unvetted contractors. Everything handled in one unified dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center relative">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 font-extrabold text-lg rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-100">
              1
            </div>
            <h4 className="font-bold text-slate-900 text-base mb-2">Select Category</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Choose from Home Maintenance, Healthcare, or Essentials. Filter by your PIN code or GPS.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center relative">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 font-extrabold text-lg rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-100">
              2
            </div>
            <h4 className="font-bold text-slate-900 text-base mb-2">Compare Profiles</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Review verified badges, customer reviews, photo galleries, and transparent fixed rate cards.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center relative">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 font-extrabold text-lg rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-100">
              3
            </div>
            <h4 className="font-bold text-slate-900 text-base mb-2">Book Slot or Quote</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Pick your preferred date & time slot, add address instructions, or request custom quotes.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center relative">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 font-extrabold text-lg rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-100">
              4
            </div>
            <h4 className="font-bold text-slate-900 text-base mb-2">Service & Verified Pay</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Professional delivers the service. Pay safely online and leave verified feedback.
            </p>
          </div>
        </div>
      </section>

      {/* For Providers CTA Banner */}
      <section className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl text-center md:text-left">
            <span className="px-3 py-1 bg-white/20 text-white rounded-full text-xs font-bold uppercase tracking-wider">
              Expand Your Business
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight">
              Are you a service professional or healthcare provider?
            </h2>
            <p className="text-blue-100 text-sm leading-relaxed">
              Get discovered by thousands of customers in your city. Receive confirmed bookings, manage calendars, and boost credibility with verified badges.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <Link
              to="/login?role=PROVIDER"
              className="px-8 py-3.5 bg-white text-brand-700 font-bold text-sm rounded-xl shadow-lg hover:bg-slate-50 transition-colors"
            >
              Register as Provider
            </Link>
            <Link
              to="/pricing"
              className="px-6 py-3.5 bg-blue-900/40 hover:bg-blue-900/60 border border-white/30 text-white font-semibold text-sm rounded-xl transition-colors"
            >
              View Subscription Plans
            </Link>
          </div>
        </div>
      </section>

      {/* In App Chat Modal */}
      {chatProvider && (
        <InAppChatModal
          isOpen={Boolean(chatProvider)}
          onClose={() => setChatProvider(null)}
          partnerUser={chatProvider.user}
          providerProfile={chatProvider}
        />
      )}

    </div>
  );
}
