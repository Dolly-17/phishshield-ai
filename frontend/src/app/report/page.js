'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { 
  AlertOctagon, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  ShieldAlert, 
  Link as LinkIcon, 
  Mail, 
  FileText 
} from 'lucide-react';

export default function ReportThreatPage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();

  const [reportType, setReportType] = useState('Phishing URL');
  const [targetContent, setTargetContent] = useState('');
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const reportCategories = [
    { label: 'Phishing URL', desc: 'Deceptive or lookalike website domain' },
    { label: 'Credential Harvesting', desc: 'Fake login form stealing passwords/OTPs' },
    { label: 'Social Engineering Email', desc: 'Urgent message posing as a bank or vendor' },
    { label: 'Financial Scam / Wire Fraud', desc: 'Lottery, cryptocurrency, or wire transfer fraud' },
    { label: 'Malware Distribution Link', desc: 'Direct download link distributing payloads' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!targetContent.trim()) {
      setErrorMsg('Please provide the suspicious URL or message content.');
      return;
    }

    setSubmitting(true);

    try {
      const combinedDetails = `TARGET: ${targetContent.trim()} \nNOTES: ${additionalDetails.trim() || 'No additional notes provided.'}`;

      const res = await axios.post(
        'http://localhost:5000/api/scan/report',
        {
          report_type: reportType,
          details: combinedDetails
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (res.data.success) {
        setSuccessMsg(res.data.message || 'Threat report successfully submitted to security analysts.');
        setTargetContent('');
        setAdditionalDetails('');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error submitting threat report. Please verify you are logged in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070a12] text-slate-100 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-mono font-semibold uppercase tracking-wider">
            <AlertOctagon className="w-3.5 h-3.5" />
            Threat Telemetry Ingestion
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Submit Threat Report
          </h1>
          <p className="text-slate-400 text-sm max-w-lg mx-auto">
            Discovered an active phishing campaign or deceptive brand copycat? Report it here to contribute to global threat awareness.
          </p>
        </div>

        {/* Reporting Form Card */}
        <div className="bg-[#0b0f19] border border-slate-800/80 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
          
          {successMsg && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-mono flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-xs font-mono flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Category Selection */}
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-300 mb-3">
                1. Select Threat Classification
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {reportCategories.map((cat) => (
                  <button
                    key={cat.label}
                    type="button"
                    onClick={() => setReportType(cat.label)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      reportType === cat.label
                        ? 'bg-rose-500/10 border-rose-500/40 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.15)]'
                        : 'bg-[#070a12] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className="text-xs font-mono font-bold">{cat.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{cat.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Target Input */}
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-300 mb-2">
                2. Suspicious URL or Payload Content
              </label>
              <div className="relative">
                <LinkIcon className="w-4 h-4 text-slate-500 absolute left-4 top-3.5" />
                <textarea
                  rows={2}
                  required
                  value={targetContent}
                  onChange={(e) => setTargetContent(e.target.value)}
                  placeholder="https://deceptive-paypal-verify.xyz or paste malicious email snippet..."
                  className="w-full bg-[#070a12] border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-white font-mono text-xs placeholder-slate-600 focus:outline-none focus:border-rose-500 transition-colors resize-none"
                />
              </div>
            </div>

            {/* Additional Notes */}
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-300 mb-2">
                3. Additional Context / Incident Details (Optional)
              </label>
              <textarea
                rows={3}
                value={additionalDetails}
                onChange={(e) => setAdditionalDetails(e.target.value)}
                placeholder="Received via SMS posing as FedEx tracking update asking for credit card payment..."
                className="w-full bg-[#070a12] border border-slate-800 rounded-xl p-3 text-white font-mono text-xs placeholder-slate-600 focus:outline-none focus:border-rose-500 transition-colors resize-none"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold font-mono text-xs uppercase tracking-wider py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(244,63,94,0.3)] transition-all cursor-pointer disabled:opacity-50"
            >
              {submitting ? (
                <span>Submitting Incident Telemetry...</span>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Transmit Incident Report</span>
                </>
              )}
            </button>

          </form>

        </div>

      </div>
    </div>
  );
}