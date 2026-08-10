/**
 * THE GHOST ACADEMIC REGISTRY - ADMISSION ID AUTHENTICATION
 * app/login/page.js (Production UI for Admission ID + Access PIN)
 */

'use client';

import React, { useState } from 'react';
import { Shield, Key, ArrowRight, UserCheck, Lock, AlertCircle, Cpu } from 'lucide-react';

export default function LoginPage() {
  const [admissionId, setAdmissionId] = useState('GHOST-2026-8801');
  const [accessPin, setAccessPin] = useState('7700');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admissionId, accessPin }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Invalid Admission ID or Access PIN');
      }

      // Store JWT token and redirect to dashboard
      if (typeof window !== 'undefined') {
        localStorage.setItem('ghost_auth_token', data.token);
        localStorage.setItem('ghost_student', JSON.stringify(data.student));
        window.location.href = '/dashboard/learn';
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickPreset = (id, pin) => {
    setAdmissionId(id);
    setAccessPin(pin);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">
      {/* Background Cybernetic Radial Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/4 left-1/3 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Glassmorphic Card */}
      <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-8 shadow-2xl shadow-cyan-950/40 z-10 relative">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-tr from-cyan-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-cyan-500/20 mb-4 border border-cyan-400/30">
            <Cpu className="w-9 h-9 text-white animate-pulse" />
          </div>
          <h1 className="text-2xl font-bold tracking-wider text-white">THE GHOST</h1>
          <p className="text-xs font-mono tracking-widest text-cyan-400 mt-1 uppercase">
            Institutional Cybernetic LMS & Registry
          </p>
          <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-[11px] text-amber-400 font-mono">
            <Lock className="w-3 h-3" /> Public Registration Disabled
          </div>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-2.5 text-xs text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
              Admission ID (Student ID)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Shield className="w-4 h-4" />
              </div>
              <input
                type="text"
                required
                value={admissionId}
                onChange={(e) => setAdmissionId(e.target.value)}
                placeholder="GHOST-2026-8801"
                className="w-full pl-10 pr-4 py-3 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 font-mono focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
              Access PIN
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Key className="w-4 h-4" />
              </div>
              <input
                type="password"
                required
                maxLength={8}
                value={accessPin}
                onChange={(e) => setAccessPin(e.target.value)}
                placeholder="••••"
                className="w-full pl-10 pr-4 py-3 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 font-mono focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? (
              <span className="font-mono text-xs animate-pulse">AUTHENTICATING SESSION...</span>
            ) : (
              <>
                <span>ENTER THE GHOST DASHBOARD</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo Quick Selectors */}
        <div className="mt-8 pt-6 border-t border-slate-800/80 text-center">
          <p className="text-xs text-slate-500 mb-3 font-mono uppercase">Quick Demo Credentials:</p>
          <div className="grid grid-cols-2 gap-2 text-left">
            <button
              onClick={() => handleQuickPreset('GHOST-2026-8801', '7700')}
              type="button"
              className="p-2.5 bg-slate-950/60 hover:bg-slate-800/60 border border-slate-800 rounded-xl text-[11px] transition-all"
            >
              <div className="font-semibold text-cyan-400 font-mono">GHOST-2026-8801</div>
              <div className="text-slate-400 truncate">Alex Mercer (AI/ML)</div>
            </button>
            <button
              onClick={() => handleQuickPreset('GHOST-2026-9902', '7700')}
              type="button"
              className="p-2.5 bg-slate-950/60 hover:bg-slate-800/60 border border-slate-800 rounded-xl text-[11px] transition-all"
            >
              <div className="font-semibold text-indigo-400 font-mono">GHOST-2026-9902</div>
              <div className="text-slate-400 truncate">Sarah Connor (CyberSec)</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
