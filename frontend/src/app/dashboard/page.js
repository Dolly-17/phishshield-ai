'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Link from 'next/link';
import { 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  Activity, 
  Scan, 
  Mail, 
  ArrowRight, 
  ExternalLink,
  Clock,
  CheckCircle2,
  Terminal,
  Zap
} from 'lucide-react';

export default function DashboardPage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState({
    totalScans: 0,
    safeCount: 0,
    mediumCount: 0,
    highRiskCount: 0,
    urlScansCount: 0,
    emailScansCount: 0,
    avgRiskScore: 0
  });

  const [recentScans, setRecentScans] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (token) {
      const fetchDashboardData = async () => {
        try {
          const config = { headers: { Authorization: `Bearer ${token}` } };
          
          const [statsRes, historyRes] = await Promise.all([
            axios.get('http://localhost:5000/api/scan/stats', config),
            axios.get('http://localhost:5000/api/scan/history', config)
          ]);

          if (statsRes.data.success) {
            setStats(statsRes.data.stats);
          }
          if (historyRes.data.success) {
            setRecentScans(historyRes.data.history.slice(0, 5));
          }
        } catch (error) {
          console.error('Error fetching telemetry:', error);
        } finally {
          setDataLoading(false);
        }
      };

      fetchDashboardData();
    }
  }, [token]);

  if (loading || (!user && loading)) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-[#070a12]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-emerald-400"></div>
      </div>
    );
  }

  const safePercentage = stats.totalScans > 0 ? Math.round((stats.safeCount / stats.totalScans) * 100) : 0;
  const mediumPercentage = stats.totalScans > 0 ? Math.round((stats.mediumCount / stats.totalScans) * 100) : 0;
  const highPercentage = stats.totalScans > 0 ? Math.round((stats.highRiskCount / stats.totalScans) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#070a12] text-slate-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* SOC Hero Card */}
        <div className="bg-gradient-to-r from-[#0d1322] via-[#0a0e1a] to-[#120e24] border border-slate-800/80 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-violet-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono font-semibold tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              SOC Telemetry Active
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Threat Intelligence Hub // <span className="text-emerald-400">{user?.name}</span>
            </h1>
            <p className="text-slate-400 text-sm max-w-xl leading-relaxed">
              Real-time heuristic link verification and social engineering content defense. Actively safeguarding against zero-day credential theft.
            </p>
          </div>

          <div className="relative z-10 flex gap-3">
            <Link
              href="/scanner"
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              Scan Threat
            </Link>
          </div>
        </div>

        {/* Telemetry Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Total Scans */}
          <div className="bg-[#0b0f19] border border-slate-800/80 hover:border-slate-700 rounded-2xl p-5 space-y-3 transition-all">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider">Total Evaluated</span>
              <div className="p-2 rounded-lg bg-slate-800/50 text-slate-300">
                <Activity className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-white font-mono">{stats.totalScans}</div>
            <p className="text-xs text-slate-500 font-mono">
              {stats.urlScansCount} URLs • {stats.emailScansCount} Messages
            </p>
          </div>

          {/* Safe Items */}
          <div className="bg-[#0b0f19] border border-slate-800/80 hover:border-emerald-500/30 rounded-2xl p-5 space-y-3 transition-all">
            <div className="flex items-center justify-between text-emerald-400">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider">Benign Targets</span>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-emerald-400 font-mono">{stats.safeCount}</div>
            <p className="text-xs text-slate-500 font-mono">Zero risks detected</p>
          </div>

          {/* Suspicious Items */}
          <div className="bg-[#0b0f19] border border-slate-800/80 hover:border-amber-500/30 rounded-2xl p-5 space-y-3 transition-all">
            <div className="flex items-center justify-between text-amber-400">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider">Suspicious Warnings</span>
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-amber-400 font-mono">{stats.mediumCount}</div>
            <p className="text-xs text-slate-500 font-mono">Caution recommended</p>
          </div>

          {/* High Risk Threats */}
          <div className="bg-[#0b0f19] border border-slate-800/80 hover:border-rose-500/30 rounded-2xl p-5 space-y-3 transition-all">
            <div className="flex items-center justify-between text-rose-400">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider">High-Risk Threats</span>
              <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
                <ShieldAlert className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-rose-400 font-mono">{stats.highRiskCount}</div>
            <p className="text-xs text-slate-500 font-mono">Confirmed threats neutralized</p>
          </div>

        </div>

        {/* Threat Distribution Bar */}
        {stats.totalScans > 0 && (
          <div className="bg-[#0b0f19] border border-slate-800/80 rounded-2xl p-6 space-y-3">
            <div className="flex justify-between items-center text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
              <span>Attack Surface Severity Breakdown</span>
              <span>Average Threat Score: <strong className="text-emerald-400">{stats.avgRiskScore}/100</strong></span>
            </div>

            <div className="w-full h-2.5 bg-slate-950 rounded-full flex overflow-hidden border border-slate-800">
              <div style={{ width: `${safePercentage}%` }} className="bg-emerald-500 transition-all duration-500" title={`Safe: ${safePercentage}%`} />
              <div style={{ width: `${mediumPercentage}%` }} className="bg-amber-500 transition-all duration-500" title={`Suspicious: ${mediumPercentage}%`} />
              <div style={{ width: `${highPercentage}%` }} className="bg-rose-500 transition-all duration-500" title={`High Risk: ${highPercentage}%`} />
            </div>

            <div className="flex gap-6 text-xs font-mono text-slate-400 pt-1">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Safe ({safePercentage}%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>Suspicious ({mediumPercentage}%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span>High Risk ({highPercentage}%)</span>
              </div>
            </div>
          </div>
        )}

        {/* Quick Launchers & Recent Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Quick Security Launchers */}
          <div className="space-y-4">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">Analysis Modules</h2>
            
            <Link
              href="/scanner"
              className="block p-5 bg-[#0b0f19] hover:bg-[#0f1422] border border-slate-800/80 hover:border-emerald-500/40 rounded-2xl transition-all group"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
                  <Scan className="w-5 h-5" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h3 className="text-white font-bold text-base">URL Heuristics & Reputation</h3>
              <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                10 zero-day heuristic checks combined with VirusTotal antivirus multi-engine verification.
              </p>
            </Link>

            <Link
              href="/scanner?tab=email"
              className="block p-5 bg-[#0b0f19] hover:bg-[#0f1422] border border-slate-800/80 hover:border-violet-500/40 rounded-2xl transition-all group"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 bg-violet-500/10 border border-violet-500/20 rounded-xl text-violet-400">
                  <Mail className="w-5 h-5" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-violet-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h3 className="text-white font-bold text-base">Social Engineering Parser</h3>
              <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                Deconstruct psychological urgency, financial wire fraud, OTP prompts, and malicious embedded links.
              </p>
            </Link>
          </div>

          {/* Telemetry Stream */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">Live Threat Stream</h2>
              <Link href="/history" className="text-xs text-emerald-400 hover:underline flex items-center gap-1 font-mono font-semibold">
                Complete Audit Trail <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            <div className="bg-[#0b0f19] border border-slate-800/80 rounded-2xl overflow-hidden">
              {recentScans.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="text-slate-400 text-sm">No telemetry logs recorded yet.</p>
                  <Link href="/scanner" className="text-xs text-emerald-400 hover:underline font-mono">
                    Execute initial scan &rarr;
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-slate-800/60">
                  {recentScans.map((scan) => (
                    <div key={scan.id} className="p-4 flex items-center justify-between gap-4 hover:bg-slate-900/40 transition-colors">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded uppercase tracking-wider bg-slate-800 text-slate-300 border border-slate-700">
                            {scan.scan_type}
                          </span>
                          <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(scan.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-slate-300 font-mono truncate">{scan.content}</p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-lg uppercase tracking-wider border ${
                          scan.risk_level === 'HIGH'
                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                            : scan.risk_level === 'MEDIUM'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        }`}>
                          {scan.risk_level} ({scan.risk_score}%)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}