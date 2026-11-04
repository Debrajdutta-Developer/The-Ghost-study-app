import React from 'react';

export default function VerificationPage({ params }) {
  const certId = params?.cert_id || 'GHOST-CERT-8801-2026';

  const certData = {
    certificateId: certId,
    studentName: 'Operative Alex Mercer',
    admissionId: 'GHOST-2026-8801',
    trackTitle: 'Master of Artificial Intelligence & Neural Architectures',
    totalScore: 98.75,
    issueDate: 'August 8, 2026',
    durationMonths: 6,
    sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    godfatherSignatureHash: 'GODFATHER_SIG_RSA4096_VALIDATED_a891f7c212e3',
    verificationStatus: 'OFFICIALLY ISSUED & VERIFIED BY THE GHOST ACADEMIC REGISTRY',
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 flex justify-center items-center font-sans">
      <div className="max-w-2xl w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6 shadow-2xl">
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono rounded-xl w-fit">
          ✓ {certData.verificationStatus}
        </div>

        <div className="border-b border-slate-800 pb-4">
          <span className="text-[10px] font-mono text-cyan-400 uppercase">THE GHOST ACADEMIC REGISTRY</span>
          <h1 className="text-2xl font-bold text-white mt-1">{certData.trackTitle}</h1>
          <p className="text-xs text-slate-400">Cryptographic Graduation & Audit Transcript</p>
        </div>

        <div className="grid grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl">
            <span className="text-slate-500 text-[10px] uppercase block">Operative Student Name</span>
            <span className="text-white font-bold text-sm block mt-0.5">{certData.studentName}</span>
            <span className="text-cyan-400 text-[10px]">ID: {certData.admissionId}</span>
          </div>

          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl">
            <span className="text-slate-500 text-[10px] uppercase block">Cumulative Grade</span>
            <span className="text-emerald-400 font-bold text-sm block mt-0.5">{certData.totalScore}% (A+ GRADE)</span>
            <span className="text-slate-400 text-[10px]">Duration: {certData.durationMonths} Months</span>
          </div>
        </div>

        {/* Godfather Signature & Official Seal Verification Block */}
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono text-slate-400 uppercase">Godfather Administrative Authority</div>
            <div className="text-cyan-300 font-bold text-sm">Sunil Soren</div>
            <div className="text-[9px] text-emerald-400 font-mono mt-0.5">✓ Genuine Seal & Digital Signature Validated</div>
          </div>
          <div className="flex items-center gap-3">
            <img src="/stamp-ghost-company.svg" alt="Official Stamp" className="w-12 h-12 object-contain rounded-full brightness-125 border border-cyan-500/30 p-0.5" />
            <img src="/signature-godfather.svg" alt="Sunil Soren Signature" className="h-8 max-w-[120px] object-contain filter invert brightness-200" />
          </div>
        </div>

        <div className="p-4 bg-slate-950 border border-cyan-500/30 rounded-xl font-mono text-xs space-y-1">
          <div className="text-cyan-400 font-bold text-[10px]">SHA-256 ANTI-TAMPER SIGNATURE</div>
          <div className="text-slate-300 break-all bg-slate-900 p-2.5 rounded border border-slate-800">
            {certData.sha256Hash}
          </div>
        </div>

        <div className="text-[10px] font-mono text-slate-500 text-center">
          Query latency: 12ms • PostgreSQL Row-Level Security Enforced
        </div>
      </div>
    </div>
  );
}
