import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  Wrench,
  Search,
  Bell,
  User,
  LogOut,
  ShieldCheck,
  Briefcase,
  Heart,
  Calendar,
  Menu,
  X,
  ChevronDown,
  Globe,
  Sparkles
} from 'lucide-react';
import axios from 'axios';

export default function Navbar() {
  const { user, logout, notifications, markNotificationRead } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [categoriesDropdownOpen, setCategoriesDropdownOpen] = useState(false);

  useEffect(() => {
    axios.get('/api/categories')
      .then(res => {
        if (res.data.success) {
          setCategories(res.data.categories);
        }
      })
      .catch(() => {});
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Tagline */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-brand-600 to-blue-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform">
              <Wrench className="w-6 h-6" />
            </div>
            <div>
              <span className="text-2xl font-black tracking-tight text-slate-900 group-hover:text-brand-600 transition-colors">
                Service<span className="text-brand-600">Hub</span>
              </span>
              <p className="text-[11px] font-medium text-slate-600 hidden sm:block">
                {t('tagline')}
              </p>
            </div>
          </Link>

          {/* Center Navigation: Categories Dropdown */}
          <div className="hidden md:flex items-center gap-6">
            <div className="relative">
              <button
                onClick={() => setCategoriesDropdownOpen(!categoriesDropdownOpen)}
                className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-brand-600 py-2 transition-colors"
              >
                <span>{t('allCategories')}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${categoriesDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {categoriesDropdownOpen && (
                <div
                  onMouseLeave={() => setCategoriesDropdownOpen(false)}
                  className="absolute left-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                >
                  {categories.map(cat => (
                    <div key={cat.id} className="mb-2 last:mb-0">
                      <Link
                        to={`/search?category=${cat.slug}`}
                        onClick={() => setCategoriesDropdownOpen(false)}
                        className="flex items-center justify-between px-3 py-2 text-sm font-bold text-slate-900 hover:bg-brand-50 hover:text-brand-600 rounded-xl transition-colors"
                      >
                        <span>{cat.name}</span>
                        <span className="text-xs text-slate-600 font-medium">{cat.subcategories.length} services</span>
                      </Link>
                      <div className="pl-4 pr-1 py-1 space-y-1">
                        {cat.subcategories.slice(0, 3).map(sub => (
                          <Link
                            key={sub.id}
                            to={`/search?subcategory=${sub.slug}`}
                            onClick={() => setCategoriesDropdownOpen(false)}
                            className="block text-xs text-slate-700 hover:text-brand-600 hover:underline py-0.5"
                          >
                            • {sub.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/search"
              className="text-sm font-semibold text-slate-700 hover:text-brand-600 transition-colors flex items-center gap-1.5"
            >
              <Search className="w-4 h-4 text-slate-600" />
              <span>Explore Services</span>
            </Link>

            <Link
              to="/pricing"
              className="text-sm font-semibold text-slate-700 hover:text-brand-600 transition-colors flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Plans & Pricing</span>
            </Link>
          </div>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-4">
            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              title="Toggle English / தமிழ்"
            >
              <Globe className="w-3.5 h-3.5 text-brand-600" />
              <span>{lang === 'en' ? 'தமிழ்' : 'English'}</span>
            </button>

            {/* Notifications */}
            {user && (
              <div className="relative">
                <button
                  onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                  className="relative p-2.5 rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                  aria-label="View notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 p-3 z-50">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
                      <span className="text-xs font-bold uppercase text-slate-600">Notifications</span>
                      <span className="text-xs text-brand-600 font-semibold">{unreadCount} new</span>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-600 text-center py-4">No notifications yet.</p>
                    ) : (
                      <div className="max-h-64 overflow-y-auto space-y-2">
                        {notifications.map(n => (
                          <div
                            key={n.id}
                            onClick={() => markNotificationRead(n.id)}
                            className={`p-2.5 rounded-xl text-xs cursor-pointer transition-colors ${
                              n.isRead ? 'bg-slate-50 text-slate-600' : 'bg-brand-50/70 border border-brand-100 text-slate-900 font-medium'
                            }`}
                          >
                            <p className="font-semibold text-slate-900">{n.title}</p>
                            <p className="text-[11px] text-slate-600 mt-0.5">{n.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Logged in User Menu */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2.5 p-1.5 pl-3 pr-2 rounded-full border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all"
                >
                  <span className="text-xs font-bold text-slate-800 max-w-[120px] truncate">{user.name}</span>
                  <img
                    src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}`}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover border border-slate-200"
                  />
                  <ChevronDown className="w-3.5 h-3.5 text-slate-600" />
                </button>

                {userDropdownOpen && (
                  <div
                    onMouseLeave={() => setUserDropdownOpen(false)}
                    className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-in fade-in"
                  >
                    <div className="px-3 py-2 border-b border-slate-100 mb-1">
                      <p className="text-xs font-semibold text-slate-900">{user.name}</p>
                      <p className="text-[11px] text-slate-600 truncate">{user.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase bg-brand-100 text-brand-700">
                        {user.role}
                      </span>
                    </div>

                    {user.role === 'ADMIN' && (
                      <Link
                        to="/admin"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-indigo-600 hover:bg-indigo-50 rounded-xl"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        Admin Command Center
                      </Link>
                    )}

                    {user.role === 'PROVIDER' && (
                      <>
                        <Link
                          to="/provider/dashboard"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-xl"
                        >
                          <Briefcase className="w-4 h-4 text-brand-600" />
                          Provider Dashboard
                        </Link>
                        <Link
                          to="/provider/onboarding"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-xl"
                        >
                          <ShieldCheck className="w-4 h-4 text-emerald-600" />
                          Verification Documents
                        </Link>
                      </>
                    )}

                    <Link
                      to="/customer/dashboard"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-xl"
                    >
                      <Calendar className="w-4 h-4 text-brand-600" />
                      My Bookings & Orders
                    </Link>

                    <button
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-colors mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      {t('logout')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login?role=PROVIDER"
                  className="text-xs font-bold text-slate-700 hover:text-brand-600 px-3 py-2 transition-colors hidden lg:block"
                >
                  {t('becomeProvider')}
                </Link>
                <Link
                  to="/login"
                  className="px-4 py-2 text-xs font-bold text-slate-700 hover:text-slate-900 border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  {t('login')}
                </Link>
                <Link
                  to="/login?register=true"
                  className="px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-sm hover:shadow-md transition-all"
                >
                  {t('register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleLanguage}
              className="p-2 text-xs font-bold text-slate-700 bg-slate-100 rounded-lg"
            >
              {lang === 'en' ? 'TA' : 'EN'}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-700 rounded-lg hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-3">
          <Link
            to="/search"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-semibold text-slate-800 py-2"
          >
            Explore All Services
          </Link>
          <Link
            to="/pricing"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-semibold text-slate-800 py-2"
          >
            Provider Subscription Plans
          </Link>

          {user ? (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <p className="text-xs font-bold text-slate-600">Logged in as {user.name} ({user.role})</p>
              {user.role === 'ADMIN' && (
                <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-bold text-indigo-600 py-1">
                  Admin Panel
                </Link>
              )}
              {user.role === 'PROVIDER' && (
                <Link to="/provider/dashboard" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-bold text-brand-600 py-1">
                  Provider Dashboard
                </Link>
              )}
              <Link to="/customer/dashboard" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-semibold text-slate-700 py-1">
                My Bookings & Profile
              </Link>
              <button
                onClick={() => { logout(); setMobileMenuOpen(false); }}
                className="w-full text-left text-sm font-bold text-red-600 py-2"
              >
                Log Out
              </button>
            </div>
          ) : (
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 text-center text-sm font-bold text-slate-800 border border-slate-300 rounded-xl"
              >
                {t('login')}
              </Link>
              <Link
                to="/login?register=true"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 text-center text-sm font-bold text-white bg-brand-600 rounded-xl"
              >
                {t('register')}
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
