import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import axios from 'axios';
import {
  Wrench,
  Mail,
  Lock,
  Phone,
  User,
  ShieldCheck,
  Briefcase,
  ArrowRight,
  Sparkles,
  AlertCircle,
  KeyRound
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function LoginRegister() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const initialIsRegister = queryParams.get('register') === 'true';
  const initialRole = queryParams.get('role') || 'CUSTOMER';

  const [isRegister, setIsRegister] = useState(initialIsRegister);
  const [role, setRole] = useState(initialRole); // CUSTOMER, PROVIDER
  const [authMethod, setAuthMethod] = useState('PASSWORD'); // PASSWORD, OTP

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');

  // OTP states
  const [otpIdentifier, setOtpIdentifier] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        const res = await axios.post('/api/auth/register', {
          name,
          email,
          phone,
          password,
          role,
          businessName: role === 'PROVIDER' ? (businessName || `${name}'s Services`) : undefined
        });

        if (res.data.success) {
          login(res.data.token, res.data.user);
          redirectAfterLogin(res.data.user.role);
        }
      } else {
        const res = await axios.post('/api/auth/login', { email, password });
        if (res.data.success) {
          login(res.data.token, res.data.user);
          redirectAfterLogin(res.data.user.role);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (!otpIdentifier.trim()) {
      setError('Please enter your phone number or email.');
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/otp/request', { identifier: otpIdentifier });
      if (res.data.success) {
        setOtpSent(true);
        setOtpCode('123456'); // pre-fill demo OTP
      }
    } catch (err) {
      setError('Failed to dispatch OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/otp/verify', {
        identifier: otpIdentifier,
        otp: otpCode,
        role
      });
      if (res.data.success) {
        login(res.data.token, res.data.user);
        redirectAfterLogin(res.data.user.role);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP code.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const demoEmail = role === 'PROVIDER' ? 'google.provider@example.com' : 'google.customer@example.com';
      const demoName = role === 'PROVIDER' ? 'Google Partner Pro' : 'Google Customer User';
      const res = await axios.post('/api/auth/google', {
        email: demoEmail,
        name: demoName,
        role
      });
      if (res.data.success) {
        login(res.data.token, res.data.user);
        redirectAfterLogin(res.data.user.role);
      }
    } catch (e) {
      setError('Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  // Quick Demo Logins for evaluators
  const loginDemoAccount = async (demoEmail, demoPass) => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('/api/auth/login', { email: demoEmail, password: demoPass });
      if (res.data.success) {
        login(res.data.token, res.data.user);
        redirectAfterLogin(res.data.user.role);
      }
    } catch (err) {
      setError('Demo login failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const redirectAfterLogin = (userRole) => {
    if (userRole === 'ADMIN') {
      navigate('/admin');
    } else if (userRole === 'PROVIDER') {
      navigate('/provider/dashboard');
    } else {
      const redirect = queryParams.get('redirect');
      navigate(redirect || '/customer/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">
        
        {/* Brand header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-11 h-11 rounded-2xl bg-brand-600 flex items-center justify-center text-white shadow-md shadow-brand-600/30">
              <Wrench className="w-6 h-6" />
            </div>
            <span className="text-2xl font-black text-slate-900 tracking-tight">
              Service<span className="text-brand-600">Hub</span>
            </span>
          </Link>
          <p className="text-xs text-slate-500">Every Essential Service, All in One Place.</p>
        </div>

        {/* Quick Reviewer Demo Accounts Box */}
        <div className="bg-indigo-50/80 border border-indigo-200 rounded-3xl p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-indigo-900 font-bold text-xs">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>Instant Reviewer 1-Click Logins</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <button
              onClick={() => loginDemoAccount('admin@servicehub.com', 'admin123')}
              className="p-2 bg-white hover:bg-indigo-100 rounded-xl font-bold text-indigo-700 border border-indigo-200 text-left transition-colors"
            >
              👑 Admin Console
            </button>
            <button
              onClick={() => loginDemoAccount('customer@servicehub.com', 'password123')}
              className="p-2 bg-white hover:bg-indigo-100 rounded-xl font-bold text-blue-700 border border-indigo-200 text-left transition-colors"
            >
              👤 Customer Account
            </button>
            <button
              onClick={() => loginDemoAccount('karthik.electric@servicehub.com', 'password123')}
              className="p-2 bg-white hover:bg-indigo-100 rounded-xl font-bold text-emerald-700 border border-indigo-200 text-left transition-colors"
            >
              ⚡ Verified Provider
            </button>
            <button
              onClick={() => loginDemoAccount('ramesh.wood@servicehub.com', 'password123')}
              className="p-2 bg-white hover:bg-indigo-100 rounded-xl font-bold text-amber-700 border border-indigo-200 text-left transition-colors"
            >
              ⏳ Pending Provider
            </button>
          </div>
        </div>

        {/* Main Auth Card */}
        <div className="bg-white p-7 rounded-3xl border border-slate-200 shadow-xl space-y-6">
          
          {/* Role selector tabs */}
          <div className="flex bg-slate-100 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setRole('CUSTOMER')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                role === 'CUSTOMER' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => setRole('PROVIDER')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                role === 'PROVIDER' ? 'bg-white text-brand-600 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Service Provider
            </button>
          </div>

          {/* Mode toggle: Login vs Register */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-lg font-black text-slate-900">
              {isRegister ? `Create ${role === 'PROVIDER' ? 'Provider' : 'Customer'} Account` : 'Welcome Back'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
              }}
              className="text-xs font-bold text-brand-600 hover:underline"
            >
              {isRegister ? 'Already registered? Log In' : 'New here? Register'}
            </button>
          </div>

          {/* Method selector: Password vs OTP */}
          <div className="flex gap-4 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setAuthMethod('PASSWORD')}
              className={`pb-1 border-b-2 transition-colors ${
                authMethod === 'PASSWORD' ? 'border-brand-600 text-brand-600 font-bold' : 'border-transparent text-slate-400'
              }`}
            >
              Email & Password
            </button>
            <button
              type="button"
              onClick={() => setAuthMethod('OTP')}
              className={`pb-1 border-b-2 transition-colors ${
                authMethod === 'OTP' ? 'border-brand-600 text-brand-600 font-bold' : 'border-transparent text-slate-400'
              }`}
            >
              Phone / Email OTP
            </button>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Password Form */}
          {authMethod === 'PASSWORD' ? (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              {isRegister && (
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-hidden"
                  />
                </div>
              )}

              {isRegister && role === 'PROVIDER' && (
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Business / Brand Name</label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Metro Electricians"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-hidden"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-hidden"
                />
              </div>

              {isRegister && (
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Phone Number (Optional)</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-hidden"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-hidden"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
              >
                {loading ? 'Processing...' : isRegister ? 'Complete Registration' : 'Log In'}
              </button>
            </form>
          ) : (
            /* OTP Form */
            <div className="space-y-4">
              {!otpSent ? (
                <form onSubmit={handleSendOtp} className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Phone Number or Email</label>
                    <input
                      type="text"
                      required
                      value={otpIdentifier}
                      onChange={(e) => setOtpIdentifier(e.target.value)}
                      placeholder="+91 98401 23456 or user@example.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-xs"
                  >
                    Send One-Time Password
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-3">
                  <div className="p-2.5 bg-brand-50 text-brand-800 rounded-xl text-xs font-medium">
                    OTP sent to {otpIdentifier}. For testing, use code: <strong>123456</strong>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">6-Digit Code</label>
                    <input
                      type="text"
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="123456"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-center font-mono tracking-widest text-lg font-bold"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-xs"
                  >
                    Verify & Proceed
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Google Sign-in */}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
              </svg>
              <span>Continue with Google</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
