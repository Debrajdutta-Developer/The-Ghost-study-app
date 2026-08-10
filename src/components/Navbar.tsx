import React from 'react';
import { ShieldCheck, Cpu, Bot, LogOut, Radio, Award, User, Bell } from 'lucide-react';
import { Student } from '../types';

interface NavbarProps {
  student: Student | null;
  onLogout: () => void;
  onOpenAiTutor: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  student,
  onLogout,
  onOpenAiTutor,
  activeTab,
  setActiveTab,
}) => {
  return (
    <header className="h-16 bg-slate-950/90 border-b border-slate-800/80 backdrop-blur-xl sticky top-0 z-40 px-4 md:px-6 flex items-center justify-between">
      {/* Brand Identity */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-tr from-cyan-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-cyan-500/20 border border-cyan-400/30">
          <Cpu className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-white tracking-widest text-sm font-sans">THE GHOST</span>
            <span className="px-1.5 py-0.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded text-[9px] font-mono">
              v2.6 ZERO-TRUST
            </span>
          </div>
          <p className="text-[10px] font-mono text-slate-400 -mt-0.5">
            Institutional Cybernetic LMS & Registry
          </p>
        </div>
      </div>

      {/* Center Webhook Status Telemetry */}
      <div className="hidden lg:flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1 bg-slate-900 border border-slate-800 rounded-full text-xs font-mono">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-slate-300">Pub/Sub Engine:</span>
          <span className="text-emerald-400 font-semibold">204 NO_CONTENT QUEUED</span>
        </div>

        <button
          onClick={() => setActiveTab('webhooks')}
          className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 underline underline-offset-4"
        >
          View Telemetry
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* 24/7 AI Tutor Launch Button */}
        <button
          onClick={onOpenAiTutor}
          className="px-3 py-1.5 bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 hover:from-cyan-500/30 hover:to-indigo-500/30 border border-cyan-500/40 text-cyan-300 rounded-xl text-xs font-mono flex items-center gap-2 transition-all shadow-md shadow-cyan-950/50"
        >
          <Bot className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span className="hidden sm:inline">AI TUTOR 24/7</span>
        </button>

        {/* Student Profile Info */}
        {student && (
          <div className="flex items-center gap-3 pl-3 border-l border-slate-800">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-semibold text-white">{student.fullName}</div>
              <div className="text-[10px] font-mono text-cyan-400">{student.admissionId}</div>
            </div>
            <div className="w-9 h-9 rounded-xl overflow-hidden border border-cyan-500/40 bg-slate-800">
              <img src={student.avatarUrl} alt={student.fullName} className="w-full h-full object-cover" />
            </div>
            <button
              onClick={onLogout}
              title="Logout Session"
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-900 rounded-xl transition-all"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
