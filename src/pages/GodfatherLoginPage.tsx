import React, { useState } from 'react';
import { Crown, Key, Lock, Mail, ShieldCheck, AlertCircle, ArrowRight, Sparkles, CheckCircle2, Cpu } from 'lucide-react';
import { GODFATHER_USER } from '../mockData';

interface GodfatherLoginPageProps {
  onLoginSuccess: (user: any) => void;
  onNavigateToStudent?: () => void;
}

export const GodfatherLoginPage: React.FC<GodfatherLoginPageProps> = ({
  onLoginSuccess,
  onNavigateToStudent,
}) => {
  const [email, setEmail] = useState('sunilsoren@gmail.com');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [authSuccess, setAuthSuccess] = useState(false);

  const handleGodfatherAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/godfather/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          username: email.trim(),
          password: password.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Invalid Godfather Sovereign Credentials.');
      }

      setAuthSuccess(true);

      setTimeout(() => {
        onLoginSuccess({
          ...GODFATHER_USER,
          ...data.user,
          role: 'SUPER_ADMIN',
          isGodfather: true,
          omniAccess: true,
        });
      }, 700);
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Background Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] bg-gradient-to-tr from-amber-500/10 via-yellow-500/5 to-amber-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-slate-900/95 backdrop-blur-2xl border-2 border-amber-500/40 rounded-3xl p-8 sm:p-9 shadow-2xl shadow-amber-950/50 z-10 relative">
        {/* Sovereign Header */}
        <div className="flex flex-col items-center text-center mb-7">
          <div className="w-16 h-16 bg-gradient-to-tr from-amber-500 via-yellow-400 to-amber-600 rounded-2xl flex items-center justify-center shadow-xl shadow-amber-500/30 mb-4 border border-amber-300/60 transform hover:scale-105 transition-transform">
            <Crown className="w-9 h-9 text-slate-950" />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 border border-amber-500/40 rounded-full text-amber-300 text-[10px] font-mono font-bold tracking-widest uppercase mb-2">
            <Sparkles className="w-3 h-3 text-amber-400" /> SOVEREIGN MASTER CONSOLE
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-mono uppercase">
            THE GODFATHER CORE
          </h1>
          <p className="text-xs font-mono text-slate-400 mt-1 max-w-xs leading-relaxed">
            Restricted Master Authentication Portal for Sovereign Governance & Omni-Access Control
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-2.5 text-xs text-rose-300 font-mono">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {authSuccess && (
          <div className="mb-6 p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-2.5 text-xs text-emerald-300 font-mono">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>Sovereign Credentials Verified. Unlocking All Portals...</span>
          </div>
        )}

        <form onSubmit={handleGodfatherAuth} className="space-y-4 font-sans">
          <div>
            <label className="block text-xs font-mono text-amber-300 font-bold uppercase tracking-wider mb-1.5 flex items-center justify-between">
              <span>Sovereign Username / Email</span>
              <span className="text-[10px] text-slate-500 font-normal">Sunil Soren Master Key</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-400/70" />
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sunilsoren@gmail.com"
                className="w-full pl-10 pr-3.5 py-3 bg-slate-950/90 border border-amber-500/30 focus:border-amber-400 text-white rounded-xl text-xs font-mono outline-none shadow-inner transition-all placeholder:text-slate-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-amber-300 font-bold uppercase tracking-wider mb-1.5 flex items-center justify-between">
              <span>Sovereign Master Password</span>
              <span className="text-[10px] text-slate-500 font-normal">256-bit Encrypted</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-400/70" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter Godfather Password"
                className="w-full pl-10 pr-3.5 py-3 bg-slate-950/90 border border-amber-500/30 focus:border-amber-400 text-white rounded-xl text-xs font-mono outline-none shadow-inner transition-all placeholder:text-slate-600"
              />
            </div>
          </div>

          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl space-y-1">
            <div className="text-[11px] font-mono text-amber-300 font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Omni-Access Authorization</span>
            </div>
            <p className="text-[10px] font-sans text-slate-400 leading-normal">
              Authenticating as Sunil Soren grants seamless, instant access to Student Courses, Teacher Grading Suite, and Admin Godfather Core without token restrictions.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || authSuccess}
            className="w-full py-3.5 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-bold font-mono text-xs rounded-xl shadow-xl shadow-amber-950/60 flex items-center justify-center gap-2 transition-all cursor-pointer transform active:scale-[0.99]"
          >
            {loading ? (
              <span>VERIFYING SOVEREIGN KEY...</span>
            ) : authSuccess ? (
              <span>ACCESS GRANTED ✓</span>
            ) : (
              <>
                <Crown className="w-4 h-4" />
                <span>AUTHENTICATE AS THE GODFATHER</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {onNavigateToStudent && (
          <div className="mt-6 pt-4 border-t border-slate-800/80 text-center">
            <button
              type="button"
              onClick={onNavigateToStudent}
              className="text-xs font-mono text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
            >
              &larr; Return to Public Portal
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
