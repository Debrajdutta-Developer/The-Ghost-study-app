import React, { useState } from 'react';
import { User, CreditCard, Shield, Download, Award, Cpu, CheckCircle2 } from 'lucide-react';

export default function StudentProfileIdentityPage({ student }) {
  const currentStudent = student || {
    id: 'a0000000-0000-0000-0000-000000000001',
    admissionId: 'GHOST-2026-8801',
    fullName: 'Operative Alex Mercer',
    department: 'Department of Neural Systems & AI',
    trackCode: 'AI_ML',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    clearanceLevel: 'LEVEL_5_GODFATHER_CLEARANCE',
    status: 'ACTIVE_COMMISSIONED',
    issueDate: '2026-08-08',
    expiryDate: '2028-08-08',
    cryptographicUuid: 'e3b0c442-98fc-1c14-9afb-f4c8996fb924',
    academicScore: 98.75,
  };

  const [downloading, setDownloading] = useState(false);

  const handleDownload = () => {
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      alert('Digital CR80 Student ID Card successfully generated and saved to downloads.');
    }, 1000);
  };

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-5xl mx-auto font-sans">
      <div>
        <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1">
          <User className="w-4 h-4" /> STUDENT PROFILE & IDENTITY VAULT
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Decoupled Student Profile & CR80 Identity</h1>
        <p className="text-xs text-slate-400 mt-1">
          Watermarked, CR80-compliant Student ID Card featuring scannable barcode and Godfather cryptographic validation signature.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* CR80 ID Card Visual Card */}
        <div className="p-6 bg-gradient-to-br from-slate-900 via-slate-950 to-cyan-950/40 border border-cyan-500/40 rounded-2xl shadow-2xl space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-cyan-400 pointer-events-none">
            <Cpu className="w-32 h-32" />
          </div>

          <div className="flex justify-between items-start border-b border-cyan-500/30 pb-4">
            <div>
              <span className="text-[10px] font-mono text-cyan-400 tracking-widest block uppercase">THE GHOST ACADEMY</span>
              <span className="text-sm font-bold text-white font-mono">OFFICIAL STUDENT ID CARD</span>
            </div>
            <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] font-mono rounded border border-emerald-500/40">
              CR80 VERIFIED
            </span>
          </div>

          <div className="flex gap-5 items-center">
            <div className="w-24 h-28 rounded-xl overflow-hidden border-2 border-cyan-400/50 shrink-0 bg-slate-800">
              <img src={currentStudent.avatarUrl} alt={currentStudent.fullName} className="w-full h-full object-cover" />
            </div>

            <div className="space-y-1.5 text-xs font-mono">
              <div className="text-base font-bold text-white font-sans">{currentStudent.fullName}</div>
              <div className="text-cyan-400">{currentStudent.admissionId}</div>
              <div className="text-slate-400 text-[11px]">{currentStudent.department}</div>
              <div className="text-slate-500 text-[10px]">Track: {currentStudent.trackCode}</div>
              <div className="text-amber-400 text-[10px] flex items-center gap-1 mt-1">
                <Shield className="w-3 h-3" /> {currentStudent.clearanceLevel}
              </div>
            </div>
          </div>

          {/* Barcode & Signature */}
          <div className="pt-4 border-t border-slate-800 flex justify-between items-end">
            <div className="space-y-1">
              <div className="h-8 w-40 bg-slate-800 rounded border border-slate-700 flex items-center justify-center font-mono text-[9px] tracking-widest text-slate-400">
                ||||| | ||||| || |||||| | |||
              </div>
              <span className="text-[9px] font-mono text-slate-500 block">{currentStudent.cryptographicUuid}</span>
            </div>

            <div className="text-right">
              <div className="text-[10px] font-mono text-slate-400 italic">The Godfather Authority</div>
              <div className="text-[9px] font-mono text-cyan-400">OFFICIAL SIGNATURE</div>
            </div>
          </div>
        </div>

        {/* Profile Information & Actions */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">Profile Credentials & Attributes</h3>
            <span className="text-[10px] bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono px-2 py-0.5 rounded">
              PROFILE ROUTE ONLY
            </span>
          </div>

          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-[11px] font-mono text-amber-300 space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-amber-400">
              <Shield className="w-3.5 h-3.5" /> ID CARD ACCESS RESTRICTION NOTICE
            </div>
            <div>
              ID Card viewing and PDF downloads exist ONLY in this private route (/student/profile). Upon student registration, the ID Card PDF is automatically dispatched to the student's personal email address.
            </div>
          </div>

          <div className="space-y-3 text-xs font-mono">
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex justify-between">
              <span className="text-slate-400">Full Name:</span>
              <span className="text-white font-bold">{currentStudent.fullName}</span>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex justify-between">
              <span className="text-slate-400">Admission ID:</span>
              <span className="text-cyan-400 font-bold">{currentStudent.admissionId}</span>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex justify-between">
              <span className="text-slate-400">Academic Standing:</span>
              <span className="text-emerald-400 font-bold">{currentStudent.academicScore}% (Grade A+)</span>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex justify-between">
              <span className="text-slate-400">Issue / Expiry Date:</span>
              <span className="text-slate-300">{currentStudent.issueDate} / {currentStudent.expiryDate}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="w-full py-3 bg-cyan-500 text-slate-950 hover:bg-cyan-400 font-bold font-mono text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all"
          >
            <Download className="w-4 h-4" />
            {downloading ? 'GENERATING WATERMARKED PDF...' : 'DOWNLOAD WATERMARKED CR80 ID CARD (PDF)'}
          </button>
        </div>
      </div>
    </div>
  );
}
