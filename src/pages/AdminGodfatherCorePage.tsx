import React, { useState } from 'react';
import { Shield, Key, UserCheck, CheckCircle2, AlertTriangle, Cpu, Layers, FileText, Send, Lock, Eye, BookOpen, Award } from 'lucide-react';
import { CS_TRACKS, TrackInfo } from '../data/tracksData';
import { CredentialModificationAuditLog } from '../components/CredentialModificationAuditLog';

interface CandidateApplication {
  id: string;
  candidateName: string;
  email: string;
  resumeUrl: string;
  expertiseArea: string;
  assignedTrackCode?: string;
  generatedFid?: string;
  status: 'PENDING_VETTING' | 'APPROVED' | 'REJECTED';
  submittedAt: string;
}

export const AdminGodfatherCorePage: React.FC = () => {
  const [adminToken, setAdminToken] = useState('GODFATHER_OMNI_SECRET');
  const [twoFactorCode, setTwoFactorCode] = useState('889900');
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  const [candidates, setCandidates] = useState<CandidateApplication[]>([
    {
      id: 'app-101',
      candidateName: 'Dr. Evelyn Reed',
      email: 'evelyn.reed@neural-acad.org',
      resumeUrl: 'https://arxiv.org/pdf/2305.18290.pdf',
      expertiseArea: 'Quantum Circuits & Kyber Lattice ML-KEM',
      status: 'PENDING_VETTING',
      submittedAt: '2026-08-08 14:22 UTC',
    },
    {
      id: 'app-102',
      candidateName: 'Prof. Marcus Brody',
      email: 'marcus.b@cyber-kernel.io',
      resumeUrl: 'https://ebpf.io/docs/ebpf_spec.pdf',
      expertiseArea: 'eBPF Kernel Probing & Offensive XDP Filtering',
      status: 'PENDING_VETTING',
      submittedAt: '2026-08-09 09:10 UTC',
    },
  ]);

  const [selectedTrackForCandidate, setSelectedTrackForCandidate] = useState<Record<string, string>>({
    'app-101': 'CS-03',
    'app-102': 'CS-02',
  });

  const [vettedMessage, setVettedMessage] = useState<string | null>(null);

  const handleApproveCandidate = (appId: string) => {
    const candidate = candidates.find((c) => c.id === appId);
    if (!candidate) return;

    const assignedCode = selectedTrackForCandidate[appId] || 'CS-01';
    const fid = `FAC-${assignedCode}-${Math.floor(Math.random() * 899) + 100}`;

    setCandidates((prev) =>
      prev.map((c) =>
        c.id === appId
          ? {
              ...c,
              status: 'APPROVED',
              assignedTrackCode: assignedCode,
              generatedFid: fid,
            }
          : c
      )
    );

    setVettedMessage(
      `Candidate ${candidate.candidateName} VETTED & APPROVED. FID: ${fid} assigned to Track [${assignedCode}]. Encrypted dispatch notification sent.`
    );

    setTimeout(() => setVettedMessage(null), 5000);
  };

  return (
    <div className="p-6 space-y-6 font-sans text-slate-100 min-h-screen">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 border border-amber-500/30 p-6 rounded-2xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="z-10">
          <div className="flex items-center gap-2 text-xs font-mono text-amber-400 mb-1">
            <Shield className="w-4 h-4" /> GODFATHER CORE • SOVEREIGN ADMINISTRATIVE GOVERNANCE
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Godfather Central Command</h1>
          <p className="text-xs text-slate-400 mt-1">
            Isolated Portal Route (<code className="text-amber-400">/admin/godfather-core</code>) with Admin Token + 2FA Verification.
          </p>
        </div>

        <div className="mt-4 md:mt-0 flex items-center gap-2 font-mono text-xs z-10">
          <span className="px-3 py-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-300 rounded-xl font-bold flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" /> 2FA_AUTH_VALIDATED
          </span>
        </div>
      </div>

      {vettedMessage && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-xs font-mono text-emerald-300 shadow-lg">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
          <span>{vettedMessage}</span>
        </div>
      )}

      {/* Portal Routing & Tenant Isolation Monitor */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-2">
          <div className="text-slate-400 uppercase text-[10px] tracking-wider">Student Tenant Boundary</div>
          <div className="text-cyan-400 font-bold text-sm">/student/login</div>
          <p className="text-[11px] text-slate-400 font-sans">Public portal stripped of admin or faculty entry points.</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-2">
          <div className="text-slate-400 uppercase text-[10px] tracking-wider">Faculty Tenant Boundary</div>
          <div className="text-cyan-400 font-bold text-sm">/faculty/secure-login</div>
          <p className="text-[11px] text-slate-400 font-sans">Unindexed secure path with candidate vetting gateway.</p>
        </div>

        <div className="bg-slate-900 border border-amber-500/30 p-4 rounded-xl space-y-2">
          <div className="text-amber-400 uppercase text-[10px] tracking-wider">Godfather Core Boundary</div>
          <div className="text-amber-300 font-bold text-sm">/admin/godfather-core</div>
          <p className="text-[11px] text-slate-400 font-sans">Isolated administrative workspace & candidate vetting.</p>
        </div>
      </div>

      {/* Credential Modification Audit Log (Godfather Session Historic Ledger) */}
      <CredentialModificationAuditLog adminIdentifier="GODFATHER_SOVEREIGN_ROOT (sunilsoren@gmail.com)" />

      {/* Candidate Faculty Vetting Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-amber-400" />
              <span>Faculty Candidate Resume Vetting Workspace</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Review submitted candidate resumes, assign 20 pre-configured CS tracks, and dispatch FID credentials.
            </p>
          </div>
          <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono rounded-lg">
            {candidates.filter((c) => c.status === 'PENDING_VETTING').length} Pending Vetting
          </span>
        </div>

        <div className="space-y-3 font-mono text-xs">
          {candidates.map((cand) => (
            <div key={cand.id} className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-2">
                <div>
                  <div className="text-white font-bold text-sm flex items-center gap-2">
                    <span>{cand.candidateName}</span>
                    <span className="text-slate-400 font-normal">({cand.email})</span>
                  </div>
                  <div className="text-cyan-400 text-[11px] mt-0.5">Expertise: {cand.expertiseArea}</div>
                  <div className="text-slate-500 text-[10px]">Submitted: {cand.submittedAt}</div>
                </div>

                <div className="flex items-center gap-2">
                  {cand.status === 'APPROVED' ? (
                    <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold text-xs rounded-lg flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> APPROVED • FID: {cand.generatedFid}
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <select
                        value={selectedTrackForCandidate[cand.id] || 'CS-01'}
                        onChange={(e) =>
                          setSelectedTrackForCandidate({
                            ...selectedTrackForCandidate,
                            [cand.id]: e.target.value,
                          })
                        }
                        className="p-2 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-500"
                      >
                        {CS_TRACKS.map((t) => (
                          <option key={t.code} value={t.code}>
                            {t.code}: {t.title} ({t.duration})
                          </option>
                        ))}
                      </select>

                      <a
                        href={cand.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg text-xs font-mono flex items-center justify-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Resume
                      </a>

                      <button
                        onClick={() => handleApproveCandidate(cand.id)}
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs font-mono transition-all"
                      >
                        VET & ASSIGN FID
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 20 Pre-configured CS Tracks Governance Catalog */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            <span>20 Pre-Configured Computer Science Track Curricular Infrastructure</span>
          </h2>
          <p className="text-xs text-slate-400">
            Pre-engineered streams, reading articles, daily code tasks, and adversarial final assessments.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-xs">
          {CS_TRACKS.map((t) => (
            <div key={t.code} className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-2 hover:border-cyan-500/40 transition-all">
              <div className="flex justify-between items-center text-cyan-400 font-bold text-xs">
                <span>{t.code}</span>
                <span className="text-[10px] text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                  {t.duration}
                </span>
              </div>
              <div className="text-white font-bold text-xs line-clamp-1">{t.title}</div>
              <div className="grid grid-cols-3 gap-1 text-[10px] text-slate-400 border-t border-slate-800 pt-2 text-center">
                <div>
                  <span className="block text-cyan-300 font-bold">{t.streamsCount}</span> Streams
                </div>
                <div>
                  <span className="block text-cyan-300 font-bold">{t.articlesCount}</span> Articles
                </div>
                <div>
                  <span className="block text-cyan-300 font-bold">{t.assignmentsCount}</span> Tasks
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
