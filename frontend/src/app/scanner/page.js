'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { 
  Scan, 
  Mail, 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  Globe, 
  CheckCircle2, 
  XCircle, 
  Sparkles,
  Zap
} from 'lucide-react';

function ScannerContent() {
  const { token } = useAuth();
  const searchParams = useSearchParams();
  
  // Initialize tab based on ?tab=email or default to 'url'
  const [activeTab, setActiveTab] = useState('url');

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'email') {
      setActiveTab('email');
    } else {
      setActiveTab('url');
    }
  }, [searchParams]);
  
  // Inputs
  const [urlInput, setUrlInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  
  // States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [scanResult, setScanResult] = useState(null);

  // Quick Demo Samples
  const sampleUrls = [
    { label: 'PayPal Phishing Scam', url: 'http://secure-paypal-login-verify-account.xyz/banking/update' },
    { label: 'Netflix Billing Scam', url: 'http://netflix-billing-update-reactivate.top/login' },
    { label: 'Legitimate Google Site', url: 'https://www.google.com' }
  ];

  const sampleEmails = [
    {
      label: 'Urgent Bank Scam Email',
      content: 'URGENT: Your bank account has been locked due to an unauthorized login detected! You must confirm your password and enter your OTP immediately or your account will be suspended within 24 hours. Click the link below: http://secure-bank-login-verify.xyz'
    },
    {
      label: 'Lottery Prize Scam',
      content: 'Congratulations! You have won $1,000,000 in the international crypto giveaway. Claim your lottery reward immediately by entering your credit card and confirming your identity here.'
    },
    {
      label: 'Safe Work Email',
      content: 'Hi Team, please find attached the meeting notes from today roadmap planning session. Let us sync again on Thursday at 10 AM. Best regards, Rahul.'
    }
  ];

  const handleScan = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setScanResult(null);

    const isUrl = activeTab === 'url';
    const contentToScan = isUrl ? urlInput : emailInput;

    if (!contentToScan.trim()) {
      setError(`Please enter a valid ${isUrl ? 'URL' : 'email or message text'} to scan.`);
      return;
    }

    setLoading(true);

    try {
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      const endpoint = isUrl ? 'http://localhost:5000/api/scan/url' : 'http://localhost:5000/api/scan/email';
      const payload = isUrl ? { url: contentToScan } : { content: contentToScan };

      const res = await axios.post(endpoint, payload, config);

      if (res.data.success) {
        setScanResult(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error executing threat analysis. Please ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          Zero-Day Threat Inspection Engine
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Threat & Phishing Analyzer
        </h1>
        <p className="text-slate-400 text-sm">
          Evaluate suspect links with 10 structural heuristics + VirusTotal global feeds, or deconstruct deceptive social engineering emails.
        </p>
      </div>

      {/* Tab Switcher */}
      <div className="flex justify-center">
        <div className="bg-[#0b0f19] p-1.5 rounded-2xl border border-slate-800/80 flex gap-1">
          <button
            onClick={() => { setActiveTab('url'); setScanResult(null); setError(''); }}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'url'
                ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Globe className="w-4 h-4" />
            URL Inspector
          </button>

          <button
            onClick={() => { setActiveTab('email'); setScanResult(null); setError(''); }}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'email'
                ? 'bg-violet-500 text-white shadow-[0_0_15px_rgba(139,92,246,0.3)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Mail className="w-4 h-4" />
            Email & Message Parser
          </button>
        </div>
      </div>

      {/* Scanner Input Card */}
      <div className="bg-[#0b0f19] border border-slate-800/80 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
        
        <form onSubmit={handleScan} className="space-y-4">
          
          {activeTab === 'url' ? (
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Target Website URL
              </label>
              <div className="relative">
                <Globe className="w-5 h-5 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://suspicious-banking-update.xyz/login"
                  className="w-full bg-[#070a12] border border-slate-800 rounded-xl py-3.5 pl-12 pr-4 text-white font-mono text-sm placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Suspicious Message / Email Body
              </label>
              <textarea
                rows={4}
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Paste email headers, SMS text, or suspicious notification message here..."
                className="w-full bg-[#070a12] border border-slate-800 rounded-xl p-4 text-white font-mono text-sm placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors resize-none"
              />
            </div>
          )}

          {error && (
            <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-xs font-mono flex items-center gap-2">
              <XCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3.5 rounded-xl font-bold font-mono text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 ${
              activeTab === 'url'
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                : 'bg-violet-600 hover:bg-violet-500 text-white shadow-[0_0_20px_rgba(139,92,246,0.3)]'
            }`}
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-950 border-t-transparent" />
                <span>Executing Heuristic Threat Analysis...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                <span>Execute Threat Analysis</span>
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Test Buttons */}
        <div className="border-t border-slate-800/80 pt-4 space-y-2">
          <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider block">
            Quick Test Scenarios (Click to test instantly):
          </span>
          <div className="flex flex-wrap gap-2">
            {activeTab === 'url' ? (
              sampleUrls.map((sample) => (
                <button
                  key={sample.label}
                  onClick={() => { setUrlInput(sample.url); }}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-lg text-xs font-mono text-slate-300 transition-colors cursor-pointer"
                >
                  ⚡ {sample.label}
                </button>
              ))
            ) : (
              sampleEmails.map((sample) => (
                <button
                  key={sample.label}
                  onClick={() => { setEmailInput(sample.content); }}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-lg text-xs font-mono text-slate-300 transition-colors cursor-pointer"
                >
                  ⚡ {sample.label}
                </button>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Scan Results Threat Report */}
      {scanResult && (
        <div className="bg-[#0b0f19] border border-slate-800/80 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl animate-fade-in">
          
          {/* Top Threat Badge Banner */}
          <div className={`p-6 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
            scanResult.riskLevel === 'HIGH'
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
              : scanResult.riskLevel === 'MEDIUM'
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
          }`}>
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl border ${
                scanResult.riskLevel === 'HIGH'
                  ? 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                  : scanResult.riskLevel === 'MEDIUM'
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                  : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
              }`}>
                {scanResult.riskLevel === 'HIGH' ? (
                  <ShieldAlert className="w-8 h-8" />
                ) : scanResult.riskLevel === 'MEDIUM' ? (
                  <AlertTriangle className="w-8 h-8" />
                ) : (
                  <ShieldCheck className="w-8 h-8" />
                )}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-extrabold font-mono tracking-wide uppercase">
                    Threat Assessment: {scanResult.riskLevel} RISK
                  </span>
                </div>
                <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
                  {scanResult.recommendation}
                </p>
              </div>
            </div>

            {/* Risk Gauge Score */}
            <div className="text-right shrink-0">
              <span className="text-xs font-mono uppercase tracking-wider block text-slate-400">Risk Score</span>
              <span className="text-4xl font-extrabold font-mono tracking-tight">
                {scanResult.riskScore}<span className="text-base text-slate-500">/100</span>
              </span>
            </div>
          </div>

          {/* URL SPECIFIC BREAKDOWN */}
          {activeTab === 'url' && scanResult.heuristics && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              
              {/* Heuristic Findings */}
              <div className="space-y-3">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  <span>Heuristic Structural Indicators</span>
                  <span className="text-emerald-400">{scanResult.heuristics.findingsCount} Detected</span>
                </h3>

                {scanResult.heuristics.findingsCount === 0 ? (
                  <div className="p-4 bg-[#070a12] border border-slate-800 rounded-xl flex items-center gap-2.5 text-emerald-400 text-xs font-mono">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Zero heuristic anomalies found. Structure conforms to standard safe domains.</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {scanResult.heuristics.findings.map((f, idx) => (
                      <div key={idx} className="p-3.5 bg-[#070a12] border border-slate-800 rounded-xl space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-slate-200">{f.rule}</span>
                          <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                            f.severity === 'HIGH' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
                          }`}>
                            {f.severity}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">{f.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* VirusTotal Threat Intelligence Feed */}
              <div className="space-y-3">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                  VirusTotal Antivirus Intelligence (70+ Engines)
                </h3>

                <div className="bg-[#070a12] border border-slate-800 rounded-xl p-4 space-y-4">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2.5 bg-slate-900 rounded-lg">
                      <span className="text-[10px] font-mono text-slate-400 block uppercase">Malicious</span>
                      <span className="text-lg font-bold font-mono text-rose-400">
                        {scanResult.virusTotal?.maliciousCount || 0}
                      </span>
                    </div>
                    <div className="p-2.5 bg-slate-900 rounded-lg">
                      <span className="text-[10px] font-mono text-slate-400 block uppercase">Suspicious</span>
                      <span className="text-lg font-bold font-mono text-amber-400">
                        {scanResult.virusTotal?.suspiciousCount || 0}
                      </span>
                    </div>
                    <div className="p-2.5 bg-slate-900 rounded-lg">
                      <span className="text-[10px] font-mono text-slate-400 block uppercase">Clean/Harmless</span>
                      <span className="text-lg font-bold font-mono text-emerald-400">
                        {scanResult.virusTotal?.harmlessCount || 0}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs font-mono text-slate-400 space-y-1">
                    <div className="flex justify-between">
                      <span>API Status:</span>
                      <span className="text-slate-200">{scanResult.virusTotal?.status || 'ONLINE'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Engines Queried:</span>
                      <span className="text-slate-200">{scanResult.virusTotal?.totalEngines || 70}</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* EMAIL SPECIFIC BREAKDOWN */}
          {activeTab === 'email' && scanResult.triggersFound && (
            <div className="space-y-4 pt-2">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Social Engineering Triggers Detected</span>
                <span className="text-violet-400">{scanResult.triggersFoundCount} Anomalies Flagged</span>
              </h3>

              {scanResult.triggersFoundCount === 0 ? (
                <div className="p-4 bg-[#070a12] border border-slate-800 rounded-xl flex items-center gap-2.5 text-emerald-400 text-xs font-mono">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>No urgency manipulation, credential harvesting keywords, or scam indicators detected.</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {scanResult.triggersFound.map((t, idx) => (
                    <div key={idx} className="p-3.5 bg-[#070a12] border border-slate-800 rounded-xl space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-violet-300">"{t.phrase}"</span>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          +{t.riskPoints} pts
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-slate-400">{t.category}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      )}

    </div>
  );
}

export default function ScannerPage() {
  return (
    <div className="min-h-screen bg-[#070a12] text-slate-100 py-8">
      <Suspense fallback={
        <div className="min-h-[80vh] flex items-center justify-center bg-[#070a12]">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-emerald-400"></div>
        </div>
      }>
        <ScannerContent />
      </Suspense>
    </div>
  );
}