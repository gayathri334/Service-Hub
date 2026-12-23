import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';

// Components
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';

// Pages
import Home from './pages/Home';
import SearchResults from './pages/SearchResults';
import ProviderProfile from './pages/ProviderProfile';
import BookingFlow from './pages/BookingFlow';
import Checkout from './pages/Checkout';
import CustomerDashboard from './pages/CustomerDashboard';
import ProviderDashboard from './pages/ProviderDashboard';
import ProviderOnboarding from './pages/ProviderOnboarding';
import AdminPanel from './pages/AdminPanel';
import LoginRegister from './pages/LoginRegister';
import PricingPlans from './pages/PricingPlans';
import { AboutPage, ContactPage, PrivacyPolicyPage, TermsPage } from './pages/StaticPages';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LanguageProvider>
          <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900 font-sans">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/search" element={<SearchResults />} />
                <Route path="/provider/:id" element={<ProviderProfile />} />
                <Route path="/book/:serviceId" element={<BookingFlow />} />
                <Route path="/checkout/:bookingId" element={<Checkout />} />
                <Route path="/customer/dashboard" element={<CustomerDashboard />} />
                <Route path="/provider/dashboard" element={<ProviderDashboard />} />
                <Route path="/provider/onboarding" element={<ProviderOnboarding />} />
                <Route path="/admin" element={<AdminPanel />} />
                <Route path="/login" element={<LoginRegister />} />
                <Route path="/pricing" element={<PricingPlans />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/privacy" element={<PrivacyPolicyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </LanguageProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
