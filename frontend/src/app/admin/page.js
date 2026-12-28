'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { 
  ShieldAlert, 
  Users, 
  Key, 
  AlertOctagon, 
  Activity, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ShieldCheck, 
  Zap,
  Lock
} from 'lucide-react';

export default function AdminPage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState('keywords'); // 'keywords', 'reports', 'users'
  const [adminStats, setAdminStats] = useState({
    totalUsers: 0,
    totalScans: 0,
    totalReports: 0,
    totalKeywords: 0,
    highRiskThreats: 0
  });

  const [keywords, setKeywords] = useState([]);
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);

  // New Keyword Form
  const [newKeyword, setNewKeyword] = useState('');
  const [newPoints, setNewPoints] = useState(25);
  const [keywordMsg, setKeywordMsg] = useState('');
  const [keywordError, setKeywordError] = useState('');

  const [dataLoading, setDataLoading] = useState(true);

  // RBAC Route Protection: Redirect if not admin
  useEffect(() => {
    if (!loading) {
      if (!user || user.role !== 'admin') {
        router.push('/dashboard');
      }
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (token && user?.role === 'admin') {
      fetchAdminData();
    }
  }, [token, user]);

  const fetchAdminData = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [statsRes, kwRes, repRes, userRes] = await Promise.all([
        axios.get('http://localhost:5000/api/admin/stats', config),
        axios.get('http://localhost:5000/api/admin/keywords', config),
        axios.get('http://localhost:5000/api/admin/reports', config),
        axios.get('http://localhost:5000/api/admin/users', config)
      ]);

      if (statsRes.data.success) setAdminStats(statsRes.data.stats);
      if (kwRes.data.success) setKeywords(kwRes.data.keywords);
      if (repRes.data.success) setReports(repRes.data.reports);
      if (userRes.data.success) setUsers(userRes.data.users);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setDataLoading(false);
    }
  };

  // Add Keyword Handler
  const handleAddKeyword = async (e) => {
    e.preventDefault();
    setKeywordMsg('');
    setKeywordError('');

    if (!newKeyword.trim()) return;

    try {
      const res = await axios.post(
        'http://localhost:5000/api/admin/keywords',
        { keyword: newKeyword, points: newPoints },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        setKeywordMsg('Keyword added to detection engine!');
        setKeywords([res.data.keyword, ...keywords]);
        setNewKeyword('');
        setNewPoints(25);
        setAdminStats(prev => ({ ...prev, totalKeywords: prev.totalKeywords + 1 }));
      }
    } catch (err) {
      setKeywordError(err.response?.data?.message || 'Error adding keyword.');
    }
  };

  // Delete Keyword Handler
  const handleDeleteKeyword = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/admin/keywords/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setKeywords(keywords.filter(k => k.id !== id));
      setAdminStats(prev => ({ ...prev, totalKeywords: prev.totalKeywords - 1 }));
    } catch (err) {
      alert('Failed to delete keyword.');
    }
  };

  // Delete/Resolve Report Handler
  const handleResolveReport = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/admin/reports/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReports(reports.filter(r => r.id !== id));
      setAdminStats(prev => ({ ...prev, totalReports: prev.totalReports - 1 }));
    } catch (err) {
      alert('Failed to resolve report.');
    }
  };

  if (loading || dataLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-[#070a12]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-rose-400"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070a12] text-slate-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Admin Header */}
        <div className="bg-gradient-to-r from-[#170a15] via-[#0f0e1c] to-[#0a121c] border border-rose-500/20 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-2xl">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-mono font-semibold uppercase tracking-wider">
              <Lock className="w-3.5 h-3.5" />
              SOC Tier-3 Administration
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Master Security Command Center
            </h1>
            <p className="text-slate-400 text-sm max-w-xl">
              Manage live heuristic phishing dictionaries, triage user-submitted incident reports, and audit registered analyst accounts.
            </p>
          </div>
        </div>

        {/* Global Admin Telemetry Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="bg-[#0b0f19] border border-slate-800/80 rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-mono font-semibold uppercase">Total Analysts</span>
              <Users className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-3xl font-extrabold text-white font-mono">{adminStats.totalUsers}</div>
            <p className="text-xs text-slate-500 font-mono">Registered accounts</p>
          </div>

          <div className="bg-[#0b0f19] border border-slate-800/80 rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-mono font-semibold uppercase">Platform Scans</span>
              <Activity className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-3xl font-extrabold text-cyan-400 font-mono">{adminStats.totalScans}</div>
            <p className="text-xs text-slate-500 font-mono">{adminStats.highRiskThreats} High-Risk Flagged</p>
          </div>

          <div className="bg-[#0b0f19] border border-slate-800/80 rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-mono font-semibold uppercase">Ingested Reports</span>
              <AlertOctagon className="w-4 h-4 text-rose-400" />
            </div>
            <div className="text-3xl font-extrabold text-rose-400 font-mono">{adminStats.totalReports}</div>
            <p className="text-xs text-slate-500 font-mono">Awaiting triage</p>
          </div>

          <div className="bg-[#0b0f19] border border-slate-800/80 rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-mono font-semibold uppercase">Active Keywords</span>
              <Key className="w-4 h-4 text-violet-400" />
            </div>
            <div className="text-3xl font-extrabold text-violet-400 font-mono">{adminStats.totalKeywords}</div>
            <p className="text-xs text-slate-500 font-mono">Heuristic triggers loaded</p>
          </div>

        </div>

        {/* Tab Switcher */}
        <div className="flex bg-[#0b0f19] p-1.5 rounded-2xl border border-slate-800/80 w-fit gap-1">
          <button
            onClick={() => setActiveTab('keywords')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer ${
              activeTab === 'keywords'
                ? 'bg-violet-600 text-white shadow-[0_0_15px_rgba(139,92,246,0.3)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Key className="w-4 h-4" />
            Dynamic Keywords ({keywords.length})
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer ${
              activeTab === 'reports'
                ? 'bg-rose-600 text-white shadow-[0_0_15px_rgba(225,29,72,0.3)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <AlertOctagon className="w-4 h-4" />
            Threat Reports ({reports.length})
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer ${
              activeTab === 'users'
                ? 'bg-emerald-600 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            User Accounts ({users.length})
          </button>
        </div>

        {/* TAB 1: DYNAMIC KEYWORDS MANAGEMENT */}
        {activeTab === 'keywords' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Add Keyword Form */}
            <div className="bg-[#0b0f19] border border-slate-800/80 rounded-2xl p-6 space-y-4 h-fit">
              <div className="flex items-center gap-2 text-violet-400 text-xs font-mono font-bold uppercase tracking-wider">
                <Plus className="w-4 h-4" />
                Inject Detection Keyword
              </div>
              <p className="text-slate-400 text-xs">
                Injected trigger phrases will immediately be evaluated across all incoming email & message scans.
              </p>

              {keywordMsg && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-mono flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{keywordMsg}</span>
                </div>
              )}

              {keywordError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-xs font-mono flex items-center gap-2">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>{keywordError}</span>
                </div>
              )}

              <form onSubmit={handleAddKeyword} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-mono font-semibold uppercase text-slate-400 mb-1.5">
                    Phishing Trigger Phrase
                  </label>
                  <input
                    type="text"
                    required
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    placeholder="e.g. wire transfer pending"
                    className="w-full bg-[#070a12] border border-slate-800 rounded-xl p-2.5 text-white font-mono text-xs placeholder-slate-600 focus:outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono font-semibold uppercase text-slate-400 mb-1.5">
                    Risk Severity Weight (Points: 10 - 40)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="40"
                    required
                    value={newPoints}
                    onChange={(e) => setNewPoints(e.target.value)}
                    className="w-full bg-[#070a12] border border-slate-800 rounded-xl p-2.5 text-white font-mono text-xs focus:outline-none focus:border-violet-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-violet-600 hover:bg-violet-500 text-white font-mono font-bold text-xs uppercase py-2.5 rounded-xl transition-all cursor-pointer shadow-[0_0_15px_rgba(139,92,246,0.2)]"
                >
                  Deploy Trigger Phrase
                </button>
              </form>
            </div>

            {/* Keyword List Table */}
            <div className="lg:col-span-2 bg-[#0b0f19] border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl">
              <div className="p-4 border-b border-slate-800/80 flex justify-between items-center">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                  Active Database Heuristics ({keywords.length})
                </span>
              </div>

              <div className="divide-y divide-slate-800/80 max-h-[500px] overflow-y-auto">
                {keywords.map((kw) => (
                  <div key={kw.id} className="p-3.5 flex items-center justify-between gap-4 hover:bg-slate-900/30 transition-colors">
                    <div>
                      <span className="text-sm font-mono font-bold text-slate-200">"{kw.keyword}"</span>
                      <span className="text-xs font-mono text-slate-500 ml-2">Added: {new Date(kw.created_at).toLocaleDateString()}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-violet-500/10 border border-violet-500/20 text-violet-300">
                        +{kw.points} pts
                      </span>

                      <button
                        onClick={() => handleDeleteKeyword(kw.id)}
                        className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 rounded-lg text-xs transition-colors cursor-pointer"
                        title="Delete Keyword"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: INCIDENT REPORTS MANAGEMENT */}
        {activeTab === 'reports' && (
          <div className="bg-[#0b0f19] border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800/80">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                User-Reported Threat Ingestion Feed ({reports.length})
              </span>
            </div>

            {reports.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="text-slate-300 text-sm font-mono">Zero pending incident reports. All threats resolved.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-800/80">
                {reports.map((rep) => (
                  <div key={rep.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-900/30 transition-colors">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/30 text-rose-400 uppercase">
                          {rep.report_type}
                        </span>
                        <span className="text-xs font-mono text-slate-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(rep.created_at).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-xs font-mono text-slate-200 whitespace-pre-wrap mt-1">{rep.details}</p>
                    </div>

                    <div className="shrink-0">
                      <button
                        onClick={() => handleResolveReport(rep.id)}
                        className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-mono font-bold uppercase transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Resolve Incident
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: USER MANAGEMENT */}
        {activeTab === 'users' && (
          <div className="bg-[#0b0f19] border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800/80">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                Registered Security Analysts ({users.length})
              </span>
            </div>

            <div className="divide-y divide-slate-800/80">
              {users.map((u) => (
                <div key={u.id} className="p-4 flex items-center justify-between gap-4 hover:bg-slate-900/30 transition-colors">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-mono font-bold text-white">{u.name}</span>
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                        u.role === 'admin' 
                          ? 'bg-rose-500/20 border border-rose-500/30 text-rose-400' 
                          : 'bg-slate-800 text-slate-300'
                      }`}>
                        {u.role}
                      </span>
                    </div>
                    <span className="text-xs font-mono text-slate-500">{u.email}</span>
                  </div>

                  <span className="text-xs font-mono text-slate-500">
                    Joined: {new Date(u.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}