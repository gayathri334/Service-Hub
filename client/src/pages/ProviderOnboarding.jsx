import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import {
  ShieldCheck,
  Upload,
  FileCheck,
  AlertCircle,
  CheckCircle2,
  Building,
  MapPin,
  Clock,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function ProviderOnboarding() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form fields
  const [businessName, setBusinessName] = useState('');
  const [bio, setBio] = useState('');
  const [experienceYears, setExperienceYears] = useState('5');
  const [qualifications, setQualifications] = useState('');
  const [city, setCity] = useState('Chennai');
  const [area, setArea] = useState('T. Nagar');
  const [pincode, setPincode] = useState('600017');
  const [address, setAddress] = useState('');
  const [serviceRadiusKm, setServiceRadiusKm] = useState('20');
  const [workingHours, setWorkingHours] = useState('Mon-Sat: 9:00 AM - 7:00 PM');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [callNumber, setCallNumber] = useState('');

  // Files
  const [idProofFile, setIdProofFile] = useState(null);
  const [licenseFile, setLicenseFile] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login?role=PROVIDER');
      return;
    }
    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      const res = await axios.get('/api/auth/me');
      if (res.data.success && res.data.user.providerProfile) {
        const p = res.data.user.providerProfile;
        setProfile(p);
        setBusinessName(p.businessName || '');
        setBio(p.bio || '');
        setExperienceYears(p.experienceYears?.toString() || '5');
        setQualifications(p.qualifications || '');
        setCity(p.city || 'Chennai');
        setArea(p.area || '');
        setPincode(p.pincode || '');
        setAddress(p.address || '');
        setServiceRadiusKm(p.serviceRadiusKm?.toString() || '20');
        setWorkingHours(p.workingHours || 'Mon-Sat: 9:00 AM - 7:00 PM');
        setWhatsappNumber(p.whatsappNumber || '');
        setCallNumber(p.callNumber || '');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      // 1. Update text details
      await axios.put('/api/providers/profile', {
        businessName,
        bio,
        experienceYears,
        qualifications,
        city,
        area,
        pincode,
        address,
        serviceRadiusKm,
        workingHours,
        whatsappNumber,
        callNumber
      });

      // 2. Upload documents if selected
      if (idProofFile || licenseFile) {
        const formData = new FormData();
        if (idProofFile) formData.append('idProof', idProofFile);
        if (licenseFile) formData.append('license', licenseFile);
        await axios.post('/api/providers/documents', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      setSuccessMsg('Profile and documents successfully submitted for verification!');
      refreshUser();
      loadData();
    } catch (err) {
      alert('Failed to save profile: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Verification Status Header Banner */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Application Status:</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                profile?.verificationStatus === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                profile?.verificationStatus === 'MORE_DOCS_NEEDED' ? 'bg-amber-100 text-amber-800' :
                profile?.verificationStatus === 'REJECTED' ? 'bg-red-100 text-red-800' :
                'bg-blue-100 text-blue-800'
              }`}>
                {profile?.verificationStatus || 'PENDING REVIEW'}
              </span>
            </div>
            <h1 className="text-xl font-black text-slate-900 mt-1">Provider Onboarding & Credentials</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Government ID, Trade licence, working area, and operational hours.
            </p>
          </div>

          <Link
            to="/provider/dashboard"
            className="px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold rounded-xl"
          >
            Dashboard
          </Link>
        </div>

        {successMsg && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold mb-6 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSaveDetails} className="space-y-8">
          
          {/* Business & Experience Info */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <Building className="w-4 h-4 text-brand-600" />
              Professional Identity & Bio
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Business / Trade Name</label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. SparkPro Electricals"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Years of Experience</label>
                <input
                  type="number"
                  required
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Professional Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Highlight your expertise, background, and commitment to quality..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Certifications / Licence Details</label>
              <input
                type="text"
                value={qualifications}
                onChange={(e) => setQualifications(e.target.value)}
                placeholder="e.g. Govt. Licensed Class A Electrical Supervisor, MBBS MD, ITI Certified"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
              />
            </div>
          </div>

          {/* Document Upload Section */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Document Upload for Verified Badge
            </h2>
            <p className="text-xs text-slate-500">
              Upload clear photographs or PDF copies of your identification and license. Our admin team verifies all documents before awarding the Verified Pro badge.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 border-2 border-dashed border-slate-200 hover:border-brand-500 rounded-2xl text-center space-y-2">
                <Upload className="w-6 h-6 text-slate-400 mx-auto" />
                <span className="text-xs font-bold text-slate-800 block">Government ID Proof (Aadhaar / Voter ID / Passport)</span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => setIdProofFile(e.target.files[0])}
                  className="text-xs text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700"
                />
                {profile?.idProofUrl && (
                  <span className="text-[11px] text-emerald-600 block">✓ ID Proof currently on file</span>
                )}
              </div>

              <div className="p-4 border-2 border-dashed border-slate-200 hover:border-brand-500 rounded-2xl text-center space-y-2">
                <FileCheck className="w-6 h-6 text-slate-400 mx-auto" />
                <span className="text-xs font-bold text-slate-800 block">Trade Licence / Medical Council Registration</span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => setLicenseFile(e.target.files[0])}
                  className="text-xs text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700"
                />
                {profile?.licenseUrl && (
                  <span className="text-[11px] text-emerald-600 block">✓ Trade licence currently on file</span>
                )}
              </div>
            </div>
          </div>

          {/* Location & Coverage Area */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-brand-600" />
              Service Area & Working Hours
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Primary Area / Locality</label>
                <input
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. T. Nagar, Adyar"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">PIN Code</label>
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Service Radius (in Kilometers)</label>
                <input
                  type="number"
                  value={serviceRadiusKm}
                  onChange={(e) => setServiceRadiusKm(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Working Hours</label>
                <input
                  type="text"
                  value={workingHours}
                  onChange={(e) => setWorkingHours(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">WhatsApp Number (For Direct Leads)</label>
                <input
                  type="text"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="919840123456"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Direct Call Number</label>
                <input
                  type="text"
                  value={callNumber}
                  onChange={(e) => setCallNumber(e.target.value)}
                  placeholder="+91 98401 23456"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold text-sm rounded-2xl shadow-lg shadow-brand-600/30 transition-all flex items-center justify-center gap-2"
          >
            <span>{submitting ? 'Submitting Details...' : 'Save & Submit for Verification'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

        </form>

      </div>
    </div>
  );
}
