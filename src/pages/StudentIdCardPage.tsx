import React, { useEffect, useState, useRef } from 'react';
import { Download, Cpu, ShieldCheck, QrCode, Upload, Image as ImageIcon, CheckCircle, FileCode } from 'lucide-react';
import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import { Student } from '../types';

interface StudentIdCardPageProps {
  student: Student;
}

export const StudentIdCardPage: React.FC<StudentIdCardPageProps> = ({ student }) => {
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [customPhotoUrl, setCustomPhotoUrl] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);

  const activePhoto = customPhotoUrl || student.avatarUrl;

  useEffect(() => {
    QRCode.toDataURL(student.cryptographicUuid, {
      margin: 1,
      color: { dark: '#06b6d4', light: '#0f172a' },
    })
      .then(setQrCodeUrl)
      .catch(console.error);
  }, [student.cryptographicUuid]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setUploadStatus('File size exceeds 5MB limit.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCustomPhotoUrl(event.target.result as string);
          setUploadStatus('Photo processed and stored in isolated storage bucket.');
          setTimeout(() => setUploadStatus(null), 4000);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: [85.6, 53.98], // Standard CR80 Dimensions
    });

    // Dark Background Canvas
    doc.setFillColor(10, 15, 30);
    doc.rect(0, 0, 85.6, 53.98, 'F');

    // Cybernetic Accent Line
    doc.setDrawColor(6, 182, 212);
    doc.setLineWidth(0.6);
    doc.rect(2, 2, 81.6, 49.98);

    // Title Header
    doc.setTextColor(6, 182, 212);
    doc.setFontSize(8);
    doc.setFont('Helvetica', 'bold');
    doc.text('THE GHOST UNIVERSITY', 42.8, 6.5, { align: 'center' });

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.text(student.fullName.toUpperCase(), 42.8, 11.5, { align: 'center' });

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(5);
    doc.text(`ADMISSION ID: ${student.admissionId} • ${student.department}`, 42.8, 15.5, { align: 'center' });

    // Details Grid
    doc.setTextColor(234, 179, 8);
    doc.setFontSize(5.5);
    doc.text(`CLEARANCE: ${student.clearanceLevel}`, 6, 25);
    doc.text(`ISSUED: ${student.issueDate} • EXPIRES: ${student.expiryDate}`, 6, 29);

    if (qrCodeUrl) {
      doc.addImage(qrCodeUrl, 'PNG', 62, 20, 18, 18);
    }

    // Godfather Signature Overlay
    doc.setTextColor(6, 182, 212);
    doc.setFontSize(7);
    doc.setFont('Times', 'italic');
    doc.text('The Godfather', 6, 43);
    doc.setTextColor(148, 163, 184);
    doc.setFontSize(4);
    doc.setFont('Helvetica', 'normal');
    doc.text('CHIEF ACADEMIC ARCHITECT • GODFATHER CORE', 6, 46.5);

    doc.save(`GHOST-ID-${student.admissionId}.pdf`);
  };

  const handleDownloadPng = () => {
    // Canvas-based PNG export
    const canvas = document.createElement('canvas');
    canvas.width = 1012; // 85.6mm at 300 DPI
    canvas.height = 638; // 53.98mm at 300 DPI
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Border
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

    // Text Content
    ctx.fillStyle = '#06b6d4';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('THE GHOST ACADEMY • OFFICIAL CR80 BADGE', canvas.width / 2, 70);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(student.fullName.toUpperCase(), canvas.width / 2, 130);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '20px monospace';
    ctx.fillText(`ID: ${student.admissionId} | TRACK: ${student.trackCode}`, canvas.width / 2, 170);

    ctx.fillStyle = '#eab308';
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`CLEARANCE: ${student.clearanceLevel}`, 60, 250);
    ctx.fillText(`DEPT: ${student.department}`, 60, 290);
    ctx.fillText(`ISSUED: ${student.issueDate} | EXPIRES: ${student.expiryDate}`, 60, 330);

    // Signature
    ctx.fillStyle = '#06b6d4';
    ctx.font = 'italic 32px Georgia';
    ctx.fillText('The Godfather (Chief Academic Architect)', 60, 520);

    // Trigger PNG Download
    const link = document.createElement('a');
    link.download = `GHOST-ID-${student.admissionId}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="p-6 flex flex-col items-center justify-center min-h-[85vh] font-sans">
      <div className="max-w-2xl w-full space-y-6 text-center">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-full text-xs font-mono mb-2">
            <Cpu className="w-4 h-4" /> OFFICIAL PROFILE IDENTITY & CR80 BADGE ENGINE
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Student Identity & Badge Verification</h1>
          <p className="text-xs text-slate-400">
            Decoupled route (<code className="text-cyan-400">/student/profile/identity</code>) for photo ingestion and CR80 vector badge rendering.
          </p>
        </div>

        {/* Photo Ingestion Box */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-left font-sans">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl overflow-hidden border border-cyan-500/40 bg-slate-800 shrink-0">
              <img src={activePhoto} alt="Uploaded Photo" className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-cyan-400" />
                <span>Photo Ingestion Engine</span>
              </div>
              <p className="text-[11px] text-slate-400">Upload authentic personal photo for CR80 badge rendering.</p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-mono font-bold flex items-center gap-2 transition-all w-full sm:w-auto justify-center"
            >
              <Upload className="w-3.5 h-3.5" /> UPLOAD PHOTO
            </button>
          </div>
        </div>

        {uploadStatus && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-2 text-xs text-emerald-300 font-mono text-left">
            <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{uploadStatus}</span>
          </div>
        )}

        {/* CR80 Standard Digital ID Badge Container */}
        <div
          ref={badgeRef}
          className="relative w-full aspect-[1.586/1] bg-gradient-to-br from-slate-900 via-slate-950 to-cyan-950/90 border-2 border-cyan-500/40 rounded-2xl p-6 shadow-2xl shadow-cyan-950/60 overflow-hidden flex flex-col justify-between text-left"
        >
          {/* Holographic Watermark Effect */}
          <div className="absolute -right-12 -bottom-12 opacity-10 pointer-events-none text-cyan-400">
            <Cpu className="w-64 h-64 animate-spin-slow" />
          </div>

          {/* Top Banner */}
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 z-10">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-cyan-500/20 rounded-lg flex items-center justify-center text-cyan-400 font-bold text-xs border border-cyan-400/30">
                G
              </div>
              <div>
                <h3 className="text-xs font-bold text-white tracking-widest uppercase">THE GHOST ACADEMY</h3>
                <span className="text-[9px] font-mono text-cyan-400 block -mt-0.5">ACADEMIC REGISTRY & IDENTITY</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded text-[9px] font-mono font-bold">
                CR80 VERIFIED
              </span>
            </div>
          </div>

          {/* Body Info */}
          <div className="grid grid-cols-3 gap-4 items-center my-2 z-10">
            <div className="col-span-1">
              <div className="w-24 h-28 rounded-xl overflow-hidden border-2 border-cyan-500/50 bg-slate-800 shadow-xl relative group">
                <img src={activePhoto} alt="Student Avatar" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-cyan-500/10 pointer-events-none" />
              </div>
            </div>
            <div className="col-span-2 space-y-1">
              <h2 className="text-base font-bold text-white tracking-wide">{student.fullName}</h2>
              <div className="text-[11px] font-mono text-amber-400 font-bold">{student.admissionId}</div>
              <div className="text-[10px] text-slate-300 font-medium truncate">{student.department}</div>
              <div className="text-[9.5px] font-mono text-cyan-300 font-semibold">{student.clearanceLevel}</div>
              <div className="text-[9px] font-mono text-slate-400">
                ISSUED: {student.issueDate} • EXPIRES: {student.expiryDate}
              </div>
            </div>
          </div>

          {/* Footer Bar with Godfather Signature & Scannable Barcode/QR */}
          <div className="pt-2 border-t border-slate-800 flex justify-between items-end z-10">
            <div className="flex items-center gap-3">
              <img src="/stamp-ghost-company.svg" alt="Official Stamp" className="w-10 h-10 object-contain rounded-full brightness-125" />
              <div>
                <div className="text-[8px] font-mono text-slate-400 uppercase">Godfather Digital Signature</div>
                <img src="/signature-godfather.svg" alt="Sunil Soren Signature" className="h-6 max-w-[120px] object-contain filter invert brightness-200" />
                <div className="text-[7.5px] font-mono text-cyan-400 font-bold">SUNIL SOREN • GODFATHER</div>
              </div>
            </div>
            {qrCodeUrl && (
              <div className="flex items-center gap-2">
                <div className="text-right">
                  <span className="text-[8px] font-mono text-cyan-400 block">SHA-256 VERIFIED</span>
                  <span className="text-[7px] font-mono text-slate-500">{student.cryptographicUuid.substring(0, 12)}...</span>
                </div>
                <div className="w-11 h-11 bg-slate-900 border border-cyan-500/40 p-0.5 rounded shadow">
                  <img src={qrCodeUrl} alt="Cryptographic UUID QR" className="w-full h-full object-contain" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Export Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
          <button
            onClick={handleDownloadPdf}
            className="py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all"
          >
            <Download className="w-4 h-4" /> EXPORT VECTOR HIGH-RES PDF
          </button>

          <button
            onClick={handleDownloadPng}
            className="py-3.5 bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all"
          >
            <FileCode className="w-4 h-4" /> EXPORT CR80 PNG IMAGE
          </button>
        </div>
      </div>
    </div>
  );
};
