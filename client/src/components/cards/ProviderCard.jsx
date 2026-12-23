import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Star, MapPin, Clock, Heart, MessageCircle, Phone, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import axios from 'axios';

export default function ProviderCard({ provider, onOpenChat }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [isFav, setIsFav] = useState(false);

  const toggleFav = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to save favorite providers.');
      return;
    }
    try {
      const res = await axios.post('/api/providers/favorite', { providerId: provider.id });
      if (res.data.success) {
        setIsFav(res.data.isFavorite);
      }
    } catch (e) {}
  };

  const minPrice = provider.services?.length
    ? Math.min(...provider.services.map(s => s.price))
    : 299;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 hover:border-brand-300 hover:shadow-xl transition-all duration-200 overflow-hidden flex flex-col group">
      
      {/* Top Banner / Image & Badges */}
      <div className="relative p-5 pb-3 flex items-start gap-4">
        <div className="relative">
          <img
            src={provider.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(provider.businessName)}`}
            alt={provider.businessName}
            className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shadow-xs"
          />
          {provider.isVerified && (
            <span
              className="absolute -bottom-1 -right-1 bg-emerald-600 text-white p-0.5 rounded-full ring-2 ring-white"
              title="Identity & Qualification Verified"
            >
              <ShieldCheck className="w-4 h-4" />
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            {provider.isFeatured && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800">
                <Sparkles className="w-3 h-3 text-amber-600" />
                Featured
              </span>
            )}
            <button
              onClick={toggleFav}
              className={`p-1.5 rounded-full hover:bg-slate-100 transition-colors ml-auto ${
                isFav ? 'text-red-500 fill-red-500' : 'text-slate-400'
              }`}
              title="Save Provider"
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
            </button>
          </div>

          <Link
            to={`/provider/${provider.id}`}
            className="text-base font-bold text-slate-900 group-hover:text-brand-600 transition-colors block truncate mt-1"
          >
            {provider.businessName}
          </Link>

          <p className="text-xs text-slate-500 truncate flex items-center gap-1 mt-0.5">
            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
            {provider.area}, {provider.city} {provider.pincode && `• ${provider.pincode}`}
          </p>
        </div>
      </div>

      {/* Ratings & Metrics */}
      <div className="px-5 py-2.5 bg-slate-50/70 border-y border-slate-100 flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5 font-bold text-slate-900">
          <span className="flex items-center text-amber-500">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          </span>
          <span>{provider.ratingAvg.toFixed(1)}</span>
          <span className="text-slate-400 font-normal">({provider.ratingCount} reviews)</span>
        </div>

        {provider.distanceKm !== null && provider.distanceKm !== undefined && (
          <span className="text-brand-700 bg-brand-50 font-bold px-2 py-0.5 rounded-md text-[11px]">
            {provider.distanceKm} km away
          </span>
        )}

        <div className="text-slate-500 text-[11px] font-medium">
          {provider.experienceYears}+ yrs exp
        </div>
      </div>

      {/* Services pills */}
      <div className="px-5 py-3 flex-1">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Top Services</p>
        <div className="flex flex-wrap gap-1.5">
          {provider.services?.slice(0, 3).map(service => (
            <span
              key={service.id}
              className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs rounded-lg font-medium truncate max-w-[200px]"
            >
              {service.name}
            </span>
          ))}
          {provider.services?.length > 3 && (
            <span className="px-2 py-1 text-slate-400 text-[11px] font-medium">
              +{provider.services.length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Bottom Action Footer */}
      <div className="p-4 pt-2 border-t border-slate-100 flex items-center justify-between gap-2 mt-auto">
        <div>
          <span className="text-[10px] text-slate-400 block font-medium leading-none">Starting from</span>
          <span className="text-base font-extrabold text-slate-900">₹{minPrice}</span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Quick Chat */}
          {onOpenChat && (
            <button
              onClick={() => onOpenChat(provider)}
              className="p-2 border border-slate-200 hover:border-brand-500 text-slate-700 hover:text-brand-600 rounded-xl transition-colors"
              title="Chat with Provider"
            >
              <MessageCircle className="w-4 h-4" />
            </button>
          )}

          <Link
            to={`/provider/${provider.id}`}
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-xs hover:shadow-md transition-all whitespace-nowrap"
          >
            {t('viewProfile')}
          </Link>
        </div>
      </div>

    </div>
  );
}
