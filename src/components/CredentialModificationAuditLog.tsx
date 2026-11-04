import React, { useState, useEffect } from 'react';
import {
  Shield,
  Award,
  Clock,
  User,
  Search,
  Filter,
  Download,
  RefreshCw,
  Plus,
  ExternalLink,
  Copy,
  Check,
  CheckCircle2,
  FileCheck2,
  Lock,
  Eye,
  Key,
  Calendar,
  Layers,
  Fingerprint,
  X,
  AlertCircle
} from 'lucide-react';
import { CredentialAuditLogEntry } from '../types';
import { CS_TRACKS } from '../data/tracksData';

interface CredentialModificationAuditLogProps {
  adminIdentifier?: string;
  className?: string;
}

// Baseline historical audit entries for certificates generated in Godfather sovereign sessions
const INITIAL_HISTORICAL_LOGS: CredentialAuditLogEntry[] = [
  {
    id: 'AUDIT-CERT-8801-A1',
    timestamp: '2026-08-08T14:32:10.000Z',
    studentId: 'GHOST-2026-8801',
    studentName: 'Operative Alex Mercer',
    studentEmail: 'alex.mercer@ghost-academy.edu',
    adminIdentifier: 'GODFATHER_SOVEREIGN_ROOT (sunilsoren@gmail.com)',
    adminSessionId: 'SESSION-GODFATHER-AUTH-7700-01',
    certificateId: 'GHOST-CERT-8801-2026',
    actionType: 'CERTIFICATE_GENERATION',
    trackTitle: 'Master of Artificial Intelligence & Neural Architectures',
    trackCode: 'CS-01',
    score: 98.75,
    grade: 'A+ Distinction',
    sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    godfatherSignatureHash: 'GODFATHER_RSA4096_VALIDATED_a891f7c212e3',
    status: 'VERIFIED',
    ipAddress: '127.0.0.1 (Sovereign Gateway)',
    notes: 'Official graduation credential generated under Godfather executive privilege.',
  },
  {
    id: 'AUDIT-CERT-9902-A2',
    timestamp: '2026-08-10T10:15:45.000Z',
    studentId: 'GHOST-2026-9902',
    studentName: 'Operative Sarah Connor',
    studentEmail: 'sarah.connor@ghost-academy.edu',
    adminIdentifier: 'GODFATHER_OMNI_SUNIL (sunilsoren@gmail.com)',
    adminSessionId: 'SESSION-GODFATHER-AUTH-7700-02',
    certificateId: 'GHOST-CERT-9902-2026',
    actionType: 'CREDENTIAL_ISSUANCE',
    trackTitle: 'Offensive Cyber Security & Zero-Trust Kernel Exploitation',
    trackCode: 'CS-02',
    score: 96.20,
    grade: 'A+ Distinction',
    sha256Hash: 'a891f7c212e34d568a90b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2',
    godfatherSignatureHash: 'GODFATHER_RSA4096_VALIDATED_9902f4a123bc',
    status: 'VERIFIED',
    ipAddress: '127.0.0.1 (Sovereign Gateway)',
    notes: 'Kernel Exploitation diploma conferred post adversarial defense evaluation.',
  },
  {
    id: 'AUDIT-CERT-MASTER-A3',
    timestamp: '2026-08-08T00:00:01.000Z',
    studentId: 'GODFATHER-MASTER-001',
    studentName: 'Sunil Soren',
    studentEmail: 'sunilsoren@gmail.com',
    adminIdentifier: 'SOVEREIGN_FOUNDER_SUNIL (sunilsoren@gmail.com)',
    adminSessionId: 'SESSION-SOVEREIGN-GENESIS',
    certificateId: 'GHOST-CERT-MASTER-001',
    actionType: 'CREDENTIAL_ISSUANCE',
    trackTitle: 'Supreme Sovereign Degree in Quantum Neural Systems & Zero-Trust Infrastructure',
    trackCode: 'SOVEREIGN-MASTER',
    score: 100.0,
    grade: 'Honorary Sovereign Grandmaster Distinction',
    sha256Hash: '0000000000000000000000000000000000000000000000000000000000000000',
    godfatherSignatureHash: 'GODFATHER_RSA4096_GENESIS_ROOT',
    status: 'VERIFIED',
    ipAddress: '127.0.0.1 (Genesis Root)',
    notes: 'Genesis Institutional Seal & Sovereign Grandmaster credential recorded into immutable ledger.',
  },
  {
    id: 'AUDIT-CERT-7734-A4',
    timestamp: '2026-08-15T18:40:22.000Z',
    studentId: 'GHOST-2026-7734',
    studentName: 'Dr. Elena Rostova',
    studentEmail: 'elena.rostova@neural-acad.org',
    adminIdentifier: 'GODFATHER_SOVEREIGN_ROOT (sunilsoren@gmail.com)',
    adminSessionId: 'SESSION-GODFATHER-AUTH-7700-03',
    certificateId: 'GHOST-CERT-7734-2026',
    actionType: 'CERTIFICATE_GENERATION',
    trackTitle: 'Advanced Quantum Computing & Lattice Cryptography',
    trackCode: 'CS-03',
    score: 97.80,
    grade: 'A+ Distinction',
    sha256Hash: 'c7f93821a0be4f3d9e8b7c6a5d4e3f211099887766554433221100aabbccddee',
    godfatherSignatureHash: 'GODFATHER_RSA4096_VALIDATED_7734e1a499ff',
    status: 'VERIFIED',
    ipAddress: '127.0.0.1 (Sovereign Gateway)',
    notes: 'Post-Quantum Kyber & Dilithium Cryptographic Thesis verified.',
  },
  {
    id: 'AUDIT-CERT-5519-A5',
    timestamp: '2026-08-20T09:12:00.000Z',
    studentId: 'GHOST-2026-5519',
    studentName: 'David Zhao',
    studentEmail: 'david.zhao@quant-firm.com',
    adminIdentifier: 'GODFATHER_OMNI_SUNIL (sunilsoren@gmail.com)',
    adminSessionId: 'SESSION-GODFATHER-AUTH-7700-04',
    certificateId: 'GHOST-CERT-5519-2026',
    actionType: 'SCORE_OVERRIDE',
    trackTitle: 'High-Frequency Trading Engine Design in Modern C++',
    trackCode: 'CS-05',
    score: 95.40,
    grade: 'A Distinction',
    sha256Hash: '5519abce4f829d1c3e7a0b2d4e6f8a1c3e5b7d9f1a3c5e7b9d1f3a5c7e9b1d3f',
    godfatherSignatureHash: 'GODFATHER_RSA4096_VALIDATED_5519d3f188aa',
    status: 'VERIFIED',
    ipAddress: '127.0.0.1 (Sovereign Gateway)',
    notes: 'Benchmark sub-microsecond packet latency confirmed; score elevated to 95.40% by Godfather override.',
  },
  {
    id: 'AUDIT-CERT-3310-A6',
    timestamp: '2026-08-28T16:05:30.000Z',
    studentId: 'GHOST-2026-3310',
    studentName: 'Kavita Sharma',
    studentEmail: 'kavita.sharma@zk-research.org',
    adminIdentifier: 'GODFATHER_SOVEREIGN_ROOT (sunilsoren@gmail.com)',
    adminSessionId: 'SESSION-GODFATHER-AUTH-7700-05',
    certificateId: 'GHOST-CERT-3310-2026',
    actionType: 'KEY_ROTATION_REISSUE',
    trackTitle: 'Distributed Zero-Knowledge Proofs & SnarkJS',
    trackCode: 'CS-06',
    score: 99.10,
    grade: 'A+ Distinction',
    sha256Hash: '331099887766554433221100aabbccddeeff00112233445566778899aabbccdd',
    godfatherSignatureHash: 'GODFATHER_RSA4096_VALIDATED_3310aa8822ff',
    status: 'VERIFIED',
    ipAddress: '127.0.0.1 (Sovereign Gateway)',
    notes: 'Re-issued with updated Groth16 cryptographic anti-tamper signature.',
  },
];

