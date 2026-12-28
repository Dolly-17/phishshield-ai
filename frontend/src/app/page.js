'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Scan, 
  Globe, 
  Mail, 
  Cpu, 
  Database, 
  ArrowRight, 
  Lock, 
  Activity, 
  Zap, 
  Terminal,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#070a12] text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-300">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-28 md:pt-28 md:pb-36">
        {/* Glow Gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[300px] bg-violet-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-8">
          
          {/* Top Security Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-semibold tracking-wider uppercase shadow-[0_0_20px_rgba(16,185,129,0.2)]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Next-Gen Phishing Threat Intelligence Platform
          </div>

          {/* Headline */}
          <div className="max-w-4xl mx-auto space-y-4">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-tight">
              Neutralize Phishing & Fraud <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
                Before It Strikes.
              </span>
            </h1>

            <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
              Autonomous, dual-engine defense. Deconstruct zero-day malicious links using 10 structural heuristic rules, VirusTotal global intelligence, and social engineering NLP parsers.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href={user ? "/dashboard" : "/login"}
              className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-8 py-3.5 rounded-xl flex items-center justify-center gap-2.5 text-sm font-mono tracking-wider uppercase shadow-[0_0_25px_rgba(16,185,129,0.4)] transition-all cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              {user ? "Access Security Center" : "Launch Security Console"}
            </Link>

            <Link
              href="/scanner"
              className="w-full sm:w-auto bg-[#0b0f19] hover:bg-[#0f1422] border border-slate-800 hover:border-slate-700 text-slate-300 font-mono font-semibold px-8 py-3.5 rounded-xl flex items-center justify-center gap-2 text-sm transition-all cursor-pointer"
            >
              <Scan className="w-4 h-4 text-emerald-400" />
              Test Threat Scanner
            </Link>
          </div>

          {/* Interactive Hero Telemetry Badge */}
          <div className="pt-12 max-w-3xl mx-auto">
            <div className="bg-[#0b0f19]/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-4 sm:p-6 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-mono font-bold text-rose-400 uppercase tracking-wider">Zero-Day Detection Rate</div>
                  <div className="text-white font-mono text-sm sm:text-base font-bold">10 Structural Heuristics + 70+ Antivirus Engines</div>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono text-slate-400 border-t sm:border-t-0 sm:border-l border-slate-800 pt-3 sm:pt-0 sm:pl-6">
                <div>
                  <span className="text-emerald-400 font-bold block text-base">&lt; 250ms</span>
                  <span>Latency</span>
                </div>
                <div>
                  <span className="text-white font-bold block text-base">100% Cloud</span>
                  <span>PostgreSQL</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Architecture & Capabilities Section */}
      <section className="py-20 border-t border-slate-800/60 bg-[#090d16]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">
              System Defense Architecture
            </div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              Multi-Layered Threat Inspection
            </h2>
            <p className="text-slate-400 text-sm">
              How our platform dissects deceptive digital payloads in real time.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Card 1: Heuristic Engine */}
            <div className="bg-[#0b0f19] border border-slate-800/80 hover:border-emerald-500/30 rounded-2xl p-6 space-y-4 transition-all">
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 w-fit">
                <Globe className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Heuristic DNA Inspection</h3>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                Evaluates IP-in-hostname, brand spoofing keywords, suspicious TLDs, URL obfuscation (@ symbols), and excessive subdomain nesting.
              </p>
            </div>

            {/* Card 2: Threat Feeds */}
            <div className="bg-[#0b0f19] border border-slate-800/80 hover:border-cyan-500/30 rounded-2xl p-6 space-y-4 transition-all">
              <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400 w-fit">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">VirusTotal Threat Telemetry</h3>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                Connects to VirusTotal v3 REST API to aggregate real-time threat intelligence across 70+ global antivirus vendors.
              </p>
            </div>

            {/* Card 3: Social Engineering */}
            <div className="bg-[#0b0f19] border border-slate-800/80 hover:border-violet-500/30 rounded-2xl p-6 space-y-4 transition-all">
              <div className="p-3 bg-violet-500/10 border border-violet-500/20 rounded-xl text-violet-400 w-fit">
                <Mail className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Social Engineering NLP</h3>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                Scans email and message text for psychological panic triggers, false urgency, credential requests, and hidden malicious links.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* Industry Awareness Stats */}
      <section className="py-16 border-t border-slate-800/60 bg-[#070a12]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
            <div className="space-y-1">
              <div className="text-4xl font-extrabold font-mono text-rose-400">91%</div>
              <p className="text-slate-400 text-xs uppercase tracking-wider font-mono">Of all cyberattacks start with a phishing email</p>
            </div>

            <div className="space-y-1">
              <div className="text-4xl font-extrabold font-mono text-amber-400">3.4B</div>
              <p className="text-slate-400 text-xs uppercase tracking-wider font-mono">Phishing emails dispatched worldwide daily</p>
            </div>

            <div className="space-y-1">
              <div className="text-4xl font-extrabold font-mono text-emerald-400">0 ms</div>
              <p className="text-slate-400 text-xs uppercase tracking-wider font-mono">Zero-day exposure with heuristic scanning</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/60 py-8 bg-[#0b0f19] text-center text-xs text-slate-500 font-mono">
        <p>PhishShield AI — Open Threat Intelligence Platform // Built for Enterprise Security</p>
      </footer>

    </div>
  );
}