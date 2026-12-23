import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import {
  Search,
  MapPin,
  LocateFixed,
  Filter,
  SlidersHorizontal,
  Star,
  ShieldCheck,
  Clock,
  ArrowUpDown,
  X,
  AlertCircle
} from 'lucide-react';
import ProviderCard from '../components/cards/ProviderCard';
import InAppChatModal from '../components/chat/InAppChatModal';
import { useLanguage } from '../contexts/LanguageContext';

export default function SearchResults() {
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  // URL search params
  const queryParams = new URLSearchParams(location.search);
  const initialKeyword = queryParams.get('keyword') || '';
  const initialCategory = queryParams.get('category') || '';
  const initialSubcategory = queryParams.get('subcategory') || '';
  const initialLocation = queryParams.get('location') || '';
  const initialLat = queryParams.get('lat') || '';
  const initialLng = queryParams.get('lng') || '';

  // Filter states
  const [keyword, setKeyword] = useState(initialKeyword);
  const [locInput, setLocInput] = useState(initialLocation);
  const [userCoords, setUserCoords] = useState(initialLat && initialLng ? { lat: initialLat, lng: initialLng } : null);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedSubcategory, setSelectedSubcategory] = useState(initialSubcategory);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [minRating, setMinRating] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('relevance');

  // UI state
  const [categories, setCategories] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [chatProvider, setChatProvider] = useState(null);
  const [locating, setLocating] = useState(false);

  // Fetch categories on mount
  useEffect(() => {
    axios.get('/api/categories')
      .then(res => {
        if (res.data.success) {
          setCategories(res.data.categories);
        }
      })
      .catch(() => {});
  }, []);

  // Fetch search results whenever filters change
  useEffect(() => {
    fetchProviders();
  }, [selectedCategory, selectedSubcategory, verifiedOnly, availableOnly, minRating, minPrice, maxPrice, sortBy, userCoords]);

  const fetchProviders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (keyword.trim()) params.append('keyword', keyword.trim());
      if (locInput.trim() && !userCoords) params.append('location', locInput.trim());
      if (userCoords) {
        params.append('lat', userCoords.lat);
        params.append('lng', userCoords.lng);
      }
      if (selectedSubcategory) params.append('subcategory', selectedSubcategory);
      else if (selectedCategory) params.append('category', selectedCategory);
      if (verifiedOnly) params.append('verifiedOnly', 'true');
      if (availableOnly) params.append('availableOnly', 'true');
      if (minRating) params.append('minRating', minRating);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);
      if (sortBy) params.append('sortBy', sortBy);

      const res = await axios.get(`/api/providers/search?${params.toString()}`);
      if (res.data.success) {
        setProviders(res.data.providers);
      }
    } catch (err) {
      console.error('Fetch providers error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProviders();
  };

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
        setLocInput('Current Location');
        setLocating(false);
      },
      () => {
        setLocating(false);
        alert('Could not determine your GPS location. Please type your area or PIN code.');
      }
    );
  };

  const clearFilters = () => {
    setSelectedCategory('');
    setSelectedSubcategory('');
    setVerifiedOnly(false);
    setAvailableOnly(false);
    setMinRating('');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('relevance');
    setKeyword('');
    setLocInput('');
    setUserCoords(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Search & Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs mb-6">
          <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row items-center gap-3">
            <div className="flex-1 flex items-center gap-2 w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Search services or provider names..."
                className="w-full bg-transparent text-xs sm:text-sm font-medium text-slate-900 focus:outline-hidden"
              />
            </div>

            <div className="flex-1 flex items-center gap-2 w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={locInput}
                onChange={(e) => {
                  setLocInput(e.target.value);
                  setUserCoords(null);
                }}
                placeholder="City, area, or PIN code"
                className="w-full bg-transparent text-xs sm:text-sm font-medium text-slate-900 focus:outline-hidden"
              />
              <button
                type="button"
                onClick={handleUseLocation}
                disabled={locating}
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 shrink-0 px-2 py-1 rounded-md hover:bg-white"
                title="Detect GPS"
              >
                <LocateFixed className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
                <span>GPS</span>
              </button>
            </div>

            <button
              type="submit"
              className="w-full md:w-auto px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors shrink-0"
            >
              Search
            </button>

            {/* Mobile filter toggle */}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="md:hidden w-full flex items-center justify-center gap-2 px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters & Sorting</span>
            </button>
          </form>
        </div>

        {/* Main Content Layout: Sidebar + Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Desktop Filter Sidebar */}
          <aside className={`md:block ${mobileFilterOpen ? 'block' : 'hidden'} md:col-span-1 bg-white p-5 rounded-2xl border border-slate-200 space-y-6 self-start sticky top-24`}>
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Filter className="w-4 h-4 text-brand-600" />
                Filters
              </span>
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs text-brand-600 hover:text-brand-800 font-semibold"
              >
                Reset All
              </button>
            </div>

            {/* Sort Options */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                Sort Results By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:outline-hidden"
              >
                <option value="relevance">Relevance & Featured</option>
                <option value="rating">Highest Rated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                {userCoords && <option value="distance">Nearest Distance (GPS)</option>}
              </select>
            </div>

            {/* Categories & Subcategories */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                Service Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setSelectedSubcategory('');
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:outline-hidden mb-2"
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.slug}>{cat.name}</option>
                ))}
              </select>

              {/* Subcategories */}
              {selectedCategory && (
                <div className="pl-2 border-l-2 border-brand-200 space-y-1">
                  <span className="text-[11px] font-semibold text-slate-500 block mb-1">Subcategory:</span>
                  {categories.find(c => c.slug === selectedCategory)?.subcategories.map(sub => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSelectedSubcategory(selectedSubcategory === sub.slug ? '' : sub.slug)}
                      className={`block text-xs py-1 text-left w-full rounded-md px-2 transition-colors ${
                        selectedSubcategory === sub.slug
                          ? 'bg-brand-50 text-brand-700 font-bold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      • {sub.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Toggles: Verified & Availability */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => setVerifiedOnly(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500 w-4 h-4"
                />
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Verified Providers Only
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(e) => setAvailableOnly(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500 w-4 h-4"
                />
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  Available Today
                </span>
              </label>
            </div>

            {/* Min Rating Filter */}
            <div className="pt-2 border-t border-slate-100">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                Minimum Rating
              </label>
              <div className="flex gap-1.5">
                {['', '4.0', '4.5', '4.8'].map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setMinRating(val)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      minRating === val
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {val === '' ? 'All' : `${val}★`}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="pt-2 border-t border-slate-100">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                Price Range (₹)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                />
                <span className="text-slate-400">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                />
              </div>
            </div>

          </aside>

          {/* Results Grid */}
          <main className="md:col-span-3">
            
            {/* Header with active pills & count */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-slate-200 gap-2">
              <div>
                <h1 className="text-xl font-extrabold text-slate-900">
                  {selectedSubcategory ? selectedSubcategory.replace(/-/g, ' ') : selectedCategory ? selectedCategory.replace(/-/g, ' ') : 'All Service Providers'}
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Found <span className="font-bold text-slate-900">{providers.length}</span> trusted professionals ready in your area
                </p>
              </div>

              {/* Active Filter Badges */}
              <div className="flex flex-wrap gap-1.5">
                {verifiedOnly && (
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-xs rounded-full font-medium flex items-center gap-1">
                    Verified <X className="w-3 h-3 cursor-pointer" onClick={() => setVerifiedOnly(false)} />
                  </span>
                )}
                {availableOnly && (
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded-full font-medium flex items-center gap-1">
                    Available Today <X className="w-3 h-3 cursor-pointer" onClick={() => setAvailableOnly(false)} />
                  </span>
                )}
                {minRating && (
                  <span className="px-2 py-0.5 bg-amber-50 text-amber-700 text-xs rounded-full font-medium flex items-center gap-1">
                    {minRating}★+ <X className="w-3 h-3 cursor-pointer" onClick={() => setMinRating('')} />
                  </span>
                )}
              </div>
            </div>

            {/* Results Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 py-12">
                {[1, 2, 3, 4, 5, 6].map(n => (
                  <div key={n} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 animate-pulse">
                    <div className="flex gap-3">
                      <div className="w-14 h-14 bg-slate-200 rounded-2xl" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-slate-200 rounded-md w-3/4" />
                        <div className="h-3 bg-slate-200 rounded-md w-1/2" />
                      </div>
                    </div>
                    <div className="h-8 bg-slate-100 rounded-xl" />
                    <div className="h-10 bg-slate-200 rounded-xl" />
                  </div>
                ))}
              </div>
            ) : providers.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-md mx-auto my-8">
                <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900 mb-1">No service providers found</h3>
                <p className="text-xs text-slate-500 mb-4">
                  Try widening your search filters, resetting distance, or checking a different category.
                </p>
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {providers.map(prov => (
                  <ProviderCard
                    key={prov.id}
                    provider={prov}
                    onOpenChat={(p) => setChatProvider(p)}
                  />
                ))}
              </div>
            )}

          </main>

        </div>

      </div>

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
