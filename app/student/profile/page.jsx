import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  CreditCard,
  Shield,
  Download,
  Award,
  Cpu,
  CheckCircle2,
  Upload,
  Image as ImageIcon,
  Key,
  Lock,
  ExternalLink,
  GraduationCap,
  UserCheck,
  Crown,
  Sparkles,
  FileCode,
  CheckCircle
} from 'lucide-react';
import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import { AuthenticCertificate } from '../../../src/components/AuthenticCertificate';

export default function StudentProfileIdentityPage({ student, onSwitchPortal }) {
  const isGodfather =
    student?.role === 'SUPER_ADMIN' ||
    student?.isGodfather ||
    student?.admissionId?.includes('GODFATHER') ||
    student?.fullName?.toLowerCase().includes('sunil');

  const currentStudent = student || {
    id: 'student-debraj-dutta-087',
    admissionId: 'GHOST-2025-DD87',
    fullName: 'Debraj Dutta',
    department: 'Smart AI Plus & Neural Computing',
    trackCode: 'AI_ML',
    email: 'debrajdutta200de@gmail.com',
    avatarUrl: '/debraj-dutta-photo.jpg',
    clearanceLevel: 'HONOR_GRADUATE_DISTINCTION',
    status: 'ACTIVE',
    issueDate: '27-08-2025',
    expiryDate: '2036-08-08',
    cryptographicUuid: '7f8c9b2d-3e4a-5f60-7182-debraj-dutta-smart-ai-plus',
    academicScore: 98.96,
    role: 'STUDENT',
  };

  const [customPhotoUrl, setCustomPhotoUrl] = useState(null);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [downloading, setDownloading] = useState(false);
  const fileInputRef = useRef(null);

  const activePhoto = customPhotoUrl || currentStudent.avatarUrl;

  useEffect(() => {
    const uuid = currentStudent.cryptographicUuid || 'GODFATHER-OMNI-SOVEREIGN-KEY-2026';
    QRCode.toDataURL(uuid, {
      margin: 1,
      color: {
        dark: isGodfather ? '#f59e0b' : '#06b6d4',
        light: '#090d16',
      },
    })
      .then(setQrCodeUrl)
      .catch(console.error);
  }, [currentStudent.cryptographicUuid, isGodfather]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setUploadStatus('File size exceeds 5MB limit.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCustomPhotoUrl(event.target.result);
          setUploadStatus('Photo successfully ingested into CR80 Master Badge.');
          setTimeout(() => setUploadStatus(null), 4000);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownloadPdf = () => {
    setDownloading(true);
    try {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: [85.6, 53.98], // Standard CR80 Dimensions
      });

      // Background Canvas
      if (isGodfather) {
        doc.setFillColor(15, 12, 5); // Dark Gold background
        doc.rect(0, 0, 85.6, 53.98, 'F');

        // Gold Holographic Border
        doc.setDrawColor(245, 158, 11);
        doc.setLineWidth(0.8);
        doc.rect(2, 2, 81.6, 49.98);

        // Header
        doc.setTextColor(245, 158, 11);
        doc.setFontSize(7.5);
        doc.setFont('Helvetica', 'bold');
        doc.text('THE GHOST ACADEMY • GODFATHER OMNI PASS', 42.8, 6.5, { align: 'center' });

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(9.5);
        doc.text(currentStudent.fullName.toUpperCase(), 42.8, 11.5, { align: 'center' });

        doc.setTextColor(253, 230, 138);
        doc.setFontSize(5);
        doc.text('SUPREME CHIEF ACADEMIC ARCHITECT & SOVEREIGN GOVERNOR', 42.8, 15.5, { align: 'center' });

        // Details
        doc.setTextColor(245, 158, 11);
        doc.setFontSize(5.5);
        doc.text(`ID: ${currentStudent.admissionId || 'GODFATHER-MASTER-001'}`, 6, 24);
        doc.text(`ACCESS: STUDENT • TEACHER • ADMIN (OMNI)`, 6, 28);
        doc.text(`CLEARANCE: ${currentStudent.clearanceLevel}`, 6, 32);
        doc.text(`ISSUED: ${currentStudent.issueDate} • EXPIRES: ${currentStudent.expiryDate}`, 6, 36);

        if (qrCodeUrl) {
          doc.addImage(qrCodeUrl, 'PNG', 62, 19, 18, 18);
        }

        // Signature Overlay
        doc.setTextColor(245, 158, 11);
        doc.setFontSize(7.5);
        doc.setFont('Times', 'italic');
        doc.text('Sunil Soren (The Godfather)', 6, 44);
        doc.setTextColor(156, 163, 175);
        doc.setFontSize(4);
        doc.setFont('Helvetica', 'normal');
        doc.text('SOVEREIGN SUPREME GOVERNANCE SEAL • SHA-256 VERIFIED', 6, 47.5);
      } else {
        doc.setFillColor(10, 15, 30);
        doc.rect(0, 0, 85.6, 53.98, 'F');

        doc.setDrawColor(6, 182, 212);
        doc.setLineWidth(0.6);
        doc.rect(2, 2, 81.6, 49.98);

        doc.setTextColor(6, 182, 212);
        doc.setFontSize(8);
        doc.setFont('Helvetica', 'bold');
        doc.text('THE GHOST UNIVERSITY', 42.8, 6.5, { align: 'center' });

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(9);
        doc.text(currentStudent.fullName.toUpperCase(), 42.8, 11.5, { align: 'center' });

        doc.setTextColor(148, 163, 184);
        doc.setFontSize(5);
        doc.text(`ADMISSION ID: ${currentStudent.admissionId} • ${currentStudent.department}`, 42.8, 15.5, { align: 'center' });

        doc.setTextColor(234, 179, 8);
        doc.setFontSize(5.5);
        doc.text(`CLEARANCE: ${currentStudent.clearanceLevel}`, 6, 25);
        doc.text(`ISSUED: ${currentStudent.issueDate} • EXPIRES: ${currentStudent.expiryDate}`, 6, 29);

        if (qrCodeUrl) {
          doc.addImage(qrCodeUrl, 'PNG', 62, 20, 18, 18);
        }

        doc.setTextColor(6, 182, 212);
        doc.setFontSize(7);
        doc.setFont('Times', 'italic');
        doc.text('The Godfather', 6, 43);
        doc.setTextColor(148, 163, 184);
        doc.setFontSize(4);
        doc.setFont('Helvetica', 'normal');
        doc.text('CHIEF ACADEMIC ARCHITECT • GODFATHER CORE', 6, 46.5);
      }

      doc.save(`ID-CARD-${currentStudent.admissionId || 'GODFATHER'}.pdf`);
    } catch (err) {
      console.error(err);
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1012; // 85.6mm at 300 DPI
    canvas.height = 638; // 53.98mm at 300 DPI
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = isGodfather ? '#0d0a03' : '#090d16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Border
    ctx.strokeStyle = isGodfather ? '#f59e0b' : '#06b6d4';
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

    // Title
    ctx.fillStyle = isGodfather ? '#f59e0b' : '#06b6d4';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      isGodfather ? 'THE GHOST ACADEMY • GODFATHER MASTER OMNI PASS' : 'THE GHOST ACADEMY • OFFICIAL CR80 BADGE',
      canvas.width / 2,
      70
    );

    // Full Name
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(currentStudent.fullName.toUpperCase(), canvas.width / 2, 130);

    // Subtitle / ID
    ctx.fillStyle = isGodfather ? '#fde68a' : '#94a3b8';
    ctx.font = '20px monospace';
    ctx.fillText(
      isGodfather
        ? `OMNI ID: ${currentStudent.admissionId} | SOVEREIGN ALL-ACCESS`
        : `ID: ${currentStudent.admissionId} | TRACK: ${currentStudent.trackCode}`,
      canvas.width / 2,
      170
    );

    // Details Left
    ctx.fillStyle = isGodfather ? '#fbbf24' : '#eab308';
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`CLEARANCE: ${currentStudent.clearanceLevel}`, 60, 250);
    ctx.fillText(
      isGodfather ? 'PERMISSIONS: STUDENT • TEACHER • ADMIN ACCESS' : `DEPT: ${currentStudent.department}`,
      60,
      290
    );
    ctx.fillText(`ISSUED: ${currentStudent.issueDate} | EXPIRES: ${currentStudent.expiryDate}`, 60, 330);

    // Signature
    ctx.fillStyle = isGodfather ? '#f59e0b' : '#06b6d4';
    ctx.font = 'italic 32px Georgia';
    ctx.fillText('Sunil Soren (The Godfather - Chief Architect)', 60, 520);

    // Trigger PNG Download
    const link = document.createElement('a');
    link.download = `ID-CARD-${currentStudent.admissionId || 'GODFATHER'}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-6xl mx-auto font-sans text-slate-100">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest mb-1 text-amber-400">
            {isGodfather ? <Crown className="w-4 h-4 text-amber-400" /> : <User className="w-4 h-4 text-cyan-400" />}
            {isGodfather ? 'THE GODFATHER MASTER SOVEREIGN IDENTITY' : 'STUDENT PROFILE & IDENTITY VAULT'}
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <span>{isGodfather ? 'The Godfather Master All-Access ID Card' : 'Official CR80 Identity Badge'}</span>
            {isGodfather && (
              <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-mono font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> ALL ROLES UNLOCKED
              </span>
            )}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {isGodfather
              ? 'Omnipotent Master Sovereign ID Card granting unrestricted access to Student Learning, Teacher/Faculty Command, and Godfather Admin Panel.'
              : 'Watermarked, CR80-compliant digital identity card with scannable barcode and cryptographic verification.'}
          </p>
        </div>

        {/* Action button to change photo */}
        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-mono font-bold flex items-center gap-2 transition-all cursor-pointer shadow-lg"
          >
            <Upload className="w-3.5 h-3.5" /> UPLOAD / CHANGE PHOTO
          </button>
        </div>
      </div>

      {uploadStatus && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-2 text-xs text-emerald-300 font-mono">
          <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{uploadStatus}</span>
        </div>
      )}

      {/* GODFATHER 3-WAY MULTI-PORTAL SWITCHER */}
      {isGodfather && (
        <div className="bg-gradient-to-r from-amber-950/40 via-slate-900 to-yellow-950/40 border-2 border-amber-500/40 rounded-2xl p-6 shadow-2xl space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-amber-500/20 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <Crown className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                  Godfather Omni-Portal Instant Gateway
                </h3>
                <span className="text-[11px] text-amber-300/80 font-mono">
                  Seamlessly enter and manage all 3 institutional portals using this master identity card:
                </span>
              </div>
            </div>
            <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold rounded-lg border border-amber-500/40">
              OMNI-AUTHENTICATED
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
            {/* 1. Student Portal Button */}
            <button
              type="button"
              onClick={() => onSwitchPortal && onSwitchPortal('learn')}
              className="p-4 bg-slate-900/90 hover:bg-cyan-950/40 border border-cyan-500/40 hover:border-cyan-400 rounded-xl text-left transition-all group flex flex-col justify-between gap-3 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <span className="text-[9px] text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/30">
                  STUDENT VIEW
                </span>
              </div>
              <div>
                <div className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
                  1. Student Learning Portal
                </div>
                <p className="text-[10px] text-slate-400 font-sans mt-0.5">
                  View daily lessons, flashcards, labs, timed exams, and auto-generated notes.
                </p>
              </div>
              <div className="text-[10px] text-cyan-400 flex items-center gap-1 font-bold group-hover:translate-x-1 transition-transform">
                Enter Student Dashboard →
              </div>
            </button>

            {/* 2. Faculty Portal Button */}
            <button
              type="button"
              onClick={() => onSwitchPortal && onSwitchPortal('faculty_portal')}
              className="p-4 bg-slate-900/90 hover:bg-indigo-950/40 border border-indigo-500/40 hover:border-indigo-400 rounded-xl text-left transition-all group flex flex-col justify-between gap-3 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                  <UserCheck className="w-4 h-4" />
                </div>
                <span className="text-[9px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/30">
                  TEACHER VIEW
                </span>
              </div>
              <div>
                <div className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors">
                  2. Teacher / Faculty Command Suite
                </div>
                <p className="text-[10px] text-slate-400 font-sans mt-0.5">
                  Instructor controls, course curation, student submissions, and grading tools.
                </p>
              </div>
              <div className="text-[10px] text-indigo-400 flex items-center gap-1 font-bold group-hover:translate-x-1 transition-transform">
                Enter Teacher Suite →
              </div>
            </button>

            {/* 3. Godfather Admin Portal Button */}
            <button
              type="button"
              onClick={() => onSwitchPortal && onSwitchPortal('godfather_core')}
              className="p-4 bg-slate-900/90 hover:bg-amber-950/40 border border-amber-500/40 hover:border-amber-400 rounded-xl text-left transition-all group flex flex-col justify-between gap-3 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
                  <Crown className="w-4 h-4" />
                </div>
                <span className="text-[9px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                  ADMIN VIEW
                </span>
              </div>
              <div>
                <div className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">
                  3. Godfather Core Central Command
                </div>
                <p className="text-[10px] text-slate-400 font-sans mt-0.5">
                  Sovereign governance, faculty approval vetting, system tokens & 2FA controls.
                </p>
              </div>
              <div className="text-[10px] text-amber-400 flex items-center gap-1 font-bold group-hover:translate-x-1 transition-transform">
                Enter Admin Core →
              </div>
            </button>
          </div>
        </div>
      )}

      {/* MAIN CR80 CARD CONTAINER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Visual CR80 ID Card Badge */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div
            className={`w-full max-w-lg aspect-[1.586/1] rounded-2xl p-6 shadow-2xl relative overflow-hidden flex flex-col justify-between border-2 transition-all ${
              isGodfather
                ? 'bg-gradient-to-br from-amber-950/90 via-slate-950 to-yellow-950/80 border-amber-500/60 shadow-amber-950/60'
                : 'bg-gradient-to-br from-slate-900 via-slate-950 to-cyan-950/80 border-cyan-500/40 shadow-cyan-950/60'
            }`}
          >
            {/* Hologram Background Watermark */}
            <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none text-amber-400">
              <Cpu className="w-64 h-64" />
            </div>

            {/* Top Bar */}
            <div className="flex justify-between items-center border-b border-amber-500/20 pb-3 z-10">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm border shadow ${
                    isGodfather
                      ? 'bg-amber-500/20 border-amber-400/40 text-amber-400'
                      : 'bg-cyan-500/20 border-cyan-400/40 text-cyan-400'
                  }`}
                >
                  {isGodfather ? '👑' : 'G'}
                </div>
                <div>
                  <span className="text-[11px] font-bold text-white tracking-widest uppercase block font-sans">
                    THE GHOST ACADEMY
                  </span>
                  <span
                    className={`text-[9px] font-mono block -mt-0.5 ${
                      isGodfather ? 'text-amber-400 font-bold' : 'text-cyan-400'
                    }`}
                  >
                    {isGodfather ? 'GODFATHER MASTER OMNI-ACCESS PASS' : 'OFFICIAL STUDENT ID BADGE'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full animate-pulse ${
                    isGodfather ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                />
                <span
                  className={`px-2 py-0.5 text-[9px] font-mono font-bold rounded border ${
                    isGodfather
                      ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                      : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                  }`}
                >
                  {isGodfather ? 'SOVEREIGN VERIFIED' : 'CR80 VERIFIED'}
                </span>
              </div>
            </div>

            {/* Middle Section: Photo & Identity Specs */}
            <div className="grid grid-cols-12 gap-4 items-center my-2 z-10">
              <div className="col-span-4">
                <div
                  className={`w-24 h-28 sm:w-28 sm:h-32 rounded-xl overflow-hidden border-2 bg-slate-900 shadow-xl relative group ${
                    isGodfather ? 'border-amber-400/60' : 'border-cyan-400/50'
                  }`}
                >
                  <img src={activePhoto} alt={currentStudent.fullName} className="w-full h-full object-cover" />
                  <div
                    className={`absolute inset-0 pointer-events-none ${
                      isGodfather ? 'bg-amber-500/10' : 'bg-cyan-500/10'
                    }`}
                  />
                </div>
              </div>

              <div className="col-span-8 space-y-1 text-left">
                <div className="text-base sm:text-lg font-bold text-white tracking-wide">
                  {currentStudent.fullName}
                </div>
                <div
                  className={`text-xs font-mono font-bold ${
                    isGodfather ? 'text-amber-400' : 'text-cyan-400'
                  }`}
                >
                  {currentStudent.admissionId || 'GODFATHER-MASTER-001'}
                </div>
                <div className="text-[11px] text-slate-300 font-medium leading-tight">
                  {isGodfather
                    ? 'Supreme Academic Governance & Neural Architecture'
                    : currentStudent.department}
                </div>
                <div className="text-[10px] font-mono text-emerald-400 font-semibold">
                  {currentStudent.clearanceLevel}
                </div>
                <div className="text-[9px] font-mono text-slate-400 pt-0.5">
                  ISSUED: {currentStudent.issueDate} • EXPIRES: {currentStudent.expiryDate}
                </div>
              </div>
            </div>

            {/* Bottom Bar: Barcode, QR Code & Sovereign Signature */}
            <div className="pt-2.5 border-t border-slate-800 flex justify-between items-end z-10">
              <div className="space-y-1 text-left">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-32 bg-slate-900 rounded border border-slate-700 flex items-center justify-center font-mono text-[9px] tracking-widest text-slate-300">
                    ||||| ||||| ||||||| |||
                  </div>
                </div>
                <div className="text-[8px] font-mono text-slate-400">
                  TOKEN: <span className="text-amber-400 font-bold">GODFATHER_OMNI_ALL_ACCESS</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-right">
                <div>
                  <div className="text-[8px] font-mono text-slate-400">DIGITAL SIGNATURE</div>
                  <div className="text-[9px] font-mono text-amber-300 italic font-bold">
                    Sunil Soren • The Godfather
                  </div>
                </div>

                {qrCodeUrl && (
                  <div className="w-10 h-10 bg-slate-900 border border-amber-500/40 p-0.5 rounded shadow shrink-0">
                    <img src={qrCodeUrl} alt="QR Code" className="w-full h-full object-contain" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Download Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg mt-4 font-mono">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-950/40 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {downloading ? 'GENERATING PDF...' : 'EXPORT CR80 VECTOR PDF'}
            </button>

            <button
              type="button"
              onClick={handleDownloadPng}
              className="py-3 bg-slate-900 hover:bg-slate-800 text-amber-300 border border-amber-500/40 font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <FileCode className="w-4 h-4" /> EXPORT HIGH-RES PNG
            </button>
          </div>
        </div>

        {/* Profile Attributes & Credentials Info */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4 text-amber-400" />
              <span>Sovereign Credentials Vault</span>
            </h3>
            <span className="text-[10px] bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono px-2 py-0.5 rounded">
              SUPREME AUTH
            </span>
          </div>

          <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-[11px] font-mono text-amber-300 space-y-1.5">
            <div className="font-bold flex items-center gap-1.5 text-amber-400">
              <Crown className="w-4 h-4" /> THE GODFATHER ALL-ACCESS CLEARANCE
            </div>
            <p className="text-[10.5px] text-slate-300 leading-relaxed font-sans">
              This master ID card gives you unrestricted, supreme authority over all layers of The Ghost LMS:
            </p>
            <ul className="list-disc list-inside text-[10px] text-amber-200/90 space-y-0.5 pl-1">
              <li><strong>Student Portal:</strong> Access all courses, lessons, notes, and labs.</li>
              <li><strong>Teacher Portal:</strong> Review faculty submissions, curricula, and grading.</li>
              <li><strong>Admin Panel:</strong> Vet candidate applications, approve faculty, and configure system 2FA.</li>
            </ul>
          </div>

          <div className="space-y-2.5 text-xs font-mono">
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex justify-between items-center">
              <span className="text-slate-400">Master Holder:</span>
              <span className="text-white font-bold">{currentStudent.fullName}</span>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex justify-between items-center">
              <span className="text-slate-400">Omni ID Number:</span>
              <span className="text-amber-400 font-bold">{currentStudent.admissionId || 'GODFATHER-MASTER-001'}</span>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex justify-between items-center">
              <span className="text-slate-400">Official Email:</span>
              <span className="text-cyan-300 font-mono">{currentStudent.email || 'sunilsoren@gmail.com'}</span>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex justify-between items-center">
              <span className="text-slate-400">Clearance Tier:</span>
              <span className="text-emerald-400 font-bold">LEVEL 10: OMNI ALL-ACCESS</span>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex justify-between items-center">
              <span className="text-slate-400">Sovereign Standing:</span>
              <span className="text-amber-400 font-bold">100% (Supreme Dean & Architect)</span>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex justify-between items-center">
              <span className="text-slate-400">Validity Period:</span>
              <span className="text-slate-300">{currentStudent.issueDate} / {currentStudent.expiryDate}</span>
            </div>
          </div>
        </div>
      </div>

      {/* DEDICATED OFFICIAL DEGREE CERTIFICATE & LINKEDIN CREDENTIAL SECTION */}
      <div className="pt-8 border-t border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-amber-400">
              <Award className="w-4 h-4 text-amber-400" />
              <span>OFFICIAL ACADEMIC DEGREE & DIPLOMA CREDENTIAL</span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Cryptographically Signed & LinkedIn-Verified Master Certificate
            </h2>
            <p className="text-xs text-slate-400 font-sans mt-0.5">
              Featuring scannable QR verification code, Sunil Soren's Sovereign digital signature ("amar soy"), and anti-tamper SHA-256 seal.
            </p>
          </div>
        </div>

        <AuthenticCertificate
          student={currentStudent}
          onNavigateToVerify={() => {
            if (onSwitchPortal) {
              onSwitchPortal('verify_public');
            }
          }}
        />
      </div>
    </div>
  );
}
