import React, { useState } from 'react';
import { ShieldCheck, Award, CheckCircle2, Lock, Cpu, Search } from 'lucide-react';
import { Certificate } from '../types';
import { MOCK_CERTIFICATE } from '../mockData';

export const PublicVerifyPage: React.FC = () => {
  const [searchHash, setSearchHash] = useState('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  const [certData, setCertData] = useState<Certificate | null>(MOCK_CERTIFICATE);

  const handleVerifySearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchHash.trim()) return;

    // Returns mock record or custom hash record
    setCertData({
      ...MOCK_CERTIFICATE,
      sha256Hash: searchHash,
    });
  };

  return (
    <div className="p-6 font-sans flex flex-col items-center justify-center min-h-[80vh]">
      <div className="max-w-2xl w-full bg-slate-900/90 border border-slate-800/80 rounded-2xl p-8 backdrop-blur-2xl shadow-2xl shadow-cyan-950/40 space-y-6 relative overflow-hidden">
        
        {/* Top Search Bar */}
        <form onSubmit={handleVerifySearch} className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchHash}
              onChange={(e) => setSearchHash(e.target.value)}
              placeholder="Paste SHA-256 Certificate Hash..."
              className="w-full pl-4 pr-10 py-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono rounded-xl flex items-center gap-2"
          >
            <Search className="w-4 h-4" /> VERIFY
          </button>
        </form>

        {certData && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Verified Badge Header */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full text-xs font-mono w-fit">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{certData.verificationStatus}</span>
            </div>

            <div className="flex items-start justify-between border-b border-slate-800 pb-6">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block mb-1">
                  THE GHOST INSTITUTIONAL REGISTRY
                </span>
                <h1 className="text-2xl font-bold text-white tracking-tight">{certData.trackTitle}</h1>
                <p className="text-xs text-slate-400 mt-1">Official Cryptographic Academic Audit Record</p>
              </div>
              <div className="w-12 h-12 bg-cyan-500/10 border border-cyan-500/30 rounded-2xl flex items-center justify-center text-cyan-400 shrink-0">
                <Award className="w-6 h-6" />
              </div>
            </div>

            {/* Transcript Data Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl">
                <span className="text-slate-500 block text-[10px] uppercase">Recipient Operative</span>
                <span className="text-sm font-bold text-white block mt-0.5">{certData.studentName}</span>
                <span className="text-[10px] text-cyan-400">ID: GHOST-2026-8801</span>
              </div>

              <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl">
                <span className="text-slate-500 block text-[10px] uppercase">Academic Cumulative Score</span>
                <span className="text-sm font-bold text-emerald-400 block mt-0.5">{certData.totalScore}% (A+ GRADE)</span>
                <span className="text-[10px] text-slate-400">Duration: {certData.durationMonths} Months</span>
              </div>

              <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl">
                <span className="text-slate-500 block text-[10px] uppercase">Issuing Date</span>
                <span className="text-slate-200 block font-semibold mt-0.5">{certData.issueDate}</span>
              </div>

              <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl">
                <span className="text-slate-500 block text-[10px] uppercase">Chief Authority</span>
                <span className="text-cyan-300 block font-semibold mt-0.5">The Godfather Signature Verified</span>
              </div>
            </div>

            {/* Cryptographic Hash Block */}
            <div className="p-4 bg-slate-950 border border-cyan-500/30 rounded-xl space-y-1.5 font-mono text-[11px]">
              <div className="flex justify-between items-center text-cyan-400 font-bold text-[10px]">
                <span>SHA-256 ANTI-TAMPER CRYPTOGRAPHIC SIGNATURE</span>
                <Lock className="w-3.5 h-3.5" />
              </div>
              <div className="text-slate-300 break-all bg-slate-900 p-2.5 rounded border border-slate-800/80">
                {certData.sha256Hash}
              </div>
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-slate-800 flex justify-between items-center text-[10px] font-mono text-slate-500">
          <span>QUERY LATENCY: 12ms • PostgreSQL RLS Enforced</span>
          <span>THE GHOST ACADEMIC REGISTRY 2026</span>
        </div>
      </div>
    </div>
  );
};
