import React from 'react';
import { ShieldCheck, Cpu, Bot, LogOut, Radio, Award, User, Bell, Crown, GraduationCap, UserCheck, CreditCard } from 'lucide-react';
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
  const isGodfather =
    student?.role === 'SUPER_ADMIN' ||
    student?.isGodfather ||
    student?.admissionId?.includes('GODFATHER') ||
    student?.fullName?.toLowerCase().includes('sunil');

  return (
    <header className="h-16 bg-slate-950/90 border-b border-slate-800/80 backdrop-blur-xl sticky top-0 z-40 px-4 md:px-6 flex items-center justify-between">
      {/* Brand Identity */}
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold shadow-lg border ${
          isGodfather
            ? 'bg-gradient-to-tr from-amber-500 to-yellow-600 border-amber-400/50 shadow-amber-500/20 text-slate-950'
            : 'bg-gradient-to-tr from-cyan-500 to-indigo-600 border-cyan-400/30 shadow-cyan-500/20 text-white'
        }`}>
          {isGodfather ? <Crown className="w-5 h-5" /> : <Cpu className="w-5 h-5 text-white" />}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-white tracking-widest text-sm font-sans">
              {isGodfather ? 'GODFATHER CORE' : 'THE GHOST'}
            </span>
            <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
              isGodfather
                ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300'
                : 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-400'
            }`}>
              {isGodfather ? 'OMNI-SOVEREIGN' : 'v2.6 ZERO-TRUST'}
            </span>
          </div>
          <p className="text-[10px] font-mono text-slate-400 -mt-0.5">
            {isGodfather ? 'Supreme Academic Governance Suite' : 'Institutional Cybernetic LMS & Registry'}
          </p>
        </div>
      </div>

      {/* Center Godfather Omni-Access Portal Switcher Bar */}
      {isGodfather ? (
        <div className="hidden md:flex items-center gap-1.5 p-1 bg-slate-900/90 border border-amber-500/30 rounded-xl font-mono text-xs shadow-inner">
          <button
            onClick={() => setActiveTab('learn')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === 'learn'
                ? 'bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-bold'
                : 'text-slate-400 hover:text-cyan-300 hover:bg-slate-800'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Student Portal</span>
          </button>

          <button
            onClick={() => setActiveTab('faculty_portal')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === 'faculty_portal'
                ? 'bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 font-bold'
                : 'text-slate-400 hover:text-indigo-300 hover:bg-slate-800'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Teacher Portal</span>
          </button>

          <button
            onClick={() => setActiveTab('godfather_core')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === 'godfather_core'
                ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold'
                : 'text-slate-400 hover:text-amber-300 hover:bg-slate-800'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>Admin Core</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === 'profile' || activeTab === 'id_card'
                ? 'bg-yellow-500/20 border border-yellow-500/40 text-yellow-300 font-bold'
                : 'text-slate-400 hover:text-yellow-300 hover:bg-slate-800'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Godfather ID Card</span>
          </button>
        </div>
      ) : (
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
      )}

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
              <div className="text-xs font-semibold text-white flex items-center gap-1 justify-end">
                {isGodfather && <Crown className="w-3 h-3 text-amber-400" />}
                <span>{student.fullName}</span>
              </div>
              <div className={`text-[10px] font-mono font-bold ${isGodfather ? 'text-amber-400' : 'text-cyan-400'}`}>
                {student.admissionId}
              </div>
            </div>
            <div
              onClick={() => setActiveTab('profile')}
              className={`w-9 h-9 rounded-xl overflow-hidden border bg-slate-800 cursor-pointer transition-transform hover:scale-105 ${
                isGodfather ? 'border-amber-500/50 shadow-md shadow-amber-950' : 'border-cyan-500/40'
              }`}
              title="View Master ID Card"
            >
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

