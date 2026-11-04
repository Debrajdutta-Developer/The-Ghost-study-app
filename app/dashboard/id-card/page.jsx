/**
 * THE GHOST ACADEMIC REGISTRY - DYNAMIC STUDENT ID CARD ENGINE
 * app/dashboard/id-card/page.js
 */

'use client';

import React, { useState } from 'react';
import { Download, ShieldCheck, Cpu, QrCode, Sparkles, UserCheck } from 'lucide-react';
import { jsPDF } from 'jspdf';

export default function StudentIdCardPage() {
  const [student] = useState({
    fullName: 'Operative Alex Mercer',
    admissionId: 'GHOST-2026-8801',
    department: 'Department of Neural Systems & AI',
    trackCode: 'AI_ML',
    clearanceLevel: 'LEVEL_5_GODFATHER_CLEARANCE',
    issueDate: '2026-08-08',
    expiryDate: '2028-08-08',
    cryptographicUuid: 'e3b0c442-98fc-1c14-9afb-f4c8996fb924',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
  });

  const handleDownloadPdf = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [85.6, 53.98], // Standard CR80 ID Card dimensions (mm)
    });

    // Dark Background
    doc.setFillColor(10, 15, 30);
    doc.rect(0, 0, 85.6, 53.98, 'F');

    // Cybernetic Border
    doc.setDrawColor(6, 182, 212);
    doc.setLineWidth(0.5);
    doc.rect(2, 2, 81.6, 49.98);

    // Title Header
    doc.setTextColor(6, 182, 212);
    doc.setFontSize(7);
    doc.setFont('Helvetica', 'bold');
    doc.text('THE GHOST UNIVERSITY', 42.8, 6, { align: 'center' });

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.text(student.fullName.toUpperCase(), 42.8, 11, { align: 'center' });

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(5);
    doc.text(`ID: ${student.admissionId} • ${student.department}`, 42.8, 15, { align: 'center' });

    // Details Grid
    doc.setTextColor(234, 179, 8);
    doc.setFontSize(5);
    doc.text(`CLEARANCE: ${student.clearanceLevel}`, 6, 25);
    doc.text(`ISSUED: ${student.issueDate} • EXPIRES: ${student.expiryDate}`, 6, 29);
    doc.text(`UUID: ${student.cryptographicUuid}`, 6, 33);

    // Signature
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(6);
    doc.text('The Godfather Signature', 6, 44);
    doc.setFontSize(4);
    doc.text('CHIEF ACADEMIC ARCHITECT', 6, 47);

    doc.save(`GHOST-ID-${student.admissionId}.pdf`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 font-sans flex flex-col items-center justify-center">
      <div className="max-w-md w-full space-y-6 text-center">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-full text-xs font-mono mb-2">
            <Cpu className="w-4 h-4" /> OFFICIAL INSTITUTIONAL CREDENTIAL
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Student Digital ID Card</h1>
          <p className="text-xs text-slate-400">Cryptographically signed digital identity badge for The Ghost Academy.</p>
        </div>

        {/* CR80 Standard Digital ID Badge */}
        <div className="relative w-full aspect-[1.586/1] bg-gradient-to-br from-slate-900 via-slate-950 to-cyan-950/80 border-2 border-cyan-500/40 rounded-2xl p-6 shadow-2xl shadow-cyan-950/60 overflow-hidden flex flex-col justify-between text-left">
          {/* Subtle Watermark */}
          <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none text-cyan-400">
            <Cpu className="w-56 h-56" />
          </div>

          {/* Top Banner */}
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-cyan-500/20 rounded-lg flex items-center justify-center text-cyan-400 font-bold text-xs border border-cyan-400/30">
                G
              </div>
              <div>
                <h3 className="text-xs font-bold text-white tracking-widest uppercase">THE GHOST</h3>
                <span className="text-[9px] font-mono text-cyan-400 block -mt-0.5">ACADEMIC REGISTRY</span>
              </div>
            </div>
            <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded text-[9px] font-mono">
              ACTIVE OPERATIVE
            </span>
          </div>

          {/* Body Info */}
          <div className="grid grid-cols-3 gap-4 items-center my-2">
            <div className="col-span-1">
              <div className="w-20 h-24 rounded-xl overflow-hidden border-2 border-cyan-500/40 bg-slate-800 shadow-md">
                <img src={student.avatarUrl} alt="Student Avatar" className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="col-span-2 space-y-1">
              <h2 className="text-sm font-bold text-white tracking-wide">{student.fullName}</h2>
              <div className="text-[10px] font-mono text-amber-400 font-semibold">{student.admissionId}</div>
              <div className="text-[9.5px] text-slate-300 truncate">{student.department}</div>
              <div className="text-[9px] font-mono text-cyan-300">{student.clearanceLevel}</div>
            </div>
          </div>

          {/* Footer Bar */}
          <div className="pt-2 border-t border-slate-800 flex justify-between items-end">
            <div className="flex items-center gap-3">
              <img src="/stamp-ghost-company.svg" alt="Official Stamp" className="w-10 h-10 object-contain rounded-full brightness-125" />
              <div>
                <div className="text-[8px] font-mono text-slate-400 uppercase">Godfather Digital Signature</div>
                <img src="/signature-godfather.svg" alt="Sunil Soren Signature" className="h-6 max-w-[120px] object-contain filter invert brightness-200" />
                <div className="text-[7.5px] font-mono text-cyan-400 font-bold">SUNIL SOREN • GODFATHER</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[8px] font-mono text-slate-400">ISSUED: {student.issueDate}</div>
              <div className="text-[8px] font-mono text-slate-400">EXPIRES: {student.expiryDate}</div>
            </div>
          </div>
        </div>

        <button
          onClick={handleDownloadPdf}
          className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 font-mono transition-all"
        >
          <Download className="w-4 h-4" /> DOWNLOAD OFFICIAL HIGH-RES PDF ID
        </button>
      </div>
    </div>
  );
}
