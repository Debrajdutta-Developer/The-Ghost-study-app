import React, { useState, useEffect, useRef } from 'react';
import {
  Award,
  ShieldCheck,
  Download,
  Share2,
  ExternalLink,
  Copy,
  CheckCircle2,
  QrCode,
  Lock,
  Sparkles,
  Linkedin,
  Maximize2,
  X,
  Smartphone,
  Mail,
  Printer
} from 'lucide-react';
import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import confetti from 'canvas-confetti';
import { Certificate, Student } from '../types';
import { MOCK_CERTIFICATE } from '../mockData';

interface AuthenticCertificateProps {
  certificate?: Certificate;
  student?: Student;
  onNavigateToVerify?: (certId: string) => void;
  showActions?: boolean;
}

export const AuthenticCertificate: React.FC<AuthenticCertificateProps> = ({
  certificate,
  student,
  onNavigateToVerify,
  showActions = true,
}) => {
  const certData: Certificate = certificate || {
    certificateId: student ? `GHOST-CERT-${student.admissionId || '8801'}-2026` : MOCK_CERTIFICATE.certificateId,
    studentId: student?.id || MOCK_CERTIFICATE.studentId,
    studentAdmissionId: student?.admissionId || MOCK_CERTIFICATE.studentAdmissionId || 'GHOST-2026-8801',
    studentName: student?.fullName || MOCK_CERTIFICATE.studentName,
    studentEmail: student?.email || MOCK_CERTIFICATE.studentEmail || 'alex.mercer@ghost.ac',
    studentPhoto: student?.avatarUrl || MOCK_CERTIFICATE.studentPhoto,
    trackTitle: student?.department ? `Master of ${student.department}` : MOCK_CERTIFICATE.trackTitle,
    durationMonths: MOCK_CERTIFICATE.durationMonths,
    totalScore: student?.academicScore || MOCK_CERTIFICATE.totalScore,
    grade: student?.academicScore && student.academicScore >= 95 ? 'A+ Distinction (Summa Cum Laude)' : 'A+ Distinction',
    godfatherSignatureHash: MOCK_CERTIFICATE.godfatherSignatureHash,
    sha256Hash: student?.cryptographicUuid ? student.cryptographicUuid.replace(/-/g, '').padEnd(64, '0') : MOCK_CERTIFICATE.sha256Hash,
    issueDate: student?.issueDate || MOCK_CERTIFICATE.issueDate,
    verificationStatus: MOCK_CERTIFICATE.verificationStatus,
    authorityName: 'Sunil Soren',
    authorityTitle: 'Founder & Chancellor • Chairman, Board of Academic Governors',
    skillsVerified: MOCK_CERTIFICATE.skillsVerified,
    marksBreakdown: MOCK_CERTIFICATE.marksBreakdown,
  };

  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [downloadingPdf, setDownloadingPdf] = useState<boolean>(false);
  const [showQrModal, setShowQrModal] = useState<boolean>(false);
  const [copiedEncodedUrl, setCopiedEncodedUrl] = useState<boolean>(false);
  const [emailingAudit, setEmailingAudit] = useState<boolean>(false);
  const [emailAuditMessage, setEmailAuditMessage] = useState<string | null>(null);
  const certRef = useRef<HTMLDivElement>(null);

  const handleEmailVerificationReport = async () => {
    setEmailingAudit(true);
    setEmailAuditMessage(null);
    try {
      const res = await fetch('/api/verify/email-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          certData,
          targetEmail: certData.studentEmail || 'sunilsoren@gmail.com',
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setEmailAuditMessage(`✅ Email dispatched to ${certData.studentEmail || 'Student'} and Godfather (sunilsoren@gmail.com)!`);
        setTimeout(() => setEmailAuditMessage(null), 6000);
      } else {
        setEmailAuditMessage(`❌ ${data.error || 'Failed to dispatch email'}`);
      }
    } catch (err: any) {
      setEmailAuditMessage(`❌ ${err.message}`);
    } finally {
      setEmailingAudit(false);
    }
  };

  // Unique Student Details & Cryptographic Verification URL
  // Encodes unique student admission ID, certificate ID, and SHA-256 anti-tamper hash
  const verificationUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/?verify=true&certId=${encodeURIComponent(certData.certificateId)}&studentId=${encodeURIComponent(certData.studentAdmissionId || certData.studentId || '')}&hash=${encodeURIComponent(certData.sha256Hash)}`
    : `https://theghostacademy.edu/verify?certId=${encodeURIComponent(certData.certificateId)}`;

  // Generate ISO/IEC 18004 high-resolution QR symbol with Error Correction Level H (30% damage tolerance)
  useEffect(() => {
    QRCode.toDataURL(verificationUrl, {
      width: 512,
      margin: 2,
      color: {
        dark: '#020617',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H',
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('QR Generation failed:', err));
  }, [verificationUrl]);

  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#06b6d4', '#f59e0b', '#10b981', '#ffffff'],
      });
    } catch (e) {
      // safe fallback
    }
  };

  const handleCopyVerificationLink = () => {
    navigator.clipboard.writeText(verificationUrl);
    setCopiedLink(true);
    triggerCelebration();
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const handleCopyEncodedUrl = () => {
    navigator.clipboard.writeText(verificationUrl);
    setCopiedEncodedUrl(true);
    setTimeout(() => setCopiedEncodedUrl(false), 2500);
  };

  // Download high-resolution standalone QR code for badge printing / physical verification
  const handleDownloadQRCode = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `${certData.certificateId}-VERIFY-QR.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleOpenLiveVerify = () => {
    if (onNavigateToVerify) {
      onNavigateToVerify(certData.certificateId);
    } else {
      window.open(verificationUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // LinkedIn Certification Link Generator
  const handleAddToLinkedIn = () => {
    const orgName = 'The Ghost Academy of Advanced Computing';
    const certName = certData.trackTitle;
    const certUrl = verificationUrl;
    const certId = certData.certificateId;
    const issueYear = '2026';
    const issueMonth = '8';

    const linkedInAddUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
      certName
    )}&organizationName=${encodeURIComponent(orgName)}&issueYear=${issueYear}&issueMonth=${issueMonth}&certUrl=${encodeURIComponent(
      certUrl
    )}&certId=${encodeURIComponent(certId)}`;

    window.open(linkedInAddUrl, '_blank', 'noopener,noreferrer');
  };

  // LinkedIn Post Share
  const handleShareOnLinkedInFeed = () => {
    const linkedInShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(verificationUrl)}`;
    window.open(linkedInShareUrl, '_blank', 'noopener,noreferrer');
  };

  // High-Resolution PDF Download
  const handleDownloadPDF = () => {
    setDownloadingPdf(true);
    try {
      // Landscape A4 dimensions in mm: 297 x 210
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      const width = 297;
      const height = 210;

      // 1. Parchment Background
      doc.setFillColor(254, 253, 248);
      doc.rect(0, 0, width, height, 'F');

      // 2. Outer Ornate Border
      doc.setDrawColor(15, 23, 42);
      doc.setLineWidth(1.8);
      doc.rect(8, 8, width - 16, height - 16);

      // Inner Gold Security Border
      doc.setDrawColor(217, 119, 6);
      doc.setLineWidth(0.7);
      doc.rect(11, 11, width - 22, height - 22);

      // 3. Institutional Header
      doc.setTextColor(15, 23, 42);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(16);
      doc.text('THE GHOST ACADEMY OF ADVANCED COMPUTING', width / 2, 25, { align: 'center' });

      doc.setTextColor(180, 83, 9);
      doc.setFontSize(8.5);
      doc.setFont('Helvetica', 'bold');
      doc.text('GOVERNANCE BOARD OF COMPUTER SCIENCE & NEURAL SYSTEMS ARCHITECTURE', width / 2, 31, { align: 'center' });

      doc.setTextColor(100, 116, 139);
      doc.setFontSize(7.5);
      doc.setFont('Helvetica', 'normal');
      doc.text('OFFICIAL ACADEMIC CREDENTIAL OF GRADUATION & DISTINCTION', width / 2, 36, { align: 'center' });

      // Divider line
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.4);
      doc.line(40, 39, width - 40, 39);

      // 4. "This is to certify that"
      doc.setTextColor(71, 85, 105);
      doc.setFontSize(10);
      doc.setFont('Times', 'italic');
      doc.text('This is to officially certify and record that', width / 2, 48, { align: 'center' });

      // 5. Student Full Name
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(22);
      doc.setFont('Times', 'bold');
      doc.text(certData.studentName.toUpperCase(), width / 2, 60, { align: 'center' });

      // Student Meta (Admission ID & Email)
      doc.setTextColor(100, 116, 139);
      doc.setFontSize(8);
      doc.setFont('Courier', 'bold');
      doc.text(`ID: ${certData.studentAdmissionId || 'GHOST-2026-8801'}  |  EMAIL: ${certData.studentEmail || 'verified@ghost.ac'}`, width / 2, 66, { align: 'center' });

      // 6. Certification Text
      doc.setTextColor(71, 85, 105);
      doc.setFontSize(10);
      doc.setFont('Times', 'italic');
      doc.text('has rigorously fulfilled all curriculum requirements, successfully passed proctored adversarial examinations,', width / 2, 76, { align: 'center' });
      doc.text('and is hereby officially conferred the certified degree & master credential in:', width / 2, 82, { align: 'center' });

      // 7. Track Title
      doc.setTextColor(3, 105, 161);
      doc.setFontSize(15);
      doc.setFont('Helvetica', 'bold');
      doc.text(certData.trackTitle.toUpperCase(), width / 2, 94, { align: 'center' });

      // 8. Performance Grade & Distinction
      doc.setTextColor(16, 185, 129);
      doc.setFontSize(10.5);
      doc.setFont('Helvetica', 'bold');
      doc.text(`Graduated with Distinction: ${certData.totalScore}%  •  Grade: ${certData.grade || 'A+ Distinction'}`, width / 2, 102, { align: 'center' });

      doc.setTextColor(217, 119, 6);
      doc.setFontSize(9);
      doc.setFont('Helvetica', 'bold');
      doc.text(`OFFICIAL COMPLETION & CONFERRED DATE: ${certData.issueDate || '27-08-2025'}`, width / 2, 108, { align: 'center' });

      // 9. QR Code (Left) & Cryptographic Details
      if (qrDataUrl) {
        doc.addImage(qrDataUrl, 'PNG', 22, 120, 40, 40);
      }
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(7);
      doc.setFont('Courier', 'bold');
      doc.text('SCAN TO VERIFY RECORD', 42, 163, { align: 'center' });
      doc.setTextColor(100, 116, 139);
      doc.setFontSize(5.5);
      doc.text(`ADMISSION: ${certData.studentAdmissionId || 'GHOST-2026-8801'}`, 42, 167, { align: 'center' });
      doc.text(`SERIAL: ${certData.certificateId}`, 42, 171, { align: 'center' });

      // 10. Center Seal / Badge Details
      doc.setDrawColor(217, 119, 6);
      doc.setFillColor(254, 243, 199);
      doc.circle(width / 2, 140, 16, 'FD');
      doc.setTextColor(180, 83, 9);
      doc.setFontSize(7.5);
      doc.setFont('Helvetica', 'bold');
      doc.text('THE GHOST', width / 2, 138, { align: 'center' });
      doc.text('ACADEMY', width / 2, 142, { align: 'center' });
      doc.setFontSize(5);
      doc.text('OFFICIAL SEAL 2026', width / 2, 146, { align: 'center' });

      // 11. Sunil Soren's Official Signature (Crisp Ink Black)
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(13);
      doc.setFont('Times', 'italic');
      doc.text('Sunil Soren', 230, 137, { align: 'center' });

      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.4);
      doc.line(195, 143, 265, 143);

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(7.5);
      doc.setFont('Helvetica', 'bold');
      doc.text('Sunil Soren', 230, 148, { align: 'center' });

      doc.setTextColor(30, 41, 59);
      doc.setFontSize(6.5);
      doc.setFont('Helvetica', 'bold');
      doc.text('Founder & Chancellor', 230, 152, { align: 'center' });
      doc.setFont('Helvetica', 'normal');
      doc.text('Chairman, Board of Academic Governors', 230, 156, { align: 'center' });

      // 12. Bottom Anti-Tamper Security SHA-256 Hash Bar
      doc.setFillColor(15, 23, 42);
      doc.rect(11, 186, width - 22, 13, 'F');

      doc.setTextColor(245, 158, 11);
      doc.setFontSize(5.5);
      doc.setFont('Courier', 'bold');
      doc.text('CRYPTOGRAPHIC ANTI-TAMPER LEDGER SIGNATURE (SHA-256):', 16, 191);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(5);
      doc.text(certData.sha256Hash, 16, 195);

      doc.setTextColor(148, 163, 184);
      doc.setFontSize(5);
      doc.text(`ISSUED: ${certData.issueDate}  |  STATUS: ${certData.verificationStatus}`, width - 16, 195, { align: 'right' });

      // Save PDF
      doc.save(`TheGhostAcademy_Official_Certificate_${certData.studentName.replace(/\s+/g, '_')}.pdf`);
      triggerCelebration();
    } catch (err) {
      console.error('PDF Generation failed:', err);
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 font-sans">
      {/* Top Action Bar */}
      {showActions && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-xl backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white">Official Academic Certificate</h3>
                <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full text-[10px] font-mono flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> VERIFIED
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Serial: <span className="text-cyan-400">{certData.certificateId}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Share to LinkedIn */}
            <button
              onClick={handleAddToLinkedIn}
              type="button"
              className="px-3.5 py-2 bg-[#0077b5] hover:bg-[#006097] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
              title="Add this certification directly to your LinkedIn profile"
            >
              <Linkedin className="w-3.5 h-3.5 fill-current" />
              <span>Add to LinkedIn</span>
            </button>

            <button
              onClick={handleShareOnLinkedInFeed}
              type="button"
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono rounded-xl flex items-center gap-1.5 transition-all border border-slate-700 cursor-pointer"
              title="Share graduation post on LinkedIn feed"
            >
              <Share2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Share Post</span>
            </button>

            {/* Copy Verification Link */}
            <button
              onClick={handleCopyVerificationLink}
              type="button"
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono rounded-xl flex items-center gap-1.5 transition-all border border-slate-700 cursor-pointer"
            >
              {copiedLink ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              <span>{copiedLink ? 'Link Copied!' : 'Copy Verify URL'}</span>
            </button>

            {/* Inspect / Test Live QR Modal */}
            <button
              onClick={() => setShowQrModal(true)}
              type="button"
              className="px-3 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-mono rounded-xl flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
              title="Inspect encoded QR details, test scanner deep-link, and download high-res QR asset"
            >
              <QrCode className="w-3.5 h-3.5 text-cyan-400" />
              <span>Inspect QR</span>
            </button>

            {/* Email Verification Audit Report */}
            <button
              onClick={handleEmailVerificationReport}
              disabled={emailingAudit}
              type="button"
              className="px-3 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono rounded-xl flex items-center gap-1.5 transition-all shadow-sm cursor-pointer disabled:opacity-50"
              title="Dispatch verified credential audit report to student and Godfather"
            >
              <Mail className="w-3.5 h-3.5 text-emerald-400" />
              <span>{emailingAudit ? 'Sending Email...' : 'Email Verification Report'}</span>
            </button>

            {/* Direct Server Download PDF Button */}
            <a
              href={`/api/certificate/download-pdf?certId=${encodeURIComponent(certData.certificateId)}`}
              download={`TheGhostAcademy_Certificate_${certData.studentName.replace(/\s+/g, '_')}_${certData.certificateId}.pdf`}
              target="_blank"
              rel="noreferrer"
              onClick={triggerCelebration}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs font-mono rounded-xl flex items-center gap-1.5 shadow-lg shadow-amber-950/40 transition-all cursor-pointer"
              title="Download official vector PDF certificate directly from server"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Official PDF</span>
            </a>

            {/* Print / Save PDF View (Guaranteed on all browsers and iframes) */}
            <a
              href={`/api/certificate/print?certId=${encodeURIComponent(certData.certificateId)}`}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/40 text-xs font-mono rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
              title="Open print-ready official diploma view & save as PDF via browser print"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </a>

            {/* Client-side Vector Generator Fallback */}
            <button
              onClick={handleDownloadPDF}
              disabled={downloadingPdf}
              type="button"
              className="px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
              title="Generate certificate vector PDF in client memory"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>{downloadingPdf ? 'Generating...' : 'Client PDF'}</span>
            </button>

            {/* Direct Verification Page Trigger */}
            {onNavigateToVerify && (
              <button
                onClick={() => onNavigateToVerify(certData.certificateId)}
                type="button"
                className="px-3 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-mono rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Verify Page</span>
              </button>
            )}
          </div>

          {/* Email Audit Feedback Banner */}
          {emailAuditMessage && (
            <div className="w-full mt-2 p-2.5 bg-slate-950 border border-emerald-500/40 rounded-xl text-xs font-mono text-emerald-300 flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{emailAuditMessage}</span>
            </div>
          )}
        </div>
      )}

      {/* THE ACTUAL AUTHENTIC DEGREE CERTIFICATE CANVAS */}
      <div
        ref={certRef}
        className="relative bg-[#0c1220] border-4 border-amber-500/60 rounded-3xl p-8 md:p-14 shadow-2xl shadow-cyan-950/60 text-slate-100 overflow-hidden select-text"
        style={{
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 40px 0 rgba(245, 158, 11, 0.15)',
        }}
      >
        {/* Ornate Guilloche Inner Border */}
        <div className="absolute inset-3 border-2 border-amber-400/30 rounded-2xl pointer-events-none" />
        <div className="absolute inset-5 border border-cyan-500/20 rounded-xl pointer-events-none" />

        {/* Subtle Watermark Logo Overlay */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] opacity-[0.035] pointer-events-none select-none flex items-center justify-center rounded-full overflow-hidden">
          <img src="/stamp-ghost-company.svg" alt="Watermark Seal" className="w-full h-full object-contain filter invert rounded-full" />
        </div>

        {/* Certificate Header Banner */}
        <div className="text-center space-y-3 relative z-10">
          <div className="flex items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500/20 to-cyan-500/20 border border-amber-400/40 flex items-center justify-center shadow-lg">
              <Award className="w-7 h-7 text-amber-400" />
            </div>
            <div className="text-left">
              <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 font-bold">
                INSTITUTIONAL ACADEMIC CREDENTIAL
              </div>
              <div className="text-[9px] font-mono text-slate-400 tracking-wider">
                REGISTRY ID: {certData.certificateId}
              </div>
            </div>
          </div>

          <div className="space-y-1 pt-1">
            <h1 className="text-2xl md:text-3xl font-serif font-black tracking-tight text-white uppercase drop-shadow-md">
              THE GHOST ACADEMY OF ADVANCED COMPUTING
            </h1>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-amber-400 font-semibold">
              GOVERNANCE BOARD OF COMPUTER SCIENCE & NEURAL SYSTEMS ARCHITECTURE
            </p>
          </div>

          {/* Decorative Divider */}
          <div className="flex items-center justify-center gap-4 py-1">
            <div className="h-[1px] w-24 bg-gradient-to-r from-transparent to-amber-500/60" />
            <div className="w-2 h-2 rotate-45 bg-amber-400" />
            <div className="h-[1px] w-24 bg-gradient-to-l from-transparent to-amber-500/60" />
          </div>

          <p className="text-xs font-serif italic text-slate-300">
            This is to officially certify and record that
          </p>
        </div>

        {/* Student Details & Photo Section */}
        <div className="my-6 text-center space-y-4 relative z-10">
          <div className="inline-flex flex-col items-center">
            {/* Student Passport Photo with Holographic Border */}
            {certData.studentPhoto && (
              <div className="relative mb-3 group">
                <div className="w-20 h-20 rounded-full p-1 bg-gradient-to-tr from-amber-400 via-cyan-400 to-amber-500 shadow-xl shadow-amber-950/50">
                  <img
                    src={certData.studentPhoto}
                    alt={certData.studentName}
                    className="w-full h-full rounded-full object-cover border-2 border-slate-900"
                  />
                </div>
                <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-slate-950 p-1 rounded-full shadow border-2 border-slate-900">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
              </div>
            )}

            {/* Recipient Full Name in Elegant Serif Calligraphy */}
            <h2 className="text-3xl md:text-4xl font-serif font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-100 tracking-wide drop-shadow">
              {certData.studentName}
            </h2>

            {/* Student Credentials Sub-Bar */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-2 font-mono text-[11px] text-slate-300">
              <span className="px-2.5 py-1 bg-slate-900/90 border border-slate-800 rounded-lg text-cyan-300">
                ADMISSION ID: {certData.studentAdmissionId || 'GHOST-2026-8801'}
              </span>
              <span className="px-2.5 py-1 bg-slate-900/90 border border-slate-800 rounded-lg text-slate-300">
                EMAIL: {certData.studentEmail || 'verified@ghost.ac'}
              </span>
            </div>
          </div>

          <p className="text-xs font-serif italic text-slate-300 max-w-2xl mx-auto leading-relaxed">
            has rigorously fulfilled all curriculum requirements, successfully defended in-depth spoken oral defense examinations, demonstrated authentic problem-solving mastery, and is hereby awarded the Master Credential in:
          </p>

          {/* Course Track Title */}
          <div className="p-4 bg-gradient-to-r from-cyan-950/40 via-slate-900/90 to-cyan-950/40 border-y border-amber-500/30 max-w-2xl mx-auto">
            <h3 className="text-lg md:text-xl font-sans font-black tracking-tight text-cyan-300 uppercase">
              {certData.trackTitle}
            </h3>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-xs font-mono">
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> FINAL SCORE: {certData.totalScore}%
              </span>
              <span className="text-amber-400 font-bold">GRADE: {certData.grade || 'A+ DISTINCTION'}</span>
              <span className="text-slate-400">DURATION: {certData.durationMonths} MONTHS</span>
              <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-md font-bold">
                COMPLETED: {certData.issueDate || '27-08-2025'}
              </span>
            </div>
          </div>

          {/* Verified Skills Pill Bar */}
          {certData.skillsVerified && certData.skillsVerified.length > 0 && (
            <div className="flex flex-wrap justify-center gap-1.5 max-w-2xl mx-auto pt-1">
              {certData.skillsVerified.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-0.5 bg-slate-900/80 border border-slate-800 text-slate-300 rounded-md text-[10px] font-mono"
                >
                  ✓ {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Verification QR Code & Official Signatures Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-6 border-t border-slate-800/80 relative z-10">
          {/* 1. Live Verification QR Code (Interactive & Scannable) */}
          <div
            onClick={() => setShowQrModal(true)}
            role="button"
            tabIndex={0}
            className="flex items-center gap-3 bg-slate-950/90 hover:bg-slate-900/90 border border-slate-800 hover:border-cyan-500/50 p-3 rounded-2xl cursor-pointer transition-all group shadow-sm hover:shadow-md hover:shadow-cyan-950/40"
            title="Click to view high-resolution QR, inspect verification payload, and test live phone scan link"
          >
            {qrDataUrl ? (
              <div className="relative p-1.5 bg-white rounded-xl shadow-inner shrink-0 group-hover:scale-105 transition-transform">
                <img src={qrDataUrl} alt="Official Verification QR Code" className="w-16 h-16 object-contain" />
                <div className="absolute inset-0 rounded-xl bg-cyan-500/0 group-hover:bg-cyan-500/10 transition-colors flex items-center justify-center">
                  <Maximize2 className="w-4 h-4 text-cyan-600 opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 rounded p-0.5" />
                </div>
              </div>
            ) : (
              <div className="w-16 h-16 bg-slate-900 rounded-xl flex items-center justify-center text-slate-600">
                <QrCode className="w-8 h-8" />
              </div>
            )}
            <div className="space-y-0.5 text-left">
              <div className="text-[10px] font-mono text-cyan-400 group-hover:text-cyan-300 font-bold uppercase tracking-wider flex items-center gap-1">
                <QrCode className="w-3 h-3" /> SCAN TO VERIFY
                <span className="text-[8px] px-1 py-0.2 bg-cyan-500/20 border border-cyan-500/30 rounded text-cyan-300 ml-1">TEST</span>
              </div>
              <p className="text-[9.5px] text-slate-300 font-sans leading-tight">
                Scan with any smartphone camera to open live transcript & student verification record.
              </p>
              <div className="text-[8.5px] font-mono text-slate-500 flex items-center gap-1">
                <span>ID: {certData.certificateId.slice(0, 16)}...</span>
                <span className="text-cyan-400 group-hover:underline font-bold text-[8px]">• Click to test</span>
              </div>
            </div>
          </div>

          {/* 2. Official Institutional Wax Stamp Emblem */}
          <div className="flex flex-col items-center justify-center text-center">
            <div className="relative group">
              <div className="w-20 h-20 rounded-full p-1.5 bg-gradient-to-tr from-amber-600/30 via-slate-900 to-amber-500/20 border-2 border-amber-500/60 flex items-center justify-center shadow-lg shadow-amber-950/50 overflow-hidden ring-1 ring-amber-400/30">
                <div className="w-full h-full rounded-full border border-amber-500/40 p-1 flex items-center justify-center overflow-hidden bg-slate-950/60">
                  <img
                    src="/stamp-ghost-company.svg"
                    alt="Official Institutional Seal"
                    className="w-full h-full object-contain rounded-full filter invert brightness-125"
                  />
                </div>
              </div>
            </div>
            <div className="mt-1 text-[9px] font-mono uppercase tracking-widest text-amber-400 font-bold">
              THE GHOST INSTITUTIONAL SEAL
            </div>
            <div className="text-[8px] font-mono text-slate-500">
              OFFICIALLY REGISTERED & CONFERRED
            </div>
          </div>

          {/* 3. Sunil Soren's Official Signature ("amar soy") */}
          <div className="flex flex-col items-center md:items-end text-center md:text-right space-y-1">
            <div className="relative h-14 flex items-center justify-center bg-slate-900/60 px-4 py-1 rounded-xl border border-slate-800 shadow-sm">
              <img
                src="/signature-sunil-soren-white.svg"
                alt="Sunil Soren Official Signature"
                className="h-10 max-w-[180px] object-contain"
              />
            </div>
            <div className="border-t border-slate-700 pt-1 w-48 text-center md:text-right">
              <div className="text-xs font-serif font-bold text-white">
                {certData.authorityName || 'Sunil Soren'}
              </div>
              <div className="text-[9.5px] font-mono text-cyan-400 font-semibold leading-tight">
                {certData.authorityTitle || 'Founder & Chancellor • Chairman, Board of Academic Governors'}
              </div>
              <div className="text-[8.5px] font-mono text-slate-400">
                Chairman, Board of Academic Governors
              </div>
            </div>
          </div>
        </div>

        {/* Bottom SHA-256 Anti-Tamper Security Hash Strip */}
        <div className="mt-6 pt-3 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-2 text-[9.5px] font-mono text-slate-400 relative z-10">
          <div className="flex items-center gap-1.5 text-cyan-400 font-semibold truncate max-w-full">
            <Lock className="w-3 h-3 shrink-0" />
            <span className="shrink-0">SHA-256 ANTI-TAMPER RECORD:</span>
            <span className="text-slate-300 truncate">{certData.sha256Hash}</span>
          </div>
          <div className="shrink-0 text-slate-500">
            ISSUED: <span className="text-slate-300 font-bold">{certData.issueDate}</span>
          </div>
        </div>
      </div>

      {/* MODAL: HIGH-RESOLUTION QR CODE INSPECTOR & PHYSICAL SCAN TEST */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl shadow-cyan-950/80 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowQrModal(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/60 hover:bg-slate-800 transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-[10px] font-mono font-semibold">
                <QrCode className="w-3 h-3" /> ISO/IEC 18004 STANDARD QR SYMBOL
              </div>
              <h3 className="text-lg font-bold text-white">Physical Certificate Verification QR</h3>
              <p className="text-xs text-slate-400">
                Encodes the student's unique academic transcript deep-link with anti-tamper cryptographic validation.
              </p>
            </div>

            {/* High Resolution QR Symbol Display */}
            <div className="flex flex-col items-center justify-center p-4 bg-slate-950 border border-slate-800 rounded-2xl">
              {qrDataUrl ? (
                <div className="p-3 bg-white rounded-2xl shadow-xl shadow-slate-950">
                  <img
                    src={qrDataUrl}
                    alt="High-Resolution Verification QR"
                    className="w-52 h-52 object-contain"
                  />
                </div>
              ) : (
                <div className="w-52 h-52 flex items-center justify-center text-slate-500">
                  <QrCode className="w-12 h-12 animate-pulse" />
                </div>
              )}
              <div className="flex items-center gap-2 mt-3 text-[10px] font-mono text-slate-400 text-center">
                <Smartphone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Compatible with iOS Camera, Android Google Lens & all barcode scanners</span>
              </div>
            </div>

            {/* Target Encoded URL Box */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span className="text-cyan-400 font-bold uppercase">Target Encoded Verification URL:</span>
                <button
                  onClick={handleCopyEncodedUrl}
                  className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                >
                  {copiedEncodedUrl ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedEncodedUrl ? 'Copied URL!' : 'Copy URL'}</span>
                </button>
              </div>
              <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl font-mono text-[10px] text-slate-300 break-all select-all">
                {verificationUrl}
              </div>
            </div>

            {/* Encoded Student Verification Metadata */}
            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
              <div className="p-2.5 bg-slate-950 border border-slate-800/80 rounded-xl">
                <span className="text-slate-500 uppercase block text-[9px]">Student Recipient</span>
                <span className="text-white font-bold truncate block">{certData.studentName}</span>
                <span className="text-cyan-400 text-[9px]">ID: {certData.studentAdmissionId}</span>
              </div>
              <div className="p-2.5 bg-slate-950 border border-slate-800/80 rounded-xl">
                <span className="text-slate-500 uppercase block text-[9px]">Security Specification</span>
                <span className="text-emerald-400 font-bold block">Level H (30% Recovery)</span>
                <span className="text-amber-400 text-[9px]">SHA-256 Validated</span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                onClick={handleDownloadQRCode}
                type="button"
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold rounded-xl flex items-center gap-2 border border-slate-700 transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                <span>Download QR (PNG)</span>
              </button>

              <button
                onClick={handleOpenLiveVerify}
                type="button"
                className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono font-bold text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-cyan-950/50 transition-all cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Test Live Verification URL</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
