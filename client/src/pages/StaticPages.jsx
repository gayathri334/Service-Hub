import React, { useState } from 'react';
import { ShieldCheck, Mail, Phone, MapPin, CheckCircle2 } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">Our Mission</span>
          <h1 className="text-3xl font-black text-slate-900">About Service Hub</h1>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            "Every Essential Service, All in One Place."
          </p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <p>
            Service Hub was founded to eliminate the chaos of searching across fragmented directories, unverified classifieds, and offline referral networks. Whether you need an electrician during an urgent power outage, an elderly home medical consult, or reliable packers and movers, Service Hub brings trusted professionals under one single, verified platform.
          </p>
          <p>
            Every service professional on our platform undergoes a rigorous onboarding verification process, including government photo ID matching, trade certification audit, and work experience checks.
          </p>

          <h3 className="text-base font-bold text-slate-900 pt-4">Core Principles</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <h4 className="font-bold text-slate-900 text-xs mb-1">100% Verified</h4>
              <p className="text-xs text-slate-500">Only vetted pros with valid licences and clear backgrounds.</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <h4 className="font-bold text-slate-900 text-xs mb-1">Upfront Pricing</h4>
              <p className="text-xs text-slate-500">Transparent rates with no surprise hidden fees at your doorstep.</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <h4 className="font-bold text-slate-900 text-xs mb-1">Guaranteed Service</h4>
              <p className="text-xs text-slate-500">Dedicated support desk and easy digital re-booking.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">Get In Touch</span>
          <h1 className="text-3xl font-black text-slate-900">Contact Support</h1>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            Our support and grievance team is available 7 days a week.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-7 rounded-3xl border border-slate-200 shadow-xs space-y-6">
            <h3 className="text-base font-bold text-slate-900">Direct Support Channels</h3>

            <div className="space-y-4 text-xs text-slate-600">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-slate-800 block">Email Us</span>
                  <span>support@servicehub.com</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-slate-800 block">Toll-Free Helpline</span>
                  <span>1800-123-SERVICE (Mon-Sun 8 AM - 9 PM)</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-slate-800 block">Headquarters</span>
                  <span>Service Hub Tech Center, Anna Salai, Chennai, TN - 600002</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-7 rounded-3xl border border-slate-200 shadow-xs">
            {submitted ? (
              <div className="p-8 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-slate-900 text-sm">Message Received!</h4>
                <p className="text-xs text-slate-500">We will respond to your registered email within 2 business hours.</p>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }} className="space-y-3">
                <h3 className="text-base font-bold text-slate-900 mb-2">Send Us a Message</h3>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Your Name</label>
                  <input required type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Email</label>
                  <input required type="email" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Message</label>
                  <textarea required rows={3} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs" />
                </div>
                <button type="submit" className="w-full py-3 bg-brand-600 text-white font-bold text-xs rounded-xl hover:bg-brand-700 transition-colors">
                  Submit Inquiry
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        <h1 className="text-2xl font-black text-slate-900">Privacy Policy</h1>
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs text-xs sm:text-sm text-slate-700 leading-relaxed space-y-4">
          <p>Last updated: October 2026</p>
          <p>
            Service Hub respects your personal data. We collect customer names, phone numbers, and service addresses solely for booking dispatch and delivery coordination. Payment transactions are processed through tokenized, PCI-DSS compliant gateways (Razorpay and Stripe), and raw card numbers are never stored on our servers.
          </p>
          <p>
            Service provider credentials (such as government IDs and professional licenses) are strictly encrypted and used exclusively for background verification and fraud prevention.
          </p>
        </div>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        <h1 className="text-2xl font-black text-slate-900">Terms of Service</h1>
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs text-xs sm:text-sm text-slate-700 leading-relaxed space-y-4">
          <p>Last updated: October 2026</p>
          <p>
            By using Service Hub, you agree to treat service professionals with respect and provide a safe working environment. Cancellations are free up to two hours prior to the scheduled appointment slot.
          </p>
          <p>
            Customer reviews must represent genuine experiences resulting from completed bookings. Defamatory, fraudulent, or abusive reviews will be moderated and removed by platform administrators.
          </p>
        </div>
      </div>
    </div>
  );
}
