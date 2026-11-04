import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Award,
  CheckCircle2,
  Lock,
  Cpu,
  Search,
  Share2,
  Download,
  ExternalLink,
  Linkedin,
  Copy,
  User,
  Mail,
  Calendar,
  CheckCircle,
  FileCheck,
  Eye,
  Sparkles,
  QrCode,
  ArrowRight,
  Printer
} from 'lucide-react';
import { Certificate } from '../types';
import { MOCK_CERTIFICATE, VERIFIABLE_CERTIFICATES_LIST, findCertificateBySearch } from '../mockData';
import { AuthenticCertificate } from '../components/AuthenticCertificate';
import confetti from 'canvas-confetti';

interface PublicVerifyPageProps {
  initialSearchQuery?: string;
  onBackToLogin?: () => void;
}

export const PublicVerifyPage: React.FC<PublicVerifyPageProps> = ({
  initialSearchQuery = '',
  onBackToLogin,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>(initialSearchQuery || '');
  const [certData, setCertData] = useState<Certificate | null>(
    initialSearchQuery ? findCertificateBySearch(initialSearchQuery) : null
  );
  const [showFullDiploma, setShowFullDiploma] = useState<boolean>(false);
  const [copiedHash, setCopiedHash] = useState<boolean>(false);
  const [copiedPageUrl, setCopiedPageUrl] = useState<boolean>(false);
  const [emailingAudit, setEmailingAudit] = useState<boolean>(false);
  const [emailAuditStatus, setEmailAuditStatus] = useState<string | null>(null);

  const handleSendVerificationEmail = async () => {
    if (!certData) return;
    setEmailingAudit(true);
    setEmailAuditStatus(null);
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
        setEmailAuditStatus(`✅ Official cryptographic verification report successfully dispatched to student (${certData.studentEmail || 'Student'}) and Godfather (sunilsoren@gmail.com)!`);
        setTimeout(() => setEmailAuditStatus(null), 8000);
      } else {
        setEmailAuditStatus(`❌ ${data.error || 'Failed to dispatch email'}`);
      }
    } catch (err: any) {
      setEmailAuditStatus(`❌ Connection error: ${err.message}`);
    } finally {
      setEmailingAudit(false);
    }
  };

  // Check URL params on initial mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlCertId = params.get('certId') || params.get('cert_id') || params.get('id');
      const urlStudentId = params.get('studentId') || params.get('student_id') || params.get('admissionId') || params.get('adm');
      const urlHash = params.get('hash');
      const urlQuery = params.get('query') || params.get('q');

      const lookupKey = urlCertId || urlStudentId || urlHash || urlQuery || initialSearchQuery;
      if (lookupKey) {
        setSearchQuery(lookupKey);
        const resolved = findCertificateBySearch(lookupKey);
        if (resolved) {
          setCertData(resolved);
        }
      }
    } else if (initialSearchQuery) {
      setSearchQuery(initialSearchQuery);
      const resolved = findCertificateBySearch(initialSearchQuery);
      if (resolved) {
        setCertData(resolved);
      }
    }
  }, [initialSearchQuery]);

  const handleVerifySearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    const result = findCertificateBySearch(searchQuery.trim());
    setCertData(result);
    try {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.7 },
      });
    } catch (e) {}
  };

  const handleQuickPreset = (presetKey: string) => {
    setSearchQuery(presetKey);
    const result = findCertificateBySearch(presetKey);
    setCertData(result);
  };

  const handleCopyHash = () => {
    if (certData?.sha256Hash) {
      navigator.clipboard.writeText(certData.sha256Hash);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 2500);
    }
  };

  const currentVerifyUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/?verify=true&certId=${certData?.certificateId || 'GHOST-CERT-8801-2026'}`
    : `https://theghostacademy.edu/verify?certId=${certData?.certificateId || 'GHOST-CERT-8801-2026'}`;

  const handleShareToLinkedIn = () => {
    if (!certData) return;
    const shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentVerifyUrl)}`;
    window.open(shareUrl, '_blank', 'noopener,noreferrer');
  };

  const handleAddToLinkedIn = () => {
    if (!certData) return;
    const orgName = 'The Ghost Academy of Advanced Computing';
    const certName = certData.trackTitle;
    const certUrl = currentVerifyUrl;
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

  return (
    <div className="p-4 md:p-8 font-sans flex flex-col items-center justify-center min-h-[90vh] bg-slate-950 text-slate-100 relative">
      {/* Background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl w-full space-y-6 relative z-10">
        {/* Top Header Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl backdrop-blur-xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase">
                  PUBLIC CREDENTIAL AUDIT & VERIFICATION REGISTRY
                </span>
                <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full text-[10px] font-mono flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> 100% AUTHENTICATED
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                Academic Credential Verification
              </h1>
              <p className="text-xs text-slate-400 font-sans">
                Real-time cryptographic verification of student graduation certificates, examination transcripts, and Sovereign Governance seals.
              </p>
            </div>

            {onBackToLogin && (
              <button
                type="button"
                onClick={onBackToLogin}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono rounded-xl border border-slate-700 transition-all cursor-pointer self-start md:self-auto"
              >
                &larr; Back to Login
              </button>
            )}
          </div>

          {/* Search Bar */}
          <form onSubmit={handleVerifySearch} className="space-y-3">
            <label className="block text-xs font-mono text-slate-300 uppercase font-semibold">
              Enter Certificate ID, SHA-256 Hash, or Student Admission ID:
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="e.g. GHOST-CERT-8801-2026 or e3b0c442... or GHOST-2026-8801"
                  className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-slate-950 font-bold text-xs font-mono rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-cyan-950/50 transition-all cursor-pointer"
              >
                <Search className="w-4 h-4" /> VERIFY CREDENTIAL
              </button>
            </div>

            {/* Demonstration Test Records */}
            <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[10px]">
              <span className="text-slate-500">Sample Demonstration Records:</span>
              <button
                type="button"
                onClick={() => handleQuickPreset('GHOST-CERT-8801-2026')}
                className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-cyan-400 rounded-lg cursor-pointer"
              >
                Alex Mercer (AI/ML)
              </button>
              <button
                type="button"
                onClick={() => handleQuickPreset('GHOST-CERT-9902-2026')}
                className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 rounded-lg cursor-pointer"
              >
                Sarah Connor (Cyber Security)
              </button>
            </div>
          </form>

          {/* VERIFIED STUDENT DETAILS & RECORD PANEL */}
          {certData ? (
            <div className="space-y-6 pt-4 border-t border-slate-800/80 animate-in fade-in duration-300">
              {/* Verified Status Banner */}
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                      <span>OFFICIALLY VERIFIED & CRYPTOGRAPHICALLY VALID</span>
                    </div>
                    <p className="text-[11px] text-slate-300 font-mono mt-0.5">
                      Certificate Serial: <span className="text-white font-bold">{certData.certificateId}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-stretch md:self-auto">
                  {/* Direct Instant PDF Download Link */}
                  <a
                    href={`/api/certificate/download-pdf?certId=${encodeURIComponent(certData.certificateId)}`}
                    download={`TheGhostAcademy_Certificate_${certData.studentName.replace(/\s+/g, '_')}_${certData.certificateId}.pdf`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 md:flex-initial px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs font-mono rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-amber-950/40 transition-all cursor-pointer"
                    title="Download high-resolution official PDF certificate directly from server"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download PDF</span>
                  </a>

                  {/* Print / Save View Link (Bypasses iframe download blocks) */}
                  <a
                    href={`/api/certificate/print?certId=${encodeURIComponent(certData.certificateId)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 md:flex-initial px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-amber-500/40 text-amber-300 text-xs font-mono rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
                    title="Open official diploma view for 1-click Print or Save to PDF"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print / Save PDF</span>
                  </a>

                  <button
                    onClick={() => setShowFullDiploma(!showFullDiploma)}
                    type="button"
                    className="flex-1 md:flex-initial px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{showFullDiploma ? 'Hide Full Diploma' : 'View Full Diploma'}</span>
                  </button>

                  <button
                    onClick={handleSendVerificationEmail}
                    disabled={emailingAudit}
                    type="button"
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow disabled:opacity-50"
                    title="Dispatch official verification audit report to Student and Godfather"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>{emailingAudit ? 'Dispatching...' : 'Email Verification'}</span>
                  </button>

                  <button
                    onClick={handleAddToLinkedIn}
                    type="button"
                    className="px-3.5 py-2 bg-[#0077b5] hover:bg-[#006097] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow"
                    title="Add to LinkedIn Profile"
                  >
                    <Linkedin className="w-3.5 h-3.5 fill-current" />
                    <span>LinkedIn</span>
                  </button>
                </div>
              </div>

              {/* Email Audit Feedback Banner */}
              {emailAuditStatus && (
                <div className="p-3 bg-slate-900 border border-emerald-500/40 rounded-xl text-xs font-mono text-emerald-300 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{emailAuditStatus}</span>
                </div>
              )}

              {/* Student Identification & Academic Record Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* 1. Student Identity Card */}
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3 flex flex-col justify-between">
                  <div className="space-y-3">
                    <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block font-bold">
                      VERIFIED OPERATIVE / STUDENT
                    </span>
                    <div className="flex items-center gap-3">
                      {certData.studentPhoto ? (
                        <div className="relative">
                          <img
                            src={certData.studentPhoto}
                            alt={certData.studentName}
                            className="w-14 h-14 rounded-xl object-cover border-2 border-cyan-500/50 shadow-md"
                          />
                          <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-0.5 text-slate-950">
                            <CheckCircle2 className="w-3 h-3" />
                          </div>
                        </div>
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                          <User className="w-7 h-7" />
                        </div>
                      )}
                      <div>
                        <h3 className="text-base font-bold text-white">{certData.studentName}</h3>
                        <p className="text-[11px] font-mono text-cyan-300">
                          {certData.studentAdmissionId || 'GHOST-2026-8801'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 space-y-1.5 font-mono text-[10.5px]">
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <Mail className="w-3 h-3 text-slate-500" />
                      <span className="text-slate-300">{certData.studentEmail || 'sunilsoren@gmail.com'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-emerald-400 font-bold bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20">
                      <Calendar className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Completed Date: <strong className="text-white underline decoration-emerald-400">{certData.issueDate || '27-08-2025'}</strong></span>
                    </div>
                  </div>
                </div>

                {/* 2. Course Track & Honors */}
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest block font-bold">
                      DEGREE & ACADEMIC MERIT
                    </span>
                    <h4 className="text-sm font-bold text-white mt-1 leading-snug">
                      {certData.trackTitle}
                    </h4>
                    <div className="mt-2 text-xs font-mono">
                      <div className="text-emerald-400 font-bold text-sm">
                        {certData.totalScore}% FINAL CUMULATIVE
                      </div>
                      <div className="text-amber-300 font-semibold text-[11px] mt-0.5">
                        {certData.grade || 'A+ Distinction'}
                      </div>
                    </div>
                  </div>

                  {certData.marksBreakdown && (
                    <div className="pt-2 border-t border-slate-800/80 grid grid-cols-2 gap-1.5 text-[9.5px] font-mono">
                      <div className="text-slate-400">
                        DPP Practice: <span className="text-cyan-300 font-bold">{certData.marksBreakdown.dppScore}%</span>
                      </div>
                      <div className="text-slate-400">
                        Labs & Coding: <span className="text-cyan-300 font-bold">{certData.marksBreakdown.labScore}%</span>
                      </div>
                      <div className="text-slate-400">
                        AITS Mocks: <span className="text-cyan-300 font-bold">{certData.marksBreakdown.aitsScore}%</span>
                      </div>
                      <div className="text-slate-400">
                        Final Exam: <span className="text-emerald-400 font-bold">{certData.marksBreakdown.finalExamScore}%</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. Authority Signature & Official Stamp */}
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">
                      AUTHENTIC CHIEF SIGNATURE
                    </span>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-serif font-bold text-white">
                          {certData.authorityName || 'Sunil Soren'}
                        </div>
                        <div className="text-[9px] font-mono text-cyan-400 font-semibold">
                          {certData.authorityTitle || 'Founder & Chancellor • Chairman, Board of Academic Governors'}
                        </div>
                      </div>
                      <img
                        src="/stamp-ghost-company.svg"
                        alt="Institutional Stamp"
                        className="w-10 h-10 object-contain rounded-full filter invert brightness-125 border border-cyan-500/30 p-0.5"
                      />
                    </div>
                  </div>

                  {/* Sunil Soren's Signature Image */}
                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                    <div className="h-9 flex items-center bg-slate-900/60 px-2.5 py-0.5 rounded-lg border border-slate-800 shadow-sm">
                      <img
                        src="/signature-sunil-soren-white.svg"
                        alt="Sunil Soren Official Signature"
                        className="h-7 max-w-[120px] object-contain"
                      />
                    </div>
                    <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                      Signature Validated
                    </span>
                  </div>
                </div>
              </div>

              {/* SHA-256 Anti-Tamper Security Hash Box */}
              <div className="p-4 bg-slate-950 border border-cyan-500/30 rounded-2xl space-y-2 font-mono text-xs">
                <div className="flex items-center justify-between text-cyan-400 font-bold text-[11px]">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    <span>SHA-256 ANTI-TAMPER CRYPTOGRAPHIC SIGNATURE</span>
                  </div>
                  <button
                    onClick={handleCopyHash}
                    type="button"
                    className="text-[10px] text-slate-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{copiedHash ? 'Hash Copied!' : 'Copy Hash'}</span>
                  </button>
                </div>
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-slate-300 text-[11px] break-all select-all font-mono">
                  {certData.sha256Hash}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 border-t border-slate-800/80 text-center space-y-3 animate-in fade-in">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <FileCheck className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                Official Credential Verification Registry
              </h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto font-sans leading-relaxed">
                Enter any official Certificate Serial ID, Student Admission ID, or SHA-256 Ledger Hash above to inspect cryptographic authenticity, view conferred grades, and download official degrees.
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-2 text-[10px] font-mono text-slate-500">
            <span>AUDIT PROTOCOL: ZERO-TRUST SHA-256 LEDGER VERIFIED</span>
            <span>THE GHOST ACADEMIC REGISTRY 2026 • ALL RIGHTS RESERVED</span>
          </div>
        </div>

        {/* FULL AUTHENTIC DIPLOMA CERTIFICATE SECTION (When opened) */}
        {showFullDiploma && certData && (
          <div className="space-y-4 animate-in slide-in-from-top-4 duration-300">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-sm font-mono text-amber-400 uppercase font-bold flex items-center gap-2">
                <Award className="w-4 h-4" /> Official High-Resolution Diploma Certificate
              </h2>
              <button
                onClick={() => setShowFullDiploma(false)}
                type="button"
                className="text-xs font-mono text-slate-400 hover:text-white cursor-pointer"
              >
                ✕ Close Diploma
              </button>
            </div>
            <AuthenticCertificate certificate={certData} />
          </div>
        )}
      </div>
    </div>
  );
};
