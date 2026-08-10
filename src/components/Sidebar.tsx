import React from 'react';
import { LayoutDashboard, CreditCard, Bot, Radio, Award, Shield, Code, UserCheck, HelpCircle, ShieldAlert, Key, Search } from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  trackName: string;
  role?: UserRole;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, trackName, role = 'STUDENT' }) => {
  const studentMenuItems = [
    {
      id: 'learn',
      label: 'LMS Dashboard & Learn',
      icon: LayoutDashboard,
      badge: '/student/dashboard',
    },
    {
      id: 'daily_code',
      label: 'Daily Code Assignment',
      icon: Code,
      badge: 'Daily',
    },
    {
      id: 'ai_tutor',
      label: '24/7 Ghost AI Tutor',
      icon: Bot,
      badge: 'Gemini 3.6',
    },
    {
      id: 'seo_console',
      label: 'Search Console & SEO',
      icon: Search,
      badge: 'Google GSC',
    },
    {
      id: 'profile',
      label: 'My Profile & ID Badge',
      icon: CreditCard,
      badge: '/student/profile',
    },
  ];

  if (role === 'FACULTY' || role === 'SUPER_ADMIN') {
    studentMenuItems.unshift({
      id: 'faculty_portal',
      label: 'Faculty Command Suite',
      icon: UserCheck,
      badge: '/faculty/dashboard',
    });
  }

  if (role === 'SUPER_ADMIN') {
    studentMenuItems.unshift({
      id: 'godfather_core',
      label: 'Admin Godfather Core',
      icon: Shield,
      badge: '/admin/godfather-core',
    });
  }

  return (
    <aside className="w-64 bg-slate-950/80 border-r border-slate-800 flex flex-col justify-between p-4 shrink-0 font-sans">
      <div className="space-y-6">
        <div className="p-3 bg-gradient-to-br from-cyan-950/30 to-slate-900 border border-cyan-500/20 rounded-xl">
          <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider block">Active Track</span>
          <div className="text-xs font-semibold text-white mt-1 leading-snug truncate">{trackName}</div>
          <div className="mt-2 text-[10px] font-mono text-emerald-400 flex items-center gap-1">
            <Shield className="w-3 h-3" /> Godfather Verified
          </div>
        </div>

        <div className="space-y-1">
          <span className="px-3 text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-2">
            Institutional Portal Navigation
          </span>

          {studentMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full px-3 py-2.5 rounded-xl text-xs font-mono flex items-center justify-between transition-all group ${
                  isActive
                    ? 'bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 font-semibold shadow-lg shadow-cyan-950/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[8.5px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                      isActive ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-900 text-slate-500'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl text-[10px] font-mono text-slate-400 space-y-1">
        <div className="text-cyan-400 font-semibold flex items-center gap-1">
          <Code className="w-3.5 h-3.5" /> ZERO-REDIRECTION ENGINE
        </div>
        <p className="text-slate-500 text-[9.5px]">
          Multi-tenant portal boundary enforced with HTTP 403 route guards.
        </p>
      </div>
    </aside>
  );
};
