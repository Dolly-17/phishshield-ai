'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Link from 'next/link';
import { 
  History, 
  Search, 
  Filter, 
  Trash2, 
  ExternalLink, 
  Clock, 
  Globe, 
  Mail, 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Zap,
  CheckCircle2
} from 'lucide-react';

export default function HistoryPage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();

  const [history, setHistory] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL'); // 'ALL', 'URL', 'EMAIL'
  const [riskFilter, setRiskFilter] = useState('ALL'); // 'ALL', 'SAFE', 'MEDIUM', 'HIGH'
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (token) {
      fetchHistory();
    }
  }, [token]);

  const fetchHistory = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/scan/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setHistory(res.data.history);
      }
    } catch (err) {
      console.error('Error fetching scan history:', err);
    } finally {
      setDataLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this scan log from your audit trail?')) return;

    try {
      await axios.delete(`http://localhost:5000/api/scan/history/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(history.filter(item => item.id !== id));
    } catch (err) {
      alert('Failed to delete scan record.');
    }
  };

  // Filtered and Searched History
  const filteredHistory = history.filter((item) => {
    const matchesSearch = item.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'ALL' || item.scan_type === typeFilter;
    const matchesRisk = riskFilter === 'ALL' || item.risk_level === riskFilter;
    return matchesSearch && matchesType && matchesRisk;
  });

  if (loading || dataLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-[#070a12]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-emerald-400"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070a12] text-slate-100 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono font-semibold uppercase tracking-wider mb-2">
              <History className="w-3.5 h-3.5" />
              Security Audit Trail
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Threat Evaluation History
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Complete historical record of all evaluated URLs and analyzed social engineering payloads.
            </p>
          </div>

          <Link
            href="/scanner"
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-xl flex items-center gap-2 text-xs font-mono tracking-wider uppercase shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all shrink-0 cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            New Evaluation
          </Link>
        </div>

        {/* Search & Filters Controls */}
        <div className="bg-[#0b0f19] border border-slate-800/80 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
          
          {/* Search Bar */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search evaluated targets..."
              className="w-full bg-[#070a12] border border-slate-800 rounded-xl py-2 pl-10 pr-4 text-white font-mono text-xs placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            
            {/* Type Filter */}
            <div className="flex bg-[#070a12] p-1 rounded-xl border border-slate-800">
              {['ALL', 'URL', 'EMAIL'].map((type) => (
                <button
                  key={type}
                  onClick={() => setTypeFilter(type)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-mono font-bold uppercase transition-all cursor-pointer ${
                    typeFilter === type
                      ? 'bg-slate-800 text-emerald-400'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* Risk Filter */}
            <div className="flex bg-[#070a12] p-1 rounded-xl border border-slate-800">
              {['ALL', 'HIGH', 'MEDIUM', 'SAFE'].map((risk) => (
                <button
                  key={risk}
                  onClick={() => setRiskFilter(risk)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-mono font-bold uppercase transition-all cursor-pointer ${
                    riskFilter === risk
                      ? risk === 'HIGH' ? 'bg-rose-500/20 text-rose-400' :
                        risk === 'MEDIUM' ? 'bg-amber-500/20 text-amber-400' :
                        risk === 'SAFE' ? 'bg-emerald-500/20 text-emerald-400' :
                        'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {risk}
                </button>
              ))}
            </div>

          </div>

        </div>

        {/* History Stream List */}
        <div className="bg-[#0b0f19] border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl">
          {filteredHistory.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-slate-300 font-medium text-sm">No audit logs match your search filters.</p>
              <p className="text-slate-500 text-xs">Try adjusting your search criteria or execute a new threat scan.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {filteredHistory.map((item) => {
                const isExpanded = expandedId === item.id;
                const resultData = item.result || {};

                return (
                  <div key={item.id} className="p-4 sm:p-5 hover:bg-slate-900/30 transition-all">
                    
                    {/* Main Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 shrink-0 mt-0.5">
                          {item.scan_type === 'URL' ? (
                            <Globe className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Mail className="w-4 h-4 text-violet-400" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 uppercase">
                              {item.scan_type}
                            </span>
                            <span className="text-xs font-mono text-slate-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(item.created_at).toLocaleString()}
                            </span>
                          </div>

                          <p className="text-sm font-mono text-slate-200 truncate">{item.content}</p>
                        </div>
                      </div>

                      {/* Badges & Actions */}
                      <div className="flex items-center gap-3 shrink-0">
                        <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-lg uppercase tracking-wider border ${
                          item.risk_level === 'HIGH'
                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                            : item.risk_level === 'MEDIUM'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        }`}>
                          {item.risk_level} ({item.risk_score}%)
                        </span>

                        <button
                          onClick={() => setExpandedId(isExpanded ? null : item.id)}
                          className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-lg text-xs transition-colors cursor-pointer"
                          title="Toggle Details"
                        >
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>

                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 hover:border-rose-500/40 text-rose-400 rounded-lg text-xs transition-colors cursor-pointer"
                          title="Delete Scan Log"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                    </div>

                    {/* Expandable Technical Analysis Details */}
                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-slate-800/80 bg-[#070a12]/60 p-4 rounded-xl space-y-3 font-mono text-xs">
                        <div className="text-slate-300">
                          <strong className="text-slate-400">SOC Recommendation:</strong> {resultData.recommendation || 'No detailed recommendation recorded.'}
                        </div>

                        {item.scan_type === 'URL' && resultData.heuristics && (
                          <div className="space-y-1">
                            <span className="text-slate-400 font-bold block">Heuristic Findings ({resultData.heuristics.findingsCount}):</span>
                            {resultData.heuristics.findings?.length > 0 ? (
                              <ul className="list-disc list-inside space-y-1 text-slate-300">
                                {resultData.heuristics.findings.map((f, i) => (
                                  <li key={i}><span className="text-amber-400">{f.rule}:</span> {f.message}</li>
                                ))}
                              </ul>
                            ) : (
                              <span className="text-emerald-400">Zero heuristic structural violations.</span>
                            )}
                          </div>
                        )}

                        {item.scan_type === 'EMAIL' && resultData.triggersFound && (
                          <div className="space-y-1">
                            <span className="text-slate-400 font-bold block">Flagged Phrases ({resultData.triggersFoundCount}):</span>
                            <div className="flex flex-wrap gap-2 pt-1">
                              {resultData.triggersFound.map((t, i) => (
                                <span key={i} className="px-2 py-0.5 rounded bg-violet-500/10 border border-violet-500/20 text-violet-300 text-[11px]">
                                  "{t.phrase}" ({t.category})
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}