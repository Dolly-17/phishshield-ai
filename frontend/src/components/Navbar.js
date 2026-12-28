'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  ShieldCheck, 
  LayoutDashboard, 
  Scan, 
  History, 
  AlertOctagon, 
  ShieldAlert, 
  LogOut, 
  User 
} from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  if (!user) return null;

  const navLinks = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Threat Scanner', href: '/scanner', icon: Scan },
    { name: 'Scan History', href: '/history', icon: History },
    { name: 'Report Threat', href: '/report', icon: AlertOctagon },
  ];

  if (user.role === 'admin') {
    navLinks.push({ name: 'Admin Panel', href: '/admin', icon: ShieldAlert });
  }

  return (
    <nav className="bg-[#0b0f19]/90 backdrop-blur-xl border-b border-emerald-950/40 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo with Neon Emerald Badge */}
          <Link href="/dashboard" className="flex items-center gap-2.5 group">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl group-hover:border-emerald-400 group-hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <span className="font-extrabold text-white text-lg tracking-wider">
              PHISH<span className="text-emerald-400 font-mono">SHIELD</span>
              <span className="text-[10px] ml-1.5 px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono font-normal border border-emerald-500/30">AI</span>
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-1.5">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold tracking-wide uppercase transition-all ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {link.name}
                </Link>
              );
            })}
          </div>

          {/* User Profile & Logout */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#0f1422] border border-slate-800/80 rounded-xl text-xs font-mono">
              <User className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-slate-200">{user.name}</span>
              {user.role === 'admin' && (
                <span className="bg-rose-500/20 text-rose-300 text-[10px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider border border-rose-500/30">
                  SOC Admin
                </span>
              )}
            </div>

            <button
              onClick={logout}
              title="Sign Out"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 hover:border-rose-500/60 text-rose-300 rounded-xl text-xs font-medium transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>

        </div>
      </div>
    </nav>
  );
}