import React, { useState } from 'react';
import { UserCheck, Upload, FileText, Send, CheckCircle2, ArrowLeft, Shield } from 'lucide-react';

interface FacultyApplicationPageProps {
  onBackToLogin?: () => void;
}

export const FacultyApplicationPage: React.FC<FacultyApplicationPageProps> = ({ onBackToLogin }) => {
  const [candidateName, setCandidateName] = useState('');
  const [email, setEmail] = useState('');
  const [expertiseArea, setExpertiseArea] = useState('AI_ML');
  const [resumeLink, setResumeLink] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 relative font-sans">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl relative z-10 space-y-6">
        {onBackToLogin && (
          <button
            type="button"
            onClick={onBackToLogin}
            className="flex items-center gap-1.5 text-xs font-mono text-cyan-400 hover:text-cyan-300 transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Faculty Login
          </button>
        )}

        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-full text-xs font-mono mb-2">
            <UserCheck className="w-4 h-4" /> FACULTY ONBOARDING GATEWAY
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">Faculty Candidate Vetting Gateway</h1>
          <p className="text-xs text-slate-400 mt-1">
            Submit candidate credentials and resume link for Godfather Core administrative evaluation.
          </p>
        </div>

        {submitted ? (
          <div className="p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-center space-y-3 font-mono">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <h3 className="text-base font-bold text-emerald-300">APPLICATION SUBMITTED TO GODFATHER CORE</h3>
            <p className="text-xs text-slate-300 font-sans">
              Your credentials have been routed to the Academic Governance Council. Upon approval, your Faculty ID (FID) and temporary token will be dispatched via encrypted email.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs">
            <div>
              <label className="block font-mono text-slate-400 uppercase mb-1.5">Candidate Full Name (Sir / Madam)</label>
              <input
                type="text"
                required
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                placeholder="Dr. Evelyn Vance"
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <div>
              <label className="block font-mono text-slate-400 uppercase mb-1.5">Institutional Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="evelyn.vance@ghost-academy.org"
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <div>
              <label className="block font-mono text-slate-400 uppercase mb-1.5">Subject Matter Expertise & Track Focus</label>
              <select
                value={expertiseArea}
                onChange={(e) => setExpertiseArea(e.target.value)}
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-cyan-300 focus:outline-none focus:border-cyan-500 font-mono"
              >
                <option value="AI_ML">CS-01: Advanced AI, LLMs & Agentic Systems</option>
                <option value="CYBER_SEC">CS-02: Offensive Cyber Security & Zero-Trust</option>
                <option value="QUANTUM_COMP">CS-03: Quantum Computing & Cryptography</option>
                <option value="CLOUD_K8S">CS-04: Cloud Architecture & Microservices</option>
                <option value="HFT_SYSTEMS">CS-05: High-Frequency Trading Systems</option>
                <option value="EBPF_LINUX">CS-06: eBPF Kernel Probing & Linux Systems</option>
                <option value="COMPILERS">CS-10: Compiler Construction & LLVM</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-slate-400 uppercase mb-1.5">External Resume URL / ArXiv Portfolio</label>
              <input
                type="url"
                required
                value={resumeLink}
                onChange={(e) => setResumeLink(e.target.value)}
                placeholder="https://arxiv.org/pdf/... or https://linkedin.com/in/..."
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 font-bold text-xs font-mono rounded-xl text-slate-950 shadow-lg flex items-center justify-center gap-2 transition-all"
            >
              <Send className="w-4 h-4" /> SUBMIT APPLICATION FOR GODFATHER CORE VETTING
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