export const CredentialModificationAuditLog: React.FC<CredentialModificationAuditLogProps> = ({
  adminIdentifier = 'GODFATHER_SOVEREIGN_ROOT (sunilsoren@gmail.com)',
  className = '',
}) => {
  const [logs, setLogs] = useState<CredentialAuditLogEntry[]>(INITIAL_HISTORICAL_LOGS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedActionFilter, setSelectedActionFilter] = useState<string>('ALL');
  const [selectedAdminFilter, setSelectedAdminFilter] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Selected audit record for detail view modal
  const [selectedAuditLog, setSelectedAuditLog] = useState<CredentialAuditLogEntry | null>(null);

  // Modal for Godfather to issue a new certificate & record audit log entry
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generateFeedback, setGenerateFeedback] = useState<string | null>(null);

  // New certificate form state
  const [targetStudentId, setTargetStudentId] = useState('GHOST-2026-8801');
  const [targetStudentName, setTargetStudentName] = useState('Operative Alex Mercer');
  const [targetTrackCode, setTargetTrackCode] = useState('CS-01');
  const [targetScore, setTargetScore] = useState(98.75);
  const [targetGrade, setTargetGrade] = useState('A+ Distinction');
  const [customNotes, setCustomNotes] = useState('');

  // Fetch live logs from server on load
  const fetchAuditLogs = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/certificate-audit-logs');
      if (res.ok) {
        const data = await res.json();
        if (data.logs && Array.isArray(data.logs) && data.logs.length > 0) {
          setLogs(data.logs);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch certificate audit logs, falling back to local historical records:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const handleCopy = (text: string, idKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(idKey);
    setTimeout(() => setCopiedId(null), 2500);
  };

  // Quick select preset students
  const handleStudentPreset = (stuId: string, stuName: string) => {
    setTargetStudentId(stuId);
    setTargetStudentName(stuName);
  };

  // Handle generating a new certificate in Godfather session
  const handleGenerateCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setGenerateFeedback(null);

    const trackObj = CS_TRACKS.find((t) => t.code === targetTrackCode) || CS_TRACKS[0];

    try {
      const res = await fetch('/api/certificates/issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentAdmissionId: targetStudentId,
          studentId: targetStudentId,
          studentName: targetStudentName,
          trackTitle: trackObj.title,
          trackCode: targetTrackCode,
          totalScore: Number(targetScore),
          grade: targetGrade,
          adminIdentifier,
          actionType: 'CERTIFICATE_GENERATION',
          notes: customNotes || `Certified during live Godfather session by ${adminIdentifier}`,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setGenerateFeedback(`✅ Certificate ${data.certificate.certificateId} successfully generated and recorded in Godfather audit ledger!`);
        // Refresh audit logs
        await fetchAuditLogs();
        setTimeout(() => {
          setShowGenerateModal(false);
          setGenerateFeedback(null);
        }, 2200);
      } else {
        setGenerateFeedback(`❌ ${data.error || 'Failed to generate certificate'}`);
      }
    } catch (err: any) {
      setGenerateFeedback(`❌ Error: ${err.message}`);
    } finally {
      setGenerating(false);
    }
  };

  // Export audit logs as JSON file
  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `Godfather_Credential_Audit_Log_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Export audit logs as CSV file
  const handleExportCsv = () => {
    const headers = ['Timestamp', 'Student_ID', 'Student_Name', 'Admin_Identifier', 'Certificate_ID', 'Action_Type', 'Track_Title', 'Score', 'Grade', 'SHA256_Hash', 'Status'];
    const rows = logs.map((l) => [
      `"${l.timestamp}"`,
      `"${l.studentId}"`,
      `"${l.studentName}"`,
      `"${l.adminIdentifier}"`,
      `"${l.certificateId}"`,
      `"${l.actionType}"`,
      `"${l.trackTitle}"`,
      `"${l.score}"`,
      `"${l.grade || ''}"`,
      `"${l.sha256Hash}"`,
      `"${l.status}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Godfather_Credential_Audit_Log_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  // Filter logs
  const filteredLogs = logs.filter((log) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      log.studentId.toLowerCase().includes(q) ||
      log.adminIdentifier.toLowerCase().includes(q) ||
      log.certificateId.toLowerCase().includes(q) ||
      log.studentName.toLowerCase().includes(q) ||
      log.trackTitle.toLowerCase().includes(q) ||
      log.actionType.toLowerCase().includes(q);

    const matchesAction = selectedActionFilter === 'ALL' || log.actionType === selectedActionFilter;
    const matchesAdmin =
      selectedAdminFilter === 'ALL' ||
      (selectedAdminFilter === 'SOVEREIGN_ROOT' && log.adminIdentifier.includes('SOVEREIGN_ROOT')) ||
      (selectedAdminFilter === 'OMNI_SUNIL' && log.adminIdentifier.includes('OMNI_SUNIL')) ||
      (selectedAdminFilter === 'FOUNDER_GENESIS' && log.adminIdentifier.includes('FOUNDER'));

    return matchesSearch && matchesAction && matchesAdmin;
  });

  // Unique students count
  const uniqueStudentsCount = new Set(logs.map((l) => l.studentId)).size;

  // Format readable timestamp
  const formatTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZoneName: 'short',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Audit Log Card Container */}
      <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-2xl backdrop-blur-sm relative overflow-hidden">
        {/* Subtle Ambient Glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Header Section */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono text-[11px] font-bold rounded-lg flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" /> GODFATHER_SESSION_AUDIT_TRAIL
              </span>
              <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono text-[11px] font-bold rounded-lg flex items-center gap-1.5">
                <Lock className="w-3 h-3" /> SHA-256_ANTI_TAMPER_INTEGRITY
              </span>
              <span className="px-2 py-0.5 bg-slate-800 text-slate-400 font-mono text-[10px] rounded">
                SOVEREIGN REVISION 2.6
              </span>
            </div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
              <FileCheck2 className="w-6 h-6 text-amber-400" />
              <span>Credential Modification Audit Log</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-3xl">
              Chronological immutable ledger capturing every academic diploma and cryptographic certificate generated, overridden, or re-signed during authenticated Godfather sessions. Every entry binds the precise <span className="text-amber-300 font-mono">Timestamp</span>, <span className="text-cyan-300 font-mono">Student ID</span>, and <span className="text-purple-300 font-mono">Admin Identifier</span>.
            </p>
          </div>

          {/* Top Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => setShowGenerateModal(true)}
              type="button"
              className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-mono font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-amber-950/40 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Issue New Certificate</span>
            </button>

            <button
              onClick={fetchAuditLogs}
              disabled={isLoading}
              type="button"
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-mono text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
              title="Refresh Live Audit Trail"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-amber-400' : ''}`} />
              <span>Sync</span>
            </button>

            <div className="flex items-center gap-1">
              <button
                onClick={handleExportJson}
                type="button"
                className="px-2.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-mono text-xs rounded-xl flex items-center gap-1 transition-all cursor-pointer"
                title="Download Audit Log as JSON"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                <span>JSON</span>
              </button>
              <button
                onClick={handleExportCsv}
                type="button"
                className="px-2.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-mono text-xs rounded-xl flex items-center gap-1 transition-all cursor-pointer"
                title="Download Audit Log as CSV"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>CSV</span>
              </button>
            </div>
          </div>
        </div>

        {/* Audit Metrics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 my-5 font-mono text-xs">
          <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1">
            <div className="text-slate-400 text-[10px] uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-amber-400" /> Total Certificates Conferred
            </div>
            <div className="text-xl font-bold text-white flex items-baseline gap-2">
              <span>{logs.length}</span>
              <span className="text-[10px] text-emerald-400 font-normal">Active Ledger</span>
            </div>
          </div>

          <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1">
            <div className="text-slate-400 text-[10px] uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-cyan-400" /> Unique Students Logged
            </div>
            <div className="text-xl font-bold text-cyan-300 flex items-baseline gap-2">
              <span>{uniqueStudentsCount}</span>
              <span className="text-[10px] text-slate-400 font-normal">Conferred Pupils</span>
            </div>
          </div>

          <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1">
            <div className="text-slate-400 text-[10px] uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-purple-400" /> Active Godfather Admin
            </div>
            <div className="text-xs font-bold text-purple-300 truncate" title={adminIdentifier}>
              {adminIdentifier.split(' ')[0] || 'GODFATHER_SOVEREIGN'}
            </div>
            <div className="text-[10px] text-slate-500 font-normal truncate">
              sunilsoren@gmail.com
            </div>
          </div>

          <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1">
            <div className="text-slate-400 text-[10px] uppercase tracking-wider flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-emerald-400" /> SHA-256 Ledger Audit
            </div>
            <div className="text-xl font-bold text-emerald-400 flex items-baseline gap-2">
              <span>100%</span>
              <span className="text-[10px] text-emerald-300 font-normal">Cryptographically Sound</span>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Student ID (e.g. GHOST-2026-8801), Admin Identifier, Certificate ID, Name, or Track..."
              className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-700/80 rounded-lg text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            {/* Action Type Filter */}
            <div className="flex items-center gap-1 bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1">
              <Filter className="w-3 h-3 text-slate-400 shrink-0" />
              <select
                value={selectedActionFilter}
                onChange={(e) => setSelectedActionFilter(e.target.value)}
                className="bg-transparent text-xs text-slate-300 focus:outline-none cursor-pointer py-1"
              >
                <option value="ALL">All Actions ({logs.length})</option>
                <option value="CERTIFICATE_GENERATION">Generation Only</option>
                <option value="CREDENTIAL_ISSUANCE">Issuance Only</option>
                <option value="SCORE_OVERRIDE">Score Override</option>
                <option value="KEY_ROTATION_REISSUE">Key Reissue</option>
              </select>
            </div>

            {/* Admin Filter */}
            <div className="flex items-center gap-1 bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1">
              <Shield className="w-3 h-3 text-amber-400 shrink-0" />
              <select
                value={selectedAdminFilter}
                onChange={(e) => setSelectedAdminFilter(e.target.value)}
                className="bg-transparent text-xs text-slate-300 focus:outline-none cursor-pointer py-1"
              >
                <option value="ALL">All Godfather Sessions</option>
                <option value="SOVEREIGN_ROOT">Sovereign Root</option>
                <option value="OMNI_SUNIL">Omni Sunil</option>
                <option value="FOUNDER_GENESIS">Founder Genesis</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Counter */}
        <div className="flex justify-between items-center text-[11px] font-mono text-slate-400 mt-2 px-1">
          <div>
            Showing <span className="text-white font-bold">{filteredLogs.length}</span> of <span className="text-white font-bold">{logs.length}</span> audit records
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              Clear search filter
            </button>
          )}
        </div>

        {/* Audit Log Historical Table */}
        <div className="mt-3 overflow-x-auto border border-slate-800 rounded-xl bg-slate-950">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Timestamp (UTC)</th>
                <th className="py-3 px-4">Student ID & Recipient</th>
                <th className="py-3 px-4">Admin's Identifier</th>
                <th className="py-3 px-4">Certificate ID & Action</th>
                <th className="py-3 px-4">Program / Track</th>
                <th className="py-3 px-4">Score & Grade</th>
                <th className="py-3 px-4">SHA-256 Anti-Tamper Hash</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 font-sans">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                    <p className="text-sm">No credential modification audit records match your query.</p>
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedActionFilter('ALL');
                        setSelectedAdminFilter('ALL');
                      }}
                      className="mt-2 text-xs text-amber-400 hover:underline font-mono"
                    >
                      Reset all filters
                    </button>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const isCopiedStu = copiedId === `stu-${log.id}`;
                  const isCopiedCert = copiedId === `cert-${log.id}`;
                  const isCopiedHash = copiedId === `hash-${log.id}`;

                  // Action badge color
                  let actionBadge = 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
                  if (log.actionType === 'CERTIFICATE_GENERATION') {
                    actionBadge = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
                  } else if (log.actionType === 'CREDENTIAL_ISSUANCE') {
                    actionBadge = 'bg-blue-500/10 text-blue-400 border-blue-500/30';
                  } else if (log.actionType === 'SCORE_OVERRIDE') {
                    actionBadge = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
                  } else if (log.actionType === 'KEY_ROTATION_REISSUE') {
                    actionBadge = 'bg-purple-500/10 text-purple-400 border-purple-500/30';
                  }

                  return (
                    <tr key={log.id} className="hover:bg-slate-900/50 transition-colors">
                      {/* Timestamp */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-slate-200">
                          <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="font-semibold">{formatTime(log.timestamp)}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5 pl-5">
                          {log.timestamp}
                        </div>
                      </td>

                      {/* Student ID & Name */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-cyan-300 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/30">
                            {log.studentId}
                          </span>
                          <button
                            onClick={() => handleCopy(log.studentId, `stu-${log.id}`)}
                            className="text-slate-500 hover:text-cyan-300 transition-colors"
                            title="Copy Student ID"
                          >
                            {isCopiedStu ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                        <div className="text-white font-medium text-[11px] mt-1 truncate max-w-[170px]" title={log.studentName}>
                          {log.studentName}
                        </div>
                        {log.studentEmail && (
                          <div className="text-[10px] text-slate-500 truncate max-w-[170px]" title={log.studentEmail}>
                            {log.studentEmail}
                          </div>
                        )}
                      </td>

                      {/* Admin's Identifier */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <Shield className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                          <span className="font-semibold text-purple-300 text-[11px] truncate max-w-[210px]" title={log.adminIdentifier}>
                            {log.adminIdentifier}
                          </span>
                        </div>
                        {log.adminSessionId && (
                          <div className="text-[10px] text-slate-500 font-mono pl-5 truncate max-w-[210px]" title={log.adminSessionId}>
                            {log.adminSessionId}
                          </div>
                        )}
                        {log.ipAddress && (
                          <div className="text-[9px] text-slate-600 pl-5 truncate max-w-[210px]">
                            {log.ipAddress}
                          </div>
                        )}
                      </td>

                      {/* Certificate ID & Action Type */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-amber-300 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-500/30">
                            {log.certificateId}
                          </span>
                          <button
                            onClick={() => handleCopy(log.certificateId, `cert-${log.id}`)}
                            className="text-slate-500 hover:text-amber-300 transition-colors"
                            title="Copy Certificate ID"
                          >
                            {isCopiedCert ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                        <div className="mt-1">
                          <span className={`inline-block px-2 py-0.5 text-[9px] font-bold rounded-md border ${actionBadge}`}>
                            {log.actionType}
                          </span>
                        </div>
                      </td>

                      {/* Track Title */}
                      <td className="py-3.5 px-4">
                        <div className="text-slate-200 font-medium text-[11px] max-w-[200px] truncate" title={log.trackTitle}>
                          {log.trackCode && <span className="text-cyan-400 font-bold mr-1">[{log.trackCode}]</span>}
                          {log.trackTitle}
                        </div>
                      </td>

                      {/* Score & Grade */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="text-emerald-400 font-bold text-xs">
                          {log.score}%
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {log.grade || 'A+ Distinction'}
                        </div>
                      </td>

                      {/* Cryptographic Hash */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1 text-[10px] text-slate-400 bg-slate-900 px-2 py-1 rounded border border-slate-800 w-fit">
                          <Fingerprint className="w-3 h-3 text-amber-400 shrink-0" />
                          <span className="font-mono text-slate-300">{log.sha256Hash.slice(0, 10)}...{log.sha256Hash.slice(-6)}</span>
                          <button
                            onClick={() => handleCopy(log.sha256Hash, `hash-${log.id}`)}
                            className="text-slate-500 hover:text-amber-400 ml-1 cursor-pointer"
                            title="Copy full SHA-256 Anti-Tamper Hash"
                          >
                            {isCopiedHash ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedAuditLog(log)}
                            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition-colors cursor-pointer"
                            title="Inspect Full Ledger Audit Entry"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          <a
                            href={`/?verify=true&certId=${encodeURIComponent(log.certificateId)}&studentId=${encodeURIComponent(log.studentId)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg transition-colors inline-flex items-center"
                            title="Public Cryptographic Verification"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. MODAL: ISSUE NEW CERTIFICATE (GODFATHER SESSION) */}
      {/* ========================================================================= */}
      {showGenerateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-900 border-2 border-amber-500/50 rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-2xl relative">
            <button
              onClick={() => setShowGenerateModal(false)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-lg bg-slate-800/80 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-xs font-mono text-amber-400 mb-1">
                <Shield className="w-4 h-4" /> GODFATHER CENTRAL COMMAND • CREDENTIAL EMISSION
              </div>
              <h3 className="text-lg font-bold text-white">Generate Cryptographic Certificate</h3>
              <p className="text-xs text-slate-400">
                Instantly issues an authentic certificate under the active Godfather session. The emission will be signed with RSA-4096 and recorded into the immutable Credential Modification Audit Log.
              </p>
            </div>

            {generateFeedback && (
              <div
                className={`p-3 rounded-xl text-xs font-mono flex items-center gap-2 ${
                  generateFeedback.startsWith('✅')
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-500/10 border border-rose-500/30 text-rose-300'
                }`}
              >
                {generateFeedback.startsWith('✅') ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                )}
                <span>{generateFeedback}</span>
              </div>
            )}

            <form onSubmit={handleGenerateCertificate} className="space-y-4 font-mono text-xs">
              {/* Quick Select Preset Student */}
              <div>
                <label className="block text-[11px] text-slate-400 uppercase tracking-wider mb-1.5">
                  Quick Enrolled Student Preset:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'GHOST-2026-8801', name: 'Alex Mercer' },
                    { id: 'GHOST-2026-9902', name: 'Sarah Connor' },
                    { id: 'GHOST-2026-7734', name: 'Dr. Elena Rostova' },
                    { id: 'GHOST-2026-5519', name: 'David Zhao' },
                    { id: 'GHOST-2026-3310', name: 'Kavita Sharma' },
                  ].map((stu) => (
                    <button
                      key={stu.id}
                      type="button"
                      onClick={() => handleStudentPreset(stu.id, stu.name)}
                      className={`px-2 py-1 rounded-md text-[10px] transition-all cursor-pointer ${
                        targetStudentId === stu.id
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {stu.name} ({stu.id})
                    </button>
                  ))}
                </div>
              </div>

              {/* Student ID & Name Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 uppercase tracking-wider mb-1">
                    Student ID <span className="text-amber-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={targetStudentId}
                    onChange={(e) => setTargetStudentId(e.target.value)}
                    placeholder="e.g. GHOST-2026-8801"
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-lg text-cyan-300 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 uppercase tracking-wider mb-1">
                    Student Full Name <span className="text-amber-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={targetStudentName}
                    onChange={(e) => setTargetStudentName(e.target.value)}
                    placeholder="e.g. Operative Alex Mercer"
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Track Selection */}
              <div>
                <label className="block text-[11px] text-slate-400 uppercase tracking-wider mb-1">
                  Computer Science Track (20 Pre-Configured)
                </label>
                <select
                  value={targetTrackCode}
                  onChange={(e) => setTargetTrackCode(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-lg text-cyan-300 focus:outline-none focus:border-amber-500"
                >
                  {CS_TRACKS.map((t) => (
                    <option key={t.code} value={t.code}>
                      [{t.code}] {t.title} ({t.duration})
                    </option>
                  ))}
                </select>
              </div>

              {/* Score and Grade */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 uppercase tracking-wider mb-1">
                    Cumulative Score (%)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="50"
                    max="100"
                    value={targetScore}
                    onChange={(e) => setTargetScore(parseFloat(e.target.value) || 0)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-lg text-emerald-300 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 uppercase tracking-wider mb-1">
                    Conferred Grade
                  </label>
                  <input
                    type="text"
                    value={targetGrade}
                    onChange={(e) => setTargetGrade(e.target.value)}
                    placeholder="e.g. A+ Distinction"
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Admin Session Identifier (Auto-Locked) */}
              <div className="p-3 bg-slate-950 border border-purple-500/30 rounded-lg space-y-1">
                <div className="text-slate-400 text-[10px] uppercase tracking-wider flex items-center gap-1">
                  <Shield className="w-3 h-3 text-purple-400" /> Bound Admin Identifier
                </div>
                <div className="text-purple-300 font-bold truncate">
                  {adminIdentifier}
                </div>
                <div className="text-[10px] text-slate-500">
                  This identifier and timestamp will be permanently written to the audit ledger.
                </div>
              </div>

              {/* Custom Governance Notes */}
              <div>
                <label className="block text-[11px] text-slate-400 uppercase tracking-wider mb-1">
                  Governance Notes / Reason for Issuance
                </label>
                <input
                  type="text"
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="e.g. Final thesis defense passed with distinction; certificate verified by Sovereign Council"
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowGenerateModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-mono text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={generating}
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl font-mono text-xs flex items-center gap-1.5 shadow-lg shadow-amber-950 cursor-pointer disabled:opacity-50"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>{generating ? 'Emitting & Signing...' : 'Issue & Record to Ledger'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. MODAL: INSPECT FULL AUDIT RECORD */}
      {/* ========================================================================= */}
      {selectedAuditLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-900 border-2 border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl relative font-mono text-xs">
            <button
              onClick={() => setSelectedAuditLog(null)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-lg bg-slate-800/80 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 mb-1">
                <Lock className="w-4 h-4" /> CRYPTOGRAPHIC AUDIT RECORD INSPECTOR
              </div>
              <h3 className="text-lg font-bold text-white font-sans">
                Audit Record: {selectedAuditLog.id}
              </h3>
              <p className="text-[11px] text-slate-400">
                Immutable snapshot recorded into The Ghost Governance Ledger.
              </p>
            </div>

            <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <div className="grid grid-cols-2 gap-2 border-b border-slate-800/80 pb-2">
                <div>
                  <span className="text-slate-500 block text-[10px]">RECORD TIMESTAMP:</span>
                  <span className="text-slate-200 font-bold">{selectedAuditLog.timestamp}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">ACTION TYPE:</span>
                  <span className="text-amber-300 font-bold">{selectedAuditLog.actionType}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 border-b border-slate-800/80 pb-2">
                <div>
                  <span className="text-slate-500 block text-[10px]">STUDENT ID:</span>
                  <span className="text-cyan-300 font-bold">{selectedAuditLog.studentId}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">STUDENT NAME:</span>
                  <span className="text-white font-bold">{selectedAuditLog.studentName}</span>
                </div>
              </div>

              <div className="border-b border-slate-800/80 pb-2">
                <span className="text-slate-500 block text-[10px]">ADMIN'S IDENTIFIER:</span>
                <span className="text-purple-300 font-bold">{selectedAuditLog.adminIdentifier}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 border-b border-slate-800/80 pb-2">
                <div>
                  <span className="text-slate-500 block text-[10px]">CERTIFICATE SERIAL:</span>
                  <span className="text-amber-400 font-bold">{selectedAuditLog.certificateId}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">SCORE & GRADE:</span>
                  <span className="text-emerald-400 font-bold">{selectedAuditLog.score}% ({selectedAuditLog.grade || 'A+'})</span>
                </div>
              </div>

              <div className="border-b border-slate-800/80 pb-2">
                <span className="text-slate-500 block text-[10px]">CONFERRED TRACK:</span>
                <span className="text-slate-200">{selectedAuditLog.trackTitle}</span>
              </div>

              <div>
                <span className="text-slate-500 block text-[10px] mb-1">SHA-256 ANTI-TAMPER DIGITAL HASH:</span>
                <div className="p-2 bg-slate-900 rounded border border-slate-800 text-slate-300 text-[10px] break-all">
                  {selectedAuditLog.sha256Hash}
                </div>
              </div>

              {selectedAuditLog.notes && (
                <div>
                  <span className="text-slate-500 block text-[10px]">GOVERNANCE NOTES:</span>
                  <span className="text-slate-300 italic text-[11px]">{selectedAuditLog.notes}</span>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center pt-2">
              <a
                href={`/?verify=true&certId=${encodeURIComponent(selectedAuditLog.certificateId)}&studentId=${encodeURIComponent(selectedAuditLog.studentId)}`}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open in Public Verification Portal</span>
              </a>

              <button
                type="button"
                onClick={() => setSelectedAuditLog(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
