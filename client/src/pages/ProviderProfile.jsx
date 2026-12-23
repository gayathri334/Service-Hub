import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ShieldCheck,
  Star,
  MapPin,
  Clock,
  Phone,
  MessageCircle,
  Calendar,
  CheckCircle2,
  AlertCircle,
  FileText,
  Sparkles,
  Share2,
  Heart,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import InAppChatModal from '../components/chat/InAppChatModal';

export default function ProviderProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteDesc, setQuoteDesc] = useState('');
  const [quoteBudget, setQuoteBudget] = useState('');
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);

  useEffect(() => {
    fetchProviderDetails();
  }, [id]);

  const fetchProviderDetails = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/providers/${id}`);
      if (res.data.success) {
        setProvider(res.data.provider);
        if (res.data.provider.services?.length) {
          setSelectedService(res.data.provider.services[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching provider profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestQuote = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to request custom quotes.');
      navigate('/login');
      return;
    }
    try {
      const res = await axios.post('/api/bookings/quotation', {
        serviceItemId: selectedService?.id,
        description: quoteDesc,
        budgetMax: quoteBudget ? parseFloat(quoteBudget) : null
      });
      if (res.data.success) {
        setQuoteSubmitted(true);
        setTimeout(() => {
          setQuoteModalOpen(false);
          setQuoteSubmitted(false);
          setQuoteDesc('');
        }, 2000);
      }
    } catch (err) {
      alert('Failed to submit quote request. Please retry.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <h2 className="text-xl font-bold text-slate-800">Provider not found</h2>
        <Link to="/search" className="mt-4 px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold">
          Back to Search
        </Link>
      </div>
    );
  }

  const galleryImages = provider.galleryJson ? JSON.parse(provider.galleryJson) : [];

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      
      {/* Top Profile Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white py-12 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-6">
            <Link to="/" className="hover:text-white">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to="/search" className="hover:text-white">Providers</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-slate-200">{provider.businessName}</span>
          </div>

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            
            <div className="flex items-start sm:items-center gap-5">
              <div className="relative">
                <img
                  src={provider.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(provider.businessName)}`}
                  alt={provider.businessName}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-4 border-white/10 shadow-2xl"
                />
                {provider.isVerified && (
                  <span
                    className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-1 rounded-full ring-4 ring-slate-900"
                    title="Verified Professional"
                  >
                    <ShieldCheck className="w-5 h-5" />
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    {provider.businessName}
                  </h1>
                  {provider.isFeatured && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-400 text-slate-900">
                      <Sparkles className="w-3 h-3" />
                      Featured Pro
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-300 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-brand-400 shrink-0" />
                  {provider.address || `${provider.area}, ${provider.city}`} • Serving {provider.serviceRadiusKm} km radius
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
                  <span className="flex items-center gap-1 font-bold text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-lg">
                    <Star className="w-4 h-4 fill-current" />
                    {provider.ratingAvg.toFixed(1)} ({provider.ratingCount} reviews)
                  </span>
                  <span className="text-slate-300">
                    <strong>{provider.experienceYears}+</strong> Years Experience
                  </span>
                  <span className="text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {provider.verificationStatus === 'APPROVED' ? 'Govt. / Trade Verified' : 'Registered'}
                  </span>
                </div>
              </div>
            </div>

            {/* Direct Contact Action Bar */}
            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
              <button
                onClick={() => setIsChatOpen(true)}
                className="flex-1 md:flex-initial px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat Now</span>
              </button>

              {provider.callNumber && (
                <a
                  href={`tel:${provider.callNumber}`}
                  className="flex-1 md:flex-initial px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center justify-center gap-2 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call</span>
                </a>
              )}

              {provider.whatsappNumber && (
                <a
                  href={`https://wa.me/${provider.whatsappNumber}?text=Hi%20${encodeURIComponent(provider.businessName)},%20I%20am%20interested%20in%20your%20services%20on%20Service%20Hub.`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 md:flex-initial px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center justify-center gap-2 transition-colors"
                >
                  <span>WhatsApp</span>
                </a>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* Main Details Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left 2 Cols: About, Services, Gallery, Reviews */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Bio & Credentials */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-lg font-bold text-slate-900">About the Professional</h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {provider.bio || 'Verified professional serving residential and commercial clients with high reliability and punctuality.'}
              </p>

              {provider.qualifications && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-start gap-3">
                  <FileText className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Certifications & Licensing</h4>
                    <p className="text-xs text-slate-600 mt-0.5">{provider.qualifications}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 pt-2 text-xs text-slate-600">
                <Clock className="w-4 h-4 text-slate-400" />
                <span>Working Hours: <strong className="text-slate-800">{provider.workingHours}</strong></span>
              </div>
            </div>

            {/* Services Offered Card */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900">Available Services & Rates</h2>
                <span className="text-xs text-slate-400">{provider.services?.length} services listed</span>
              </div>

              <div className="space-y-3">
                {provider.services?.map(service => {
                  const isSelected = selectedService?.id === service.id;
                  return (
                    <div
                      key={service.id}
                      onClick={() => setSelectedService(service)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'border-brand-500 bg-brand-50/40 shadow-xs ring-1 ring-brand-500'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-900">{service.name}</span>
                            {service.priceType === 'QUOTE_ONLY' ? (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-purple-100 text-purple-700">
                                Custom Quote
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-emerald-100 text-emerald-700">
                                Fixed Rate
                              </span>
                            )}
                          </div>
                          {service.description && (
                            <p className="text-xs text-slate-500 mt-1">{service.description}</p>
                          )}
                          <span className="text-[11px] text-slate-400 mt-1 block">
                            Est. Duration: {service.durationMinutes} mins
                          </span>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-base font-extrabold text-slate-900">
                            {service.priceType === 'QUOTE_ONLY' ? 'On Request' : `₹${service.price}`}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Gallery Images */}
            {galleryImages.length > 0 && (
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Work Gallery</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {galleryImages.map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      alt={`Work sample ${i + 1}`}
                      className="w-full h-36 object-cover rounded-2xl border border-slate-200 hover:scale-102 transition-transform"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Customer Reviews Section */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Verified Customer Reviews</h2>
                  <p className="text-xs text-slate-500">Only verified completed bookings can leave ratings.</p>
                </div>
                <div className="flex items-center gap-1.5 text-xl font-black text-slate-900">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                  <span>{provider.ratingAvg.toFixed(1)}</span>
                </div>
              </div>

              {provider.reviewsReceived?.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No reviews yet for this provider.</p>
              ) : (
                <div className="space-y-4">
                  {provider.reviewsReceived?.map(rev => (
                    <div key={rev.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={rev.customer?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(rev.customer?.name || 'Customer')}`}
                            alt={rev.customer?.name}
                            className="w-7 h-7 rounded-full object-cover"
                          />
                          <span className="text-xs font-bold text-slate-900">{rev.customer?.name}</span>
                          <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-700 text-[10px] font-semibold">
                            Verified Booking
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>{rev.rating}/5</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed pl-9">
                        "{rev.comment}"
                      </p>

                      {/* Provider Reply */}
                      {rev.providerReply && (
                        <div className="ml-9 p-3 bg-white rounded-xl border border-slate-200 text-xs space-y-1">
                          <span className="font-bold text-brand-600 flex items-center gap-1 text-[11px]">
                            Response from {provider.businessName}:
                          </span>
                          <p className="text-slate-600">{rev.providerReply}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Right Col: Instant Booking CTA Widget */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xl sticky top-24 space-y-5">
              
              <div className="border-b border-slate-100 pb-4">
                <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Selected Service</span>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">
                  {selectedService ? selectedService.name : 'Select a service'}
                </p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl font-black text-slate-900">
                    {selectedService?.priceType === 'QUOTE_ONLY' ? 'Quotation' : `₹${selectedService?.price || 0}`}
                  </span>
                  {selectedService?.priceType !== 'QUOTE_ONLY' && (
                    <span className="text-xs text-slate-400 font-medium">+ ₹49 platform fee</span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              {selectedService?.priceType === 'QUOTE_ONLY' ? (
                <button
                  onClick={() => setQuoteModalOpen(true)}
                  className="w-full py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm rounded-2xl shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  <span>Request Custom Quotation</span>
                </button>
              ) : (
                <Link
                  to={`/book/${selectedService?.id}`}
                  className="w-full py-4 bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm rounded-2xl shadow-lg shadow-brand-600/30 transition-all flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Proceed to Book Slot</span>
                </Link>
              )}

              <div className="space-y-2.5 pt-2 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Instant slot confirmation</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Doorstep service at your convenient time</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Safe online payments with Razorpay / Stripe</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 text-center">
                <p className="text-[11px] text-slate-400">
                  Have questions before booking? Use the chat button above.
                </p>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Quote Request Modal */}
      {quoteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white max-w-md w-full p-6 rounded-3xl shadow-2xl border border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-1">Request Custom Quotation</h3>
            <p className="text-xs text-slate-500 mb-4">
              Describe your requirements for {selectedService?.name}. {provider.businessName} will reply with a custom price quote.
            </p>

            {quoteSubmitted ? (
              <div className="p-4 bg-emerald-50 text-emerald-700 rounded-2xl text-xs font-semibold text-center">
                ✓ Quotation request submitted! The provider will send a proposal shortly.
              </div>
            ) : (
              <form onSubmit={handleRequestQuote} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Scope Description</label>
                  <textarea
                    rows={4}
                    required
                    value={quoteDesc}
                    onChange={(e) => setQuoteDesc(e.target.value)}
                    placeholder="e.g. Need complete 2-bedroom house rewiring with 15 electrical sockets..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Expected Budget (₹ Optional)</label>
                  <input
                    type="number"
                    value={quoteBudget}
                    onChange={(e) => setQuoteBudget(e.target.value)}
                    placeholder="e.g. 5000"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-hidden"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setQuoteModalOpen(false)}
                    className="flex-1 py-2.5 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-brand-600 text-white font-bold text-xs rounded-xl"
                  >
                    Submit Quote
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* In App Chat Modal */}
      {isChatOpen && (
        <InAppChatModal
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
          partnerUser={provider.user}
          providerProfile={provider}
        />
      )}

    </div>
  );
}
