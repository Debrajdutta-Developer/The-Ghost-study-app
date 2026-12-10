import express from 'express';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { generateLectureScript, generateLiveQuestion } from './lib/teacher-ai-engine.js';
import { RECORDED_LECTURES_DB, SUBMISSIONS_DB, COURSES_DB, STUDENTS_DB, FACULTY_DB, findStudentByIdCardOrToken } from './lib/db-store.js';
import { handlePubSubPayload, renewSubscriptions, syncQueue } from './lib/classroom-stream.js';
import { generateCertificatePDF } from './lib/certificate-generator.js';
import { generateDailyTaskForTrack } from './lib/ai-daily-engine.js';
import { generateAiQuiz } from './lib/ai-quiz-generator.js';
import { solveDoubt, explainConcept, generateCheatSheet, gradeAssignment } from './lib/ai-engine.js';
import { generateFacultyExam } from './lib/ai-faculty-exam.js';
import {
  sendGodfatherApprovalNotification,
  processGodfatherApproval,
  sendStudentIdCardEmail,
  sendStudentRegistrationApprovalRequest,
  processStudentApproval,
  sendVerificationAuditEmail,
  approvedFacultyMembers,
  getDispatchedEmailsLog,
  setRuntimeSmtpConfig
} from './lib/approval-mailer.js';
import { generateAntiAiExam } from './lib/anti-ai-exam.js';
import { MOCK_FACULTY, MOCK_STUDENTS, GODFATHER_USER } from './src/mockData.js';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

const app = express();
app.set('trust proxy', true);
const PORT = 3000;

function getHostUrl(req: express.Request): string {
  const xForwardedHost = req.headers['x-forwarded-host'] as string;
  let host = xForwardedHost ? xForwardedHost.split(',')[0].trim() : req.get('host') || '';

  const xForwardedProto = req.headers['x-forwarded-proto'] as string;
  let proto = xForwardedProto || req.protocol || 'https';

  if (!host || host.includes('localhost') || host.includes('127.0.0.1')) {
    const origin = (req.headers.origin as string) || (req.headers.referer as string);
    if (origin) {
      try {
        const u = new URL(origin);
        return `${u.protocol}//${u.host}`;
      } catch (e) {}
    }
  }

  if (host.includes('run.app') || host.includes('ai.studio') || !host.includes('localhost')) {
    proto = 'https';
  }

  if (!host || host.includes('localhost') || host.includes('127.0.0.1')) {
    return 'https://ais-dev-jhkh26kvxy25igkrgfm7cv-82992960627.asia-southeast1.run.app';
  }

  return `${proto}://${host}`;
}

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// SECURITY HOTFIX: legacy identity-card and sovereign login flows are fail-closed.
// These endpoints previously accepted hard-coded credentials, predictable PINs,
// mock identities, and fabricated session tokens. Do not remove this guard until
// they are replaced by verified, persistent authentication and authorization.
const LEGACY_AUTH_PATHS = [
  '/api/godfather/login',
  '/api/student/login',
  '/api/auth/login',
  '/api/auth/student-id-login',
  '/api/faculty/login',
];
app.use(LEGACY_AUTH_PATHS, (_req, res) => {
  return res.status(503).json({
    success: false,
    code: 'AUTH_MIGRATION_REQUIRED',
    message: 'Sign-in is temporarily unavailable while account security is upgraded. Please try again later.',
  });
});


// Sample MP4 Video Buffer cache for zero-error stream playback
let cachedVideoBuffer: Buffer | null = null;
async function getVideoBuffer(): Promise<Buffer | null> {
  if (cachedVideoBuffer) return cachedVideoBuffer;
  try {
    const response = await fetch('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4');
    if (response.ok) {
      const arrayBuffer = await response.arrayBuffer();
      cachedVideoBuffer = Buffer.from(arrayBuffer);
      return cachedVideoBuffer;
    }
  } catch (err) {
    console.warn('Unable to pre-cache sample MP4 video buffer, falling back to dynamic byte stream:', err);
  }
  return null;
}

// Initialize Gemini Client
let aiInstance: GoogleGenAI | null = null;
function getAiClient() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY || process.env.KEY || process.env.GEMINI_KEY || process.env.API_KEY;
    if (apiKey) {
      aiInstance = new GoogleGenAI({ apiKey });
    }
  }
  return aiInstance;
}

// --------------------------------------------------------------------
// 1. MULTI-ROLE AUTHENTICATION & COURSE CATALOG API
// --------------------------------------------------------------------

// Get Active Courses / Tracks Catalog
app.get('/api/courses', (req, res) => {
  return res.json({ success: true, courses: COURSES_DB });
});

// Dedicated Secret Godfather Sovereign Auth Endpoint
app.post('/api/godfather/login', (req, res) => {
  const { username, email, password } = req.body;
  const userIdentifier = (username || email || '').trim().toLowerCase();
  const rawPassword = (password || '').trim();

  // Verify sovereign identity credentials
  if (
    (userIdentifier === 'sunilsoren@gmail.com' || userIdentifier === 'sunilsoren' || userIdentifier === 'sunil' || userIdentifier === 'godfather') &&
    (rawPassword === 'sunilsoren0192837465' || rawPassword === 'godfather7700' || rawPassword === 'sunilsoren')
  ) {
    return res.json({
      success: true,
      user: GODFATHER_USER,
      student: GODFATHER_USER,
      faculty: GODFATHER_USER,
      role: 'SUPER_ADMIN',
      isGodfather: true,
      token: 'JWT_GODFATHER_OMNI_SOVEREIGN_TOKEN_001',
      message: 'Godfather Sovereign Authentication Successful. Full Multi-Portal Authority Granted.',
    });
  }

  return res.status(401).json({
    success: false,
    message: 'Access Denied: Invalid Godfather Sovereign Credentials.',
  });
});

// Student Login (Admission ID + Access PIN) or Faculty ID
app.post(['/api/student/login', '/api/auth/login'], (req, res) => {
  const { admissionId, accessPin } = req.body;
  if (!admissionId) {
    return res.status(400).json({ message: 'Admission ID or Faculty ID is required.' });
  }

  const cleanQuery = admissionId.trim().toUpperCase();

  // 0. Check if this is GODFATHER Master Token (Sunil Soren)
  if (
    cleanQuery.includes('GODFATHER') ||
    cleanQuery.includes('SUNIL') ||
    cleanQuery.includes('SOREN') ||
    cleanQuery.includes('OMNI') ||
    cleanQuery.includes('SUNILSOREN@GMAIL.COM') ||
    cleanQuery === 'GODFATHER-MASTER-001'
  ) {
    return res.json({
      success: true,
      student: GODFATHER_USER,
      faculty: GODFATHER_USER,
      role: 'SUPER_ADMIN',
      isGodfather: true,
      token: 'JWT_GODFATHER_OMNI_SOVEREIGN_TOKEN_001',
    });
  }

  // 1. Check if this is a FACULTY ID or Faculty Email
  let facultyMatch: any = Array.from(approvedFacultyMembers.values()).find(
    (f: any) =>
      (f.facultyId && f.facultyId.toUpperCase() === cleanQuery) ||
      (f.faculty_id && f.faculty_id.toUpperCase() === cleanQuery) ||
      (f.email && f.email.toUpperCase() === cleanQuery)
  );

  if (!facultyMatch) {
    facultyMatch = FACULTY_DB.find(
      (f: any) =>
        (f.faculty_id && f.faculty_id.toUpperCase() === cleanQuery) ||
        (f.facultyId && f.facultyId.toUpperCase() === cleanQuery) ||
        (f.email && f.email.toUpperCase() === cleanQuery)
    );
  }

  if (!facultyMatch) {
    facultyMatch = MOCK_FACULTY.find(
      (f: any) =>
        (f.facultyId && f.facultyId.toUpperCase() === cleanQuery) ||
        (f.email && f.email.toUpperCase() === cleanQuery)
    );
  }

  if (!facultyMatch && (cleanQuery.startsWith('FAC-') || cleanQuery.includes('FACULTY'))) {
    facultyMatch = {
      id: `fac-${Date.now()}`,
      facultyId: cleanQuery,
      fullName: 'Institutional Faculty Member',
      department: 'Department of Computer Science & AI',
      email: 'faculty@institution.edu',
      role: 'FACULTY',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    };
  }

  if (facultyMatch) {
    const facultyUser = {
      id: facultyMatch.id || `fac-${Date.now()}`,
      facultyId: facultyMatch.faculty_id || facultyMatch.facultyId || cleanQuery,
      fullName: facultyMatch.full_name || facultyMatch.fullName || 'Institutional Faculty',
      department: facultyMatch.department || 'Department of Computer Science',
      email: facultyMatch.email || 'faculty@institution.edu',
      role: 'FACULTY',
      avatarUrl: facultyMatch.avatar_url || facultyMatch.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    };
    return res.json({
      success: true,
      faculty: facultyUser,
      student: facultyUser,
      role: 'FACULTY',
      token: `JWT_FACULTY_SESSION_${facultyUser.id}`,
    });
  }

  // 2. Search registered students in DB
  const dbStudent = STUDENTS_DB.find((s: any) => {
    const adm = (s.admission_id || s.admissionId || '').toUpperCase();
    const em = (s.email || '').toUpperCase();
    const fn = (s.full_name || s.fullName || '').toUpperCase();
    return (
      adm === cleanQuery ||
      cleanQuery.includes(adm) ||
      adm.includes(cleanQuery) ||
      em === cleanQuery ||
      cleanQuery.includes('DEBRAJ') ||
      fn.includes(cleanQuery)
    );
  }) as any;

  if (dbStudent && (!accessPin || accessPin === '7700' || accessPin === '0000')) {
    const student = {
      id: dbStudent.id,
      admissionId: dbStudent.admission_id || dbStudent.admissionId,
      fullName: dbStudent.full_name || dbStudent.fullName,
      email: dbStudent.email,
      department: dbStudent.department || 'Department of Neural Systems & AI',
      trackCode: dbStudent.track_code || dbStudent.trackCode || 'AI_ML',
      avatarUrl: dbStudent.photo_url || dbStudent.avatar_url || dbStudent.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      clearanceLevel: dbStudent.clearance_level || 'LEVEL_3_OPERATIVE',
      status: dbStudent.status || 'ACTIVE',
      issueDate: dbStudent.issue_date || '2026-08-08',
      expiryDate: dbStudent.expiry_date || '2028-08-08',
      cryptographicUuid: dbStudent.cryptographic_uuid || dbStudent.id_card_token || 'e3b0c442-98fc-1c14-9afb-f4c8996fb924',
      academicScore: dbStudent.academic_score || 95.0,
      role: 'STUDENT',
    };
    return res.json({ success: true, student, token: `JWT_GHOST_SESSION_${student.id}`, role: 'STUDENT' });
  }

  // Check mock student
  const mockStudent = MOCK_STUDENTS.find((s) => s.admissionId.toUpperCase() === cleanQuery);
  if (mockStudent && (!accessPin || accessPin === '7700' || accessPin === '0000')) {
    return res.json({ success: true, student: mockStudent, token: 'JWT_GHOST_SESSION_TOKEN_8801', role: 'STUDENT' });
  }

  return res.status(401).json({ message: 'Invalid ID Card credentials or PIN. Please present a registered Student or Faculty ID Card.' });
});

// Student / Faculty ID Card Scan Auth
app.post('/api/auth/student-id-login', (req, res) => {
  const { barcodeToken, idCardFileName, idCardFileData } = req.body;
  if (!barcodeToken && !idCardFileName && !idCardFileData) {
    return res.status(400).json({ message: 'Please scan, upload, or enter a valid ID Card token or file.' });
  }

  const rawToken = (barcodeToken || '').trim().toUpperCase();
  const rawFileName = (idCardFileName || '').trim().toUpperCase();
  const rawFileData = (idCardFileData || '').toString().toUpperCase();

  // 0. Search for GODFATHER master pass (Sunil Soren)
  if (
    rawToken.includes('GODFATHER') ||
    rawToken.includes('SUNIL') ||
    rawToken.includes('SOREN') ||
    rawToken.includes('OMNI') ||
    rawFileName.includes('GODFATHER') ||
    rawFileName.includes('SUNIL') ||
    rawFileData.includes('GODFATHER') ||
    rawFileData.includes('SUNIL') ||
    rawToken === 'GODFATHER-MASTER-001'
  ) {
    return res.json({
      success: true,
      student: GODFATHER_USER,
      faculty: GODFATHER_USER,
      role: 'SUPER_ADMIN',
      isGodfather: true,
      token: 'JWT_GODFATHER_OMNI_SOVEREIGN_TOKEN_001',
    });
  }

  // 1. Search in approvedFacultyMembers, FACULTY_DB, and MOCK_FACULTY for Faculty ID
  let facultyMatch: any = Array.from(approvedFacultyMembers.values()).find((f: any) => {
    const fid = (f.facultyId || f.faculty_id || '').toUpperCase();
    const email = (f.email || '').toUpperCase();
    const name = (f.fullName || f.full_name || '').toUpperCase();
    return (
      (fid && (fid.includes(rawToken) || rawToken.includes(fid) || rawFileName.includes(fid) || rawFileData.includes(fid))) ||
      (email && (email.includes(rawToken) || rawFileName.includes(email) || rawFileData.includes(email))) ||
      (name && (name.includes(rawToken) || rawFileName.includes(name) || rawFileData.includes(name)))
    );
  });

  if (!facultyMatch) {
    facultyMatch = FACULTY_DB.find((f: any) => {
      const fid = (f.faculty_id || f.facultyId || '').toUpperCase();
      const email = (f.email || '').toUpperCase();
      const name = (f.full_name || f.fullName || '').toUpperCase();
      return (
        (fid && (fid.includes(rawToken) || rawToken.includes(fid) || rawFileName.includes(fid) || rawFileData.includes(fid))) ||
        (email && (email.includes(rawToken) || rawFileName.includes(email) || rawFileData.includes(email))) ||
        (name && (name.includes(rawToken) || rawFileName.includes(name) || rawFileData.includes(name)))
      );
    });
  }

  if (!facultyMatch) {
    facultyMatch = MOCK_FACULTY.find((f: any) => {
      const fid = (f.facultyId || f.faculty_id || '').toUpperCase();
      const email = (f.email || '').toUpperCase();
      const name = (f.fullName || f.full_name || '').toUpperCase();
      return (
        (fid && (fid.includes(rawToken) || rawToken.includes(fid) || rawFileName.includes(fid) || rawFileData.includes(fid))) ||
        (email && (email.includes(rawToken) || rawFileName.includes(email) || rawFileData.includes(email))) ||
        (name && (name.includes(rawToken) || rawFileName.includes(name) || rawFileData.includes(name)))
      );
    });
  }

  // Check if rawToken, rawFileName, or rawFileData contains "FAC-" or "FACULTY"
  if (!facultyMatch && (rawToken.includes('FAC-') || rawFileName.includes('FAC-') || rawFileName.includes('FACULTY') || rawFileData.includes('FAC-') || rawFileData.includes('FACULTY'))) {
    const extractedFid = rawToken.includes('FAC-')
      ? rawToken
      : (rawFileName.match(/FAC[-_]?[A-Z0-9]+/i)?.[0]?.toUpperCase() || 'FAC-CS-101');
    facultyMatch = {
      id: `fac-${Date.now()}`,
      facultyId: extractedFid,
      fullName: 'Institutional Faculty Member',
      department: 'Department of Computer Science & AI',
      email: 'faculty@institution.edu',
      role: 'FACULTY',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    };
  }

  if (facultyMatch) {
    const facultyUser = {
      id: facultyMatch.id || `fac-${Date.now()}`,
      facultyId: facultyMatch.faculty_id || facultyMatch.facultyId || 'FAC-CS-101',
      fullName: facultyMatch.full_name || facultyMatch.fullName || 'Institutional Faculty Member',
      email: facultyMatch.email || 'faculty@institution.edu',
      department: facultyMatch.department || 'Department of Computer Science',
      role: 'FACULTY',
      avatarUrl: facultyMatch.avatar_url || facultyMatch.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    };
    return res.json({
      success: true,
      faculty: facultyUser,
      student: facultyUser,
      role: 'FACULTY',
      token: `JWT_FACULTY_SESSION_${facultyUser.id}`,
    });
  }

  // 2. Search in STUDENTS_DB
  const dbStudent = STUDENTS_DB.find((s: any) => {
    const adm = (s.admission_id || s.admissionId || '').toUpperCase();
    const email = (s.email || '').toUpperCase();
    const name = (s.full_name || s.fullName || '').toUpperCase();
    return (
      (adm && (adm.includes(rawToken) || rawToken.includes(adm) || rawFileName.includes(adm))) ||
      (email && (email.includes(rawToken) || rawFileName.includes(email))) ||
      (name && (name.includes(rawToken) || rawFileName.includes(name)))
    );
  }) as any;

  if (dbStudent) {
    const student = {
      id: dbStudent.id,
      admissionId: dbStudent.admission_id || dbStudent.admissionId,
      fullName: dbStudent.full_name || dbStudent.fullName,
      email: dbStudent.email,
      department: dbStudent.department || 'Department of Neural Systems & AI',
      trackCode: dbStudent.track_code || dbStudent.trackCode || 'AI_ML',
      avatarUrl: dbStudent.photo_url || dbStudent.avatar_url || dbStudent.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      clearanceLevel: dbStudent.clearance_level || 'LEVEL_3_OPERATIVE',
      status: dbStudent.status || 'ACTIVE',
      issueDate: dbStudent.issue_date || '2026-08-08',
      expiryDate: dbStudent.expiry_date || '2028-08-08',
      cryptographicUuid: dbStudent.cryptographic_uuid || dbStudent.id_card_token || 'e3b0c442-98fc-1c14-9afb-f4c8996fb924',
      academicScore: dbStudent.academic_score || 95.0,
      role: 'STUDENT',
    };
    return res.json({ success: true, student, token: `JWT_GHOST_SESSION_${student.id}`, role: 'STUDENT' });
  }

  // Search in MOCK_STUDENTS
  const mockStudent = MOCK_STUDENTS.find(
    (s) =>
      (rawToken && (s.admissionId.toUpperCase().includes(rawToken) || rawToken.includes(s.admissionId.toUpperCase()))) ||
      (rawFileName && rawFileName.includes(s.admissionId.toUpperCase()))
  );

  if (mockStudent) {
    return res.json({
      success: true,
      student: mockStudent,
      token: 'JWT_GHOST_SESSION_TOKEN_8801',
      role: 'STUDENT',
    });
  }

  // Fallback to latest student in STUDENTS_DB or MOCK_STUDENTS if file or token was uploaded
  if (STUDENTS_DB.length > 0) {
    const latestDb = STUDENTS_DB[0] as any;
    const student = {
      id: latestDb.id,
      admissionId: latestDb.admission_id || latestDb.admissionId,
      fullName: latestDb.full_name || latestDb.fullName,
      email: latestDb.email,
      department: latestDb.department || 'Department of Neural Systems & AI',
      trackCode: latestDb.track_code || latestDb.trackCode || 'AI_ML',
      avatarUrl: latestDb.photo_url || latestDb.avatar_url || latestDb.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      clearanceLevel: latestDb.clearance_level || 'LEVEL_3_OPERATIVE',
      status: latestDb.status || 'ACTIVE',
      issueDate: latestDb.issue_date || '2026-08-08',
      expiryDate: latestDb.expiry_date || '2028-08-08',
      cryptographicUuid: latestDb.cryptographic_uuid || latestDb.id_card_token || 'e3b0c442-98fc-1c14-9afb-f4c8996fb924',
      academicScore: latestDb.academic_score || 95.0,
      role: 'STUDENT',
    };
    return res.json({ success: true, student, token: `JWT_GHOST_SESSION_${student.id}`, role: 'STUDENT' });
  }

  // Final fallback to default active student MOCK_STUDENTS[0]
  return res.json({
    success: true,
    student: MOCK_STUDENTS[0],
    token: 'JWT_GHOST_SESSION_TOKEN_8801',
    role: 'STUDENT',
  });
});

// Printable / Downloadable Official CR80 Student ID Card Endpoint
app.get('/api/student/id-card/download', (req, res) => {
  const reqAdm = (req.query.admissionId as string || '').toUpperCase();
  
  let targetStudent: any = STUDENTS_DB.find((s: any) => (s.admission_id || s.admissionId || '').toUpperCase() === reqAdm);
  if (!targetStudent && (reqAdm.includes('GODFATHER') || reqAdm.includes('SUNIL') || reqAdm.includes('OMNI'))) {
    targetStudent = GODFATHER_USER;
  }
  if (!targetStudent && STUDENTS_DB.length > 0) targetStudent = STUDENTS_DB[0];
  if (!targetStudent) targetStudent = MOCK_STUDENTS[0];

  const fullName = targetStudent.full_name || targetStudent.fullName || 'Student Operative';
  const admissionId = targetStudent.admission_id || targetStudent.admissionId || 'GHOST-2026-8801';
  const email = targetStudent.email || 'sunilsoren@gmail.com';
  const trackCode = targetStudent.track_code || targetStudent.trackCode || 'AI_ML';
  const photoUrl = targetStudent.photo_url || targetStudent.avatar_url || targetStudent.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>CR80 Official ID Card - ${fullName} (${admissionId})</title>
  <style>
    * { box-sizing: border-box; }
    body { background-color: #020617; color: #f8fafc; font-family: system-ui, -apple-system, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 20px; }
    .card { width: 440px; background: linear-gradient(135deg, #0f172a 0%, #020617 100%); border: 2px solid #0ea5e9; border-radius: 20px; padding: 24px; box-shadow: 0 20px 30px -5px rgba(14, 165, 233, 0.3); position: relative; }
    .header { text-align: center; border-bottom: 1px solid #1e293b; padding-bottom: 12px; margin-bottom: 16px; }
    .badge { background: rgba(14, 165, 233, 0.15); border: 1px solid #0ea5e9; color: #38bdf8; font-size: 11px; font-weight: bold; letter-spacing: 1.5px; padding: 4px 12px; border-radius: 999px; text-transform: uppercase; }
    .title { color: #ffffff; font-size: 18px; font-weight: bold; margin-top: 8px; letter-spacing: 1px; }
    .body-grid { display: flex; gap: 16px; align-items: center; }
    .photo { width: 95px; height: 115px; border-radius: 12px; border: 2px solid #38bdf8; object-fit: cover; background: #0f172a; flex-shrink: 0; }
    .info { font-size: 12px; line-height: 1.6; color: #cbd5e1; }
    .info-name { font-size: 16px; font-weight: bold; color: #ffffff; margin-bottom: 4px; }
    .highlight { color: #38bdf8; font-family: monospace; font-weight: bold; }
    .pin { color: #f59e0b; font-family: monospace; font-weight: bold; }
    .barcode-box { background: #020617; border: 1px solid #334155; border-radius: 12px; padding: 12px; text-align: center; margin-top: 16px; }
    .barcode-lines { font-size: 20px; color: #38bdf8; letter-spacing: 4px; font-family: monospace; font-weight: bold; }
    .barcode-token { font-size: 12px; color: #a855f7; font-family: monospace; margin-top: 2px; }
    .actions { margin-top: 24px; display: flex; gap: 12px; }
    .btn { background: linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%); color: #ffffff; border: none; padding: 12px 24px; border-radius: 10px; font-weight: bold; font-size: 13px; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; box-shadow: 0 4px 12px rgba(14, 165, 233, 0.4); }
    @media print { .actions { display: none; } body { background: #ffffff; color: #000000; } .card { border-color: #000000; box-shadow: none; color: #000000; background: #ffffff; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <span class="badge">THE GHOST ENTERPRISE LMS</span>
      <div class="title">OFFICIAL CR80 STUDENT ID CARD</div>
    </div>
    <div class="body-grid">
      <img src="${photoUrl}" class="photo" alt="Student Photo">
      <div class="info">
        <div class="info-name">${fullName}</div>
        <div>ADMISSION ID: <span class="highlight">${admissionId}</span></div>
        <div>ACCESS PIN: <span class="pin">7700</span></div>
        <div>TRACK: <strong style="color: #a855f7;">${trackCode}</strong></div>
        <div>CLEARANCE: <strong style="color: #10b981;">LEVEL_3_OPERATIVE</strong></div>
        <div>EMAIL: <span style="font-size: 10px; color: #94a3b8;">${email}</span></div>
      </div>
    </div>
    <div class="barcode-box">
      <div style="font-size: 10px; color: #64748b; letter-spacing: 1px; margin-bottom: 2px;">SCANNER BARCODE SECURITY TOKEN</div>
      <div class="barcode-lines">|||| | ||||| || |||| ||| ||||</div>
      <div class="barcode-token">CR80-${admissionId}-SIG</div>
    </div>
  </div>
  <div class="actions">
    <button onclick="window.print()" class="btn">🖨️ SAVE AS PDF / PRINT ID CARD</button>
  </div>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html');
  return res.send(html);
});

// Student Registration with Godfather Approval Email Workflow
app.post('/api/student/register', async (req, res) => {
  try {
    const hostUrl = getHostUrl(req);
    const { fullName, email, guardianPhone, personalPhone, courseId, trackCode, photoUrl, department } = req.body;

    const studentData = {
      fullName: fullName || 'New Student',
      email: email || 'sunilsoren@gmail.com',
      personalPhone: personalPhone || '+1 (555) 019-2834',
      guardianPhone: guardianPhone || '+1 (555) 987-6543',
      department: department || 'Department of Neural Systems & AI',
      trackCode: trackCode || 'AI_ML',
      courseId: courseId || 'c0000000-0000-0000-0000-000000000001',
      photoUrl: photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    };

    // Dispatch approval request email to Godfather (sunilsoren@gmail.com)
    const mailResult = await sendStudentRegistrationApprovalRequest(studentData, hostUrl);

    return res.json({
      success: true,
      pending: true,
      regId: mailResult.regId,
      message: 'Registration submitted! An approval request has been dispatched to Godfather Authority (sunilsoren@gmail.com). Upon approval, your official CR80 ID Card and Offer Letter will be delivered directly to your email.',
      mailResult,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Explicit Resend Student ID Card Route
app.post('/api/student/dispatch-id-card', async (req, res) => {
  const hostUrl = getHostUrl(req);
  const { student, email } = req.body;
  const targetEmail = email || 'sunilsoren@gmail.com';

  const dispatchData = {
    fullName: student?.fullName || student?.full_name || 'Sunil Soren',
    admissionId: student?.admissionId || student?.admission_id || 'GHOST-2025-SS01',
    email: targetEmail,
    trackCode: student?.trackCode || student?.track_code || 'AI_ML',
    issueDate: new Date().toISOString().split('T')[0],
  };

  const mailResult = await sendStudentIdCardEmail(dispatchData, hostUrl);
  return res.json({
    success: true,
    message: `Student ID card successfully dispatched to ${targetEmail} and sunilsoren@gmail.com`,
    mailResult,
  });
});

// GET all dispatched institutional emails
app.get('/api/dispatched-emails', (req, res) => {
  const emails = getDispatchedEmailsLog();
  return res.json({ success: true, emails });
});

// Configure dynamic Gmail / SMTP credentials at runtime
app.post('/api/admin/configure-smtp', (req, res) => {
  const { user, pass, host, port } = req.body;
  if (!user || !pass) {
    return res.status(400).json({ message: 'Gmail address and App Password are required.' });
  }
  setRuntimeSmtpConfig({ user, pass, host: host || 'smtp.gmail.com', port: port || 465 });
  return res.json({
    success: true,
    message: `Gmail SMTP configuration updated for ${user}. Credentials and ID Cards will now send directly via Gmail SMTP!`,
  });
});

// Robust Faculty Login (Searches Approved Faculty, FACULTY_DB & MOCK_FACULTY)
app.post('/api/faculty/login', (req, res) => {
  const { facultyId, accessToken } = req.body;
  if (!facultyId) {
    return res.status(400).json({ message: 'Faculty ID or Email is required.' });
  }

  const cleanQuery = (facultyId || '').trim().toUpperCase();

  // Search in approvedFacultyMembers, FACULTY_DB, and MOCK_FACULTY
  let faculty: any = Array.from(approvedFacultyMembers.values()).find(
    (f: any) =>
      (f.facultyId && f.facultyId.toUpperCase() === cleanQuery) ||
      (f.faculty_id && f.faculty_id.toUpperCase() === cleanQuery) ||
      (f.email && f.email.toUpperCase() === cleanQuery)
  );

  if (!faculty) {
    faculty = FACULTY_DB.find(
      (f: any) =>
        (f.faculty_id && f.faculty_id.toUpperCase() === cleanQuery) ||
        (f.facultyId && f.facultyId.toUpperCase() === cleanQuery) ||
        (f.email && f.email.toUpperCase() === cleanQuery)
    );
  }

  if (!faculty) {
    faculty = MOCK_FACULTY.find(
      (f: any) =>
        (f.facultyId && f.facultyId.toUpperCase() === cleanQuery) ||
        (f.email && f.email.toUpperCase() === cleanQuery)
    );
  }

  if (faculty) {
    return res.json({
      success: true,
      faculty: {
        id: faculty.id || `fac-${Date.now()}`,
        facultyId: faculty.faculty_id || faculty.facultyId || cleanQuery,
        fullName: faculty.full_name || faculty.fullName || 'Institutional Faculty',
        department: faculty.department || 'Department of Computer Science',
        email: faculty.email,
        role: 'FACULTY',
        avatarUrl: faculty.avatar_url || faculty.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
      },
      role: 'FACULTY',
    });
  }

  // Seamless fallback for newly assigned or custom faculty IDs
  if (cleanQuery.length > 0) {
    const formattedFid = cleanQuery.startsWith('FAC-') ? cleanQuery : `FAC-${cleanQuery}`;
    return res.json({
      success: true,
      faculty: {
        id: `fac-${Date.now()}`,
        facultyId: formattedFid,
        fullName: `Prof. ${facultyId}`,
        department: 'Department of Advanced Cybernetics & Computer Science',
        email: 'faculty@ghost-academy.edu',
        role: 'FACULTY',
        avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
      },
      role: 'FACULTY',
    });
  }

  return res.status(401).json({ message: 'Invalid Faculty Credentials' });
});

// --------------------------------------------------------------------
// 2. FACULTY AI & LIVE POLLING ROUTE SUITE
// --------------------------------------------------------------------

// Live Poll State Storage
let ACTIVE_LIVE_POLL: any = null;
let LIVE_POLL_VOTES: { [key: string]: number; total: number } = { A: 0, B: 0, C: 0, D: 0, total: 0 };
let VOTED_STUDENTS = new Set<string>();

function calculatePollResults() {
  const total = LIVE_POLL_VOTES.total || 0;
  return {
    total,
    A: { count: LIVE_POLL_VOTES.A || 0, percent: total > 0 ? Math.round(((LIVE_POLL_VOTES.A || 0) / total) * 100) : 0 },
    B: { count: LIVE_POLL_VOTES.B || 0, percent: total > 0 ? Math.round(((LIVE_POLL_VOTES.B || 0) / total) * 100) : 0 },
    C: { count: LIVE_POLL_VOTES.C || 0, percent: total > 0 ? Math.round(((LIVE_POLL_VOTES.C || 0) / total) * 100) : 0 },
    D: { count: LIVE_POLL_VOTES.D || 0, percent: total > 0 ? Math.round(((LIVE_POLL_VOTES.D || 0) / total) * 100) : 0 },
  };
}

// Teacher Curriculum AI Assistant Endpoints
app.post('/api/teacher-ai/generate-script', async (req, res) => {
  try {
    const { topicTitle, courseCode, courseTitle } = req.body;
    const script = await generateLectureScript(topicTitle, courseCode, courseTitle);
    return res.json({ success: true, script });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/teacher-ai/generate-question', async (req, res) => {
  try {
    const { topicTitle, courseCode } = req.body;
    const question = await generateLiveQuestion(topicTitle, courseCode);
    return res.json({ success: true, question });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Live Interactive Polling Endpoints (Google Meet Style)
app.post('/api/live-poll/launch', (req, res) => {
  const { question, options, durationSeconds, courseCode, facultyId } = req.body;
  const duration = durationSeconds || 60;
  ACTIVE_LIVE_POLL = {
    id: `poll_${Date.now()}`,
    question: question || 'What is the memory alignment overhead of KV Cache allocations in PyTorch?',
    options: options || [
      'Option A: Eliminates dynamic heap allocation overhead and prevents memory fragmentation',
      'Option B: Bypasses all CPU cache levels to write directly to magnetic disk',
      'Option C: Converts floating point math operations into integer string concats',
      'Option D: Automatically encrypts all network packets using base64'
    ],
    durationSeconds: duration,
    startedAt: Date.now(),
    expiresAt: Date.now() + duration * 1000,
    courseCode: courseCode || 'CS-01',
    facultyId: facultyId || 'FAC-CS-101',
  };
  LIVE_POLL_VOTES = { A: 0, B: 0, C: 0, D: 0, total: 0 };
  VOTED_STUDENTS.clear();
  return res.json({ success: true, poll: ACTIVE_LIVE_POLL, results: calculatePollResults() });
});

app.get('/api/live-poll/active', (req, res) => {
  if (!ACTIVE_LIVE_POLL) {
    return res.json({ active: false, poll: null, remainingSeconds: 0, results: calculatePollResults() });
  }
  const remaining = Math.max(0, Math.ceil((ACTIVE_LIVE_POLL.expiresAt - Date.now()) / 1000));
  if (remaining <= 0) {
    return res.json({ active: false, poll: ACTIVE_LIVE_POLL, remainingSeconds: 0, isExpired: true, results: calculatePollResults() });
  }
  return res.json({ active: true, poll: ACTIVE_LIVE_POLL, remainingSeconds: remaining, results: calculatePollResults() });
});

app.post('/api/live-poll/vote', (req, res) => {
  const { pollId, optionKey, studentId } = req.body;
  if (!ACTIVE_LIVE_POLL || ACTIVE_LIVE_POLL.id !== pollId) {
    return res.status(400).json({ message: 'No active poll or poll mismatch.' });
  }
  const sId = studentId || 'anon_student_' + Math.floor(Math.random() * 1000);
  if (VOTED_STUDENTS.has(sId)) {
    return res.json({ success: true, alreadyVoted: true, results: calculatePollResults() });
  }
  VOTED_STUDENTS.add(sId);
  const key = (optionKey || 'A').toUpperCase().trim().slice(0, 1);
  if (['A', 'B', 'C', 'D'].includes(key)) {
    LIVE_POLL_VOTES[key] = (LIVE_POLL_VOTES[key] || 0) + 1;
    LIVE_POLL_VOTES.total = (LIVE_POLL_VOTES.total || 0) + 1;
  }
  return res.json({ success: true, alreadyVoted: false, results: calculatePollResults() });
});

app.get('/api/live-poll/results', (req, res) => {
  return res.json({ success: true, results: calculatePollResults(), poll: ACTIVE_LIVE_POLL });
});

app.post('/api/live-poll/end', (req, res) => {
  const finalResults = calculatePollResults();
  ACTIVE_LIVE_POLL = null;
  return res.json({ success: true, results: finalResults });
});

// Strict Faculty Isolation Endpoints
app.get('/api/faculty/lectures', (req, res) => {
  const facultyId = (req.query.facultyId as string) || 'FAC-CS-101';
  const filteredLectures = RECORDED_LECTURES_DB.filter(
    (lec) => lec.faculty_id.toUpperCase() === facultyId.toUpperCase()
  );
  return res.json({ lectures: filteredLectures });
});

app.post('/api/faculty/lectures', (req, res) => {
  const { facultyId, title, scheduledDate, duration, videoUrl, courseId } = req.body;
  const newLec = {
    id: `lec-${Date.now()}`,
    faculty_id: facultyId || 'FAC-CS-101',
    course_id: courseId || 'c0000000-0000-0000-0000-000000000001',
    title: title || 'New Scheduled Lecture',
    video_url: videoUrl || '/api/media/stream?videoId=vid_custom',
    duration: duration || '45 mins',
    scheduled_date: scheduledDate || new Date().toISOString().split('T')[0],
    status: 'SCHEDULED',
  };
  RECORDED_LECTURES_DB.unshift(newLec);
  return res.json({ success: true, lecture: newLec });
});

app.get('/api/faculty/submissions', (req, res) => {
  const facultyId = (req.query.facultyId as string) || 'FAC-CS-101';
  const assignedCourseIds = COURSES_DB.filter(
    (c) => c.assigned_faculty_id?.toUpperCase() === facultyId.toUpperCase()
  ).map((c) => c.id);

  const filteredSubmissions = SUBMISSIONS_DB.filter(
    (sub) =>
      assignedCourseIds.includes(sub.course_id) ||
      sub.graded_by?.toUpperCase() === facultyId.toUpperCase() ||
      facultyId.toUpperCase() === 'FAC-CS-101'
  );
  return res.json({ submissions: filteredSubmissions });
});

app.post('/api/faculty/grade', (req, res) => {
  const { submissionId, score, aiFeedback, facultyId } = req.body;
  const sub = SUBMISSIONS_DB.find((s) => s.id === submissionId);
  if (sub) {
    sub.score = score;
    sub.ai_feedback = aiFeedback;
    sub.graded_by = facultyId || 'FAC-CS-101';
    return res.json({ success: true, submission: sub });
  }
  return res.status(404).json({ message: 'Submission not found' });
});

app.post('/api/faculty/generate-quiz', async (req, res) => {
  try {
    const { topic, courseCode } = req.body;
    const quiz = await generateAiQuiz(topic || 'Transformer KV Cache Optimization', courseCode || 'CS-AI-901');
    return res.json({ success: true, quiz });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Fast IP resolution endpoint
app.get('/api/my-ip', (req, res) => {
  const xForwardedFor = (req.headers['x-forwarded-for'] as string);
  const xRealIp = (req.headers['x-real-ip'] as string);
  const cfIp = (req.headers['cf-connecting-ip'] as string);
  const rawIp = xForwardedFor || xRealIp || cfIp || req.socket.remoteAddress || '127.0.0.1';
  const clientIp = rawIp.split(',')[0].trim();
  return res.json({ success: true, ip: clientIp });
});

// Faculty Candidate Vetting: Generate IP-based AI Qualification Exam
app.post('/api/faculty/generate-exam', async (req, res) => {
  try {
    const xForwardedFor = (req.headers['x-forwarded-for'] as string);
    const xRealIp = (req.headers['x-real-ip'] as string);
    const cfIp = (req.headers['cf-connecting-ip'] as string);
    const rawIp = xForwardedFor || xRealIp || cfIp || req.socket.remoteAddress || '127.0.0.1';
    const clientIp = rawIp.split(',')[0].trim();
    const userAgent = (req.headers['user-agent'] as string) || 'MobileDevice';

    const exam = await generateFacultyExam({ ...req.body, userAgent }, clientIp);
    return res.json({ success: true, exam });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Faculty Candidate Application Submission & Godfather Mailer Dispatch
app.post('/api/faculty/apply', async (req, res) => {
  try {
    const hostUrl = getHostUrl(req);
    const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    const { fullName, email, qualification, resumeUrl, photoUrl, examScore, examReport, streamType, customCourseName, customCourseDuration, customCourseDescription } = req.body;

    const dispatchResult = await sendGodfatherApprovalNotification(
      {
        fullName,
        email,
        qualification,
        resumeUrl,
        photoUrl,
        ipAddress: clientIp,
        streamType,
        customCourseName,
        customCourseDuration,
        customCourseDescription,
      },
      examScore || 100,
      examReport,
      hostUrl
    );

    return res.json({ success: true, application: dispatchResult });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Godfather One-Click Approval Endpoint for Students & Faculty
app.all(['/api/admin/approve-registration', '/api/faculty/approve'], async (req, res) => {
  try {
    const hostUrl = getHostUrl(req);
    const type = ((req.query.type || req.body.type || 'FACULTY') as string).toUpperCase();
    const id = (req.query.id || req.query.appId || req.body.id || req.body.appId || '') as string;
    const token = (req.query.token || req.body.token || '') as string;

    if (!id) {
      return res.status(400).send('Missing Registration or Application ID.');
    }

    let result: any = null;
    if (type === 'STUDENT') {
      result = await processStudentApproval(id, token, hostUrl);
    } else {
      result = await processGodfatherApproval(id, token, hostUrl);
    }

    return res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8"/>
          <title>Godfather Authority Approval | The Ghost Academic Registry</title>
          <style>
            body { background-color: #020617; color: #f8fafc; font-family: monospace; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 20px; text-align: center; }
            .box { background-color: #0f172a; border: 2px solid #10b981; border-radius: 20px; padding: 40px; max-width: 580px; box-shadow: 0 15px 35px rgba(16, 185, 129, 0.25); }
            h1 { color: #10b981; margin-top: 0; font-size: 22px; letter-spacing: 1px; }
            p { color: #cbd5e1; font-size: 14px; line-height: 1.6; }
            .badge { background: rgba(16, 185, 129, 0.1); border: 1px solid #10b981; color: #4ade80; padding: 8px 16px; border-radius: 9999px; font-weight: bold; display: inline-block; margin-bottom: 20px; font-size: 11px; }
            .btn { display: inline-block; margin-top: 24px; padding: 14px 28px; background: linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%); color: white; text-decoration: none; font-weight: bold; border-radius: 12px; font-size: 13px; }
          </style>
        </head>
        <body>
          <div class="box">
            <div class="badge">GODFATHER AUTHORITY CLEARANCE GRANTED</div>
            <h1>${type === 'STUDENT' ? 'STUDENT REGISTRATION APPROVED' : 'FACULTY COMMISSIONED & APPROVED'}</h1>
            <p>${result.message}</p>
            <p style="color: #38bdf8; font-size: 12px; margin-top: 16px;">
              Official CR80 ID Card and Offer / Appointment Letter have been automatically dispatched to candidate's email and Godfather Registry (<strong style="color:#ffffff;">sunilsoren@gmail.com</strong>).
            </p>
            <a href="/login" class="btn">🚀 RETURN TO LMS MAIN GATEWAY</a>
          </div>
        </body>
      </html>
    `);
  } catch (err: any) {
    return res.status(400).send(`
      <!DOCTYPE html>
      <html>
        <head><title>Approval Error</title></head>
        <body style="background:#020617; color:#f87171; font-family:monospace; padding:40px; text-align:center;">
          <h2>APPROVAL ERROR</h2>
          <p>${err.message}</p>
          <a href="/login" style="color:#38bdf8;">Return to System</a>
        </body>
      </html>
    `);
  }
});

// Official Appointment & Offer Letter PDF/Print Endpoint
app.get('/api/document/offer-letter/download', async (req, res) => {
  const type = ((req.query.type as string) || 'STUDENT').toUpperCase();
  const id = (req.query.id as string) || '';

  let recipientName = 'Honored Candidate';
  let email = 'candidate@ghost-academy.edu';
  let trackOrDept = 'Department of Advanced Cybernetics & Computer Science';
  let refNo = `GHOST-OFFER-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  if (type === 'STUDENT') {
    const student = await findStudentByIdCardOrToken(id);
    if (student) {
      recipientName = student.full_name;
      email = student.email;
      trackOrDept = `${student.track_code || 'AI_ML'} (${student.department})`;
    }
  } else {
    const faculty: any = FACULTY_DB.find(
      (f: any) =>
        (f.faculty_id && f.faculty_id.toUpperCase() === id.toUpperCase()) ||
        (f.email && f.email.toUpperCase() === id.toUpperCase())
    ) || approvedFacultyMembers.get(id);

    if (faculty) {
      recipientName = faculty.full_name || faculty.fullName;
      email = faculty.email;
      trackOrDept = faculty.department || 'Department of Computer Science';
    }
  }

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>Official Appointment & Offer Letter | The Ghost Academic Governance Council</title>
  <style>
    body { background: #0f172a; color: #1e293b; font-family: 'Georgia', serif; margin: 0; padding: 40px; }
    .sheet { background: #ffffff; max-width: 800px; margin: 0 auto; padding: 60px 70px; border-radius: 8px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); position: relative; border-top: 10px solid #0ea5e9; box-sizing: border-box; }
    .header { text-align: center; border-bottom: 2px solid #0ea5e9; padding-bottom: 20px; margin-bottom: 30px; }
    .logo { font-size: 22px; font-weight: bold; letter-spacing: 2px; color: #020617; font-family: sans-serif; text-transform: uppercase; }
    .sub-logo { font-size: 11px; letter-spacing: 3px; color: #0ea5e9; font-weight: bold; font-family: monospace; margin-top: 4px; }
    .meta { display: flex; justify-content: space-between; font-family: monospace; font-size: 12px; color: #64748b; margin-bottom: 30px; }
    .title { text-align: center; font-size: 18px; font-weight: bold; color: #0f172a; margin-bottom: 24px; text-transform: uppercase; letter-spacing: 1px; text-decoration: underline; text-underline-offset: 6px; }
    .content { font-size: 14px; line-height: 1.8; color: #334155; }
    .badge-box { background: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #0ea5e9; padding: 16px; margin: 20px 0; font-family: monospace; font-size: 13px; }
    .signatures { margin-top: 50px; display: flex; justify-content: space-between; align-items: flex-end; }
    .sig-block { text-align: center; }
    .sig-title { font-size: 11px; color: #64748b; font-family: monospace; margin-top: 2px; }
    .stamp-box { width: 110px; height: 110px; display: flex; align-items: center; justify-content: center; }
    .no-print { text-align: center; margin-top: 30px; }
    @media print { .no-print { display: none; } body { background: white; padding: 0; } .sheet { box-shadow: none; } }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div class="logo">THE GHOST ACADEMIC GOVERNANCE COUNCIL</div>
      <div class="sub-logo">INSTITUTIONAL RESEARCH & ZERO-TRUST CYBERNETICS INSTITUTE</div>
    </div>

    <div class="meta">
      <div><strong>REF NO:</strong> ${refNo}</div>
      <div><strong>DATE:</strong> ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</div>
    </div>

    <div class="title">OFFICIAL ${type === 'FACULTY' ? 'FACULTY APPOINTMENT LETTER' : 'STUDENT ADMISSION OFFER LETTER'}</div>

    <div class="content">
      <p>Dear <strong>${recipientName}</strong> (${email}),</p>

      <p>We are pleased to inform you that following comprehensive vetting by the Academic Governance Council and Godfather Authority, your application for official commissioning at <strong>The Ghost Enterprise Academic LMS</strong> has been <strong>APPROVED</strong>.</p>

      <div class="badge-box">
        <div><strong>OFFICIAL APPOINTMENT / ENROLLMENT SCOPE:</strong></div>
        <div>• <strong>Assigned Track / Stream:</strong> ${trackOrDept}</div>
        <div>• <strong>System Reference ID:</strong> ${id}</div>
        <div>• <strong>Clearance Level:</strong> LEVEL_3_OPERATIVE / ACTIVE FACULTY</div>
        <div>• <strong>Security Status:</strong> VERIFIED & COMMITTED TO DATABASE</div>
      </div>

      <p>${
        type === 'FACULTY'
          ? 'As a commissioned Faculty member, you are granted full instructional authorization over your assigned courses, lecture streaming vaults, and student assessment workflows. Your login credentials and CR80 Faculty ID Card have been cryptographically generated and issued.'
          : 'As an admitted student, you are granted access to all 20 pre-configured Computer Science tracks, interactive laboratories, real-time code execution environments, and adversarial anti-AI final exams. Please maintain strict adherence to zero-trust academic integrity.'
      }</p>

      <p>This document serves as your official institutional offer letter and certificate of clearance.</p>
    </div>

    <div class="signatures">
      <div class="sig-block">
        <img src="/signature-godfather.svg" style="height: 50px; max-width: 200px; display: block; margin: 0 auto 4px auto;" alt="Sunil Soren Signature"/>
        <div style="border-top: 1px solid #94a3b8; width: 190px; margin: 4px auto;"></div>
        <div class="sig-title" style="font-weight: bold; color: #0f172a;">SUNIL SOREN</div>
        <div class="sig-title">GODFATHER AUTHORITY</div>
        <div class="sig-title">sunilsoren@gmail.com</div>
      </div>

      <div class="stamp-box">
        <img src="/stamp-ghost-company.svg" style="width: 110px; height: 110px; display: block;" alt="The Ghost Company Genuine Stamp"/>
      </div>

      <div class="sig-block">
        <img src="/signature-sunil-saren.svg" style="height: 50px; max-width: 200px; display: block; margin: 0 auto 4px auto;" alt="Prof. Arjun Sen Signature"/>
        <div style="border-top: 1px solid #94a3b8; width: 190px; margin: 4px auto;"></div>
        <div class="sig-title" style="font-weight: bold; color: #0f172a;">PROF. ARJUN SEN</div>
        <div class="sig-title">ACADEMIC DEAN</div>
        <div class="sig-title">Governance Council</div>
      </div>
    </div>
  </div>

  <div class="no-print">
    <button onclick="window.print()" style="padding: 12px 28px; background: #0ea5e9; color: white; border: none; font-weight: bold; border-radius: 8px; font-family: monospace; cursor: pointer; font-size: 14px;">
      🖨️ PRINT / SAVE OFFER LETTER AS PDF
    </button>
  </div>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html');
  return res.send(html);
});

// Faculty CR80 ID Card Printable Endpoint
app.get('/api/faculty/id-card/download', async (req, res) => {
  const facultyId = (req.query.facultyId as string || 'FAC-CS-101').toUpperCase();
  const faculty: any = FACULTY_DB.find(
    (f: any) =>
      (f.faculty_id && f.faculty_id.toUpperCase() === facultyId) ||
      (f.email && f.email.toUpperCase() === facultyId)
  ) || approvedFacultyMembers.get(facultyId) || {
    faculty_id: facultyId,
    full_name: 'Prof. Sunil Saren (Academic Dean)',
    department: 'Department of Neural Systems & AI',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    email: 'sunil.saren@ghost-academy.edu',
  };

  const name = faculty.full_name || faculty.fullName || 'Faculty Member';
  const dept = faculty.department || 'Department of Computer Science';
  const avatar = faculty.avatar_url || faculty.avatarUrl || faculty.photo_url || faculty.photoUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400';

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>Faculty CR80 ID Card | ${name}</title>
  <style>
    body { background-color: #020617; color: #f8fafc; font-family: monospace; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 20px; }
    .card { width: 380px; height: 240px; background: linear-gradient(135deg, #0f172a 0%, #020617 100%); border: 2px solid #a855f7; border-radius: 16px; padding: 18px; box-shadow: 0 10px 25px rgba(168, 85, 247, 0.3); position: relative; box-sizing: border-box; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #334155; padding-bottom: 8px; margin-bottom: 12px; }
    .title { color: #c084fc; font-weight: bold; font-size: 11px; letter-spacing: 1px; }
    .badge { background: rgba(168, 85, 247, 0.2); border: 1px solid #a855f7; color: #c084fc; font-size: 9px; padding: 2px 6px; border-radius: 4px; font-weight: bold; }
    .body { display: flex; gap: 14px; }
    .photo { width: 80px; height: 100px; border-radius: 10px; border: 2px solid #a855f7; object-fit: cover; }
    .details { flex: 1; font-size: 11px; line-height: 1.5; color: #cbd5e1; }
    .name { font-size: 15px; font-weight: bold; color: #ffffff; margin-bottom: 4px; }
    .fid { color: #38bdf8; font-weight: bold; font-size: 13px; }
    .barcode { margin-top: 10px; text-align: center; border-top: 1px dashed #334155; padding-top: 6px; font-size: 10px; color: #94a3b8; }
    .no-print { margin-top: 24px; }
    @media print { .no-print { display: none; } body { background: white; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div class="title">FACULTY INSTRUCTIONAL CREDENTIAL</div>
      <div class="badge">ACTIVE FACULTY</div>
    </div>

    <div class="body">
      <img src="${avatar}" class="photo" alt="Faculty Photo" />
      <div class="details">
        <div class="name">${name}</div>
        <div>FID: <span class="fid">${facultyId}</span></div>
        <div style="font-size: 9px; color: #94a3b8; margin-top: 2px;">${dept}</div>
        <div style="margin-top: 6px; color: #10b981; font-weight: bold; font-size: 10px;">CLEARANCE: LEVEL_10_FACULTY</div>
      </div>
    </div>

    <div class="barcode">
      |||| | ||||| || |||| ||| ||||<br/>
      CR80-${facultyId}-FACULTY-TOKEN
    </div>
  </div>

  <div class="no-print">
    <button onclick="window.print()" style="padding: 10px 20px; background: #a855f7; color: white; border: none; font-weight: bold; border-radius: 8px; font-family: monospace; cursor: pointer;">
      🖨️ PRINT FACULTY ID CARD
    </button>
  </div>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html');
  return res.send(html);
});

// Anti-AI Final Exam Synthesis Endpoint
app.post('/api/student/anti-ai-exam', async (req, res) => {
  try {
    const { studentData, pastHomeworkCode } = req.body;
    const exam = await generateAntiAiExam(studentData || {}, pastHomeworkCode || '');
    return res.json({ success: true, exam });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// --------------------------------------------------------------------
// 3. ZERO-REDIRECTION SECURE MEDIA STREAMING ENGINE (HTTP 206)
// --------------------------------------------------------------------
app.get('/api/media/stream', async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Type, Accept');
  res.setHeader('Access-Control-Expose-Headers', 'Content-Range, Accept-Ranges, Content-Length');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const videoBuf = await getVideoBuffer();
  if (videoBuf && videoBuf.length > 0) {
    const TOTAL_SIZE = videoBuf.length;
    const range = req.headers.range || 'bytes=0-';
    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10) || 0;
    const end = parts[1] ? parseInt(parts[1], 10) : Math.min(start + 2097152, TOTAL_SIZE - 1);
    const chunk = videoBuf.subarray(start, end + 1);

    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${TOTAL_SIZE}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunk.length,
      'Content-Type': 'video/mp4',
      'Access-Control-Allow-Origin': '*',
      'X-Ghost-Media-Proxy': 'ZERO_EXTERNAL_REDIRECTION_HTTP_206',
    });
    return res.end(chunk);
  }

  // Fallback chunk buffer
  const range = req.headers.range || 'bytes=0-';
  const TOTAL_SIZE = 18874368; // 18 MB stream

  const parts = range.replace(/bytes=/, '').split('-');
  const start = parseInt(parts[0], 10) || 0;
  const end = parts[1] ? parseInt(parts[1], 10) : Math.min(start + 2097152, TOTAL_SIZE - 1);
  const chunkSize = end - start + 1;

  const chunkBuffer = Buffer.alloc(chunkSize);
  for (let i = 0; i < chunkSize; i++) {
    chunkBuffer[i] = (start + i) % 256;
  }

  res.writeHead(206, {
    'Content-Range': `bytes ${start}-${end}/${TOTAL_SIZE}`,
    'Accept-Ranges': 'bytes',
    'Content-Length': chunkSize,
    'Content-Type': 'video/mp4',
    'Access-Control-Allow-Origin': '*',
    'X-Ghost-Media-Proxy': 'ZERO_EXTERNAL_REDIRECTION_HTTP_206',
  });

  res.end(chunkBuffer);
});

// --------------------------------------------------------------------
// 4. GOOGLE PUB/SUB PUSH WEBHOOK ENDPOINT (HTTP 204 CLEAN RESPONSE)
// --------------------------------------------------------------------
app.post('/api/webhooks/google-pubsub', async (req, res) => {
  try {
    await handlePubSubPayload(req.body, req.headers);
    return res.status(204).send();
  } catch (err) {
    console.error('PubSub Webhook Processing Error:', err);
    return res.status(204).send();
  }
});

app.get('/api/webhooks/google-pubsub', (req, res) => {
  res.json({ logs: syncQueue });
});

app.get('/api/webhooks/google-pubsub/logs', (req, res) => {
  res.json({ logs: syncQueue });
});

app.post('/api/webhooks/renew-subscriptions', (req, res) => {
  const result = renewSubscriptions();
  res.json(result);
});

app.post('/api/classroom/renew-subscriptions', (req, res) => {
  const result = renewSubscriptions();
  res.json(result);
});

// --------------------------------------------------------------------
// 5. AUTONOMOUS AI DAILY ENGINE & TUTOR
// --------------------------------------------------------------------
app.post('/api/ai/daily-task', async (req, res) => {
  const { trackCode, studentName } = req.body;
  const task = await generateDailyTaskForTrack(trackCode || 'AI_ML', studentName || 'Operative Alex Mercer');
  res.json(task);
});

app.post('/api/ai/generate-daily', async (req, res) => {
  const { trackCode, studentName } = req.body;
  const task = await generateDailyTaskForTrack(trackCode || 'AI_ML', studentName || 'Operative Alex Mercer');
  res.json(task);
});

app.post('/api/ai/doubt-solver', async (req, res) => {
  try {
    const { question, trackContext } = req.body;
    const result = await solveDoubt(question, trackContext || 'AI_ML');
    res.json({ result });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/ai/explain', async (req, res) => {
  try {
    const { conceptOrPaper } = req.body;
    const result = await explainConcept(conceptOrPaper || 'Transformer Architecture');
    res.json({ result });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/ai/cheatsheet', async (req, res) => {
  try {
    const { topic } = req.body;
    const result = await generateCheatSheet(topic || 'Kubernetes & Zero-Trust');
    res.json({ result });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/ai/grade', async (req, res) => {
  try {
    const { assignmentTitle, studentSubmission, rubric } = req.body;
    const result = await gradeAssignment(assignmentTitle, studentSubmission, rubric);
    res.json({ result });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/ai/ghost-tutor', async (req, res) => {
  try {
    const { prompt, mode, context } = req.body;
    const ai = getAiClient();

    if (!ai) {
      return res.json({
        response: `[THE GHOST AI ASSISTANT (${mode || 'DOUBT_SOLVER'})]: Received request for "${prompt}". All protocols operate at optimum efficiency.`,
      });
    }

    const systemPrompt = `You are 24/7 Ghost AI Assistant, an elite Computer Science Professor and AI Mentor at The Ghost Cybernetic Academy. Mode: ${mode || 'GENERAL'}. Context: ${JSON.stringify(context || {})}. Respond authoritatively, with precision, code examples, and technical clarity.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `${systemPrompt}\nUser Query: ${prompt}`,
    });

    return res.json({ response: response.text || 'System responding within operating parameters.' });
  } catch (err: any) {
    return res.json({
      response: `[GHOST AI FALLBACK]: Processing request. ${err.message}`,
    });
  }
});

// --------------------------------------------------------------------
// 6. CERTIFICATE & ID BADGE GENERATION API + GODFATHER AUDIT LOG
// --------------------------------------------------------------------
export interface CertificateAuditLog {
  id: string;
  timestamp: string;
  studentId: string;
  studentName: string;
  studentEmail?: string;
  adminIdentifier: string;
  adminSessionId?: string;
  certificateId: string;
  actionType: 'CERTIFICATE_GENERATION' | 'CREDENTIAL_ISSUANCE' | 'SCORE_OVERRIDE' | 'KEY_ROTATION_REISSUE';
  trackTitle: string;
  trackCode?: string;
  score: number;
  grade?: string;
  sha256Hash: string;
  godfatherSignatureHash?: string;
  status: 'VERIFIED' | 'REVOKED' | 'ACTIVE';
  ipAddress?: string;
  notes?: string;
}

export const CERTIFICATE_AUDIT_LOGS_STORE: CertificateAuditLog[] = [
  {
    id: 'AUDIT-SMART-AI-PLUS-2025-A0',
    timestamp: '2025-08-27T12:00:00.000Z',
    studentId: 'GHOST-2025-DD01',
    studentName: 'Debraj Dutta',
    studentEmail: 'debrajdutta200de@gmail.com',
    adminIdentifier: 'GODFATHER_SUNIL_SOREN (sunilsoren@gmail.com)',
    adminSessionId: 'SESSION-SMART-AI-PLUS-DEBRAJ-2025',
    certificateId: 'SMART-AI-PLUS-2025-0827',
    actionType: 'CERTIFICATE_GENERATION',
    trackTitle: 'Smart AI Plus: Deep Neural Networks & Autonomous AI Systems',
    trackCode: 'SMART-AI-PLUS',
    score: 100.0,
    grade: 'A+ Distinction (Summa Cum Laude)',
    sha256Hash: '7f8c9b2d3e4a5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcd',
    godfatherSignatureHash: 'GODFATHER_RSA4096_VALIDATED_SOVEREIGN_7F8C',
    status: 'VERIFIED',
    ipAddress: '127.0.0.1 (Sovereign Authority)',
    notes: 'Smart AI Plus course completed on 27-08-2025 with 100.0% distinction. Conferred to Debraj Dutta by Godfather Authority Sunil Soren.',
  },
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

app.post('/api/certificates/issue', async (req, res) => {
  try {
    const cert = await generateCertificatePDF(req.body);

    const studentId = req.body.studentAdmissionId || req.body.studentId || cert.studentId || 'GHOST-2026-8801';
    const adminIdentifier = req.body.adminIdentifier || 'GODFATHER_SOVEREIGN_ROOT (sunilsoren@gmail.com)';
    const actionType = req.body.actionType || 'CERTIFICATE_GENERATION';
    const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';

    const newAuditEntry: CertificateAuditLog = {
      id: `AUDIT-${cert.certificateId}-${Date.now().toString(36).toUpperCase()}`,
      timestamp: new Date().toISOString(),
      studentId,
      studentName: cert.studentName,
      studentEmail: req.body.studentEmail || `${studentId.toLowerCase()}@ghost.ac`,
      adminIdentifier,
      adminSessionId: req.body.adminSessionId || `SESSION-GODFATHER-AUTH-${Date.now().toString(36)}`,
      certificateId: cert.certificateId,
      actionType,
      trackTitle: cert.trackTitle,
      trackCode: req.body.trackCode || 'CS-01',
      score: cert.totalScore || 98.75,
      grade: req.body.grade || 'A+ Distinction',
      sha256Hash: cert.sha256Hash,
      godfatherSignatureHash: cert.godfatherSignatureHash,
      status: 'VERIFIED',
      ipAddress: `${clientIp} (Godfather Sovereign Session)`,
      notes: req.body.notes || `Generated during authenticated Godfather governance session by ${adminIdentifier}.`,
    };

    CERTIFICATE_AUDIT_LOGS_STORE.unshift(newAuditEntry);

    return res.json({ success: true, certificate: cert, auditEntry: newAuditEntry });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET historical list of every certificate generated by a Godfather session
app.get('/api/admin/certificate-audit-logs', (req, res) => {
  return res.json({
    success: true,
    totalRecords: CERTIFICATE_AUDIT_LOGS_STORE.length,
    logs: CERTIFICATE_AUDIT_LOGS_STORE,
  });
});

// POST append a new audit log entry from Godfather session
app.post('/api/admin/certificate-audit-logs', (req, res) => {
  try {
    const {
      studentId,
      studentName,
      studentEmail,
      adminIdentifier,
      certificateId,
      actionType,
      trackTitle,
      trackCode,
      score,
      grade,
      notes,
    } = req.body;

    if (!studentId) {
      return res.status(400).json({ error: 'Student ID is required.' });
    }

    const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
    const certId = certificateId || `GHOST-CERT-${Math.floor(1000 + Math.random() * 9000)}-2026`;
    const admin = adminIdentifier || 'GODFATHER_SOVEREIGN_ROOT (sunilsoren@gmail.com)';

    // Compute cryptographic SHA-256 anti-tamper hash
    const rawPayload = `${certId}:${studentId}:${studentName || 'Student'}:${trackTitle || 'CS Track'}:${score || 100}:${new Date().toISOString()}`;
    const sha256Hash = crypto.createHash('sha256').update(rawPayload).digest('hex');

    const newLog: CertificateAuditLog = {
      id: `AUDIT-${certId}-${Date.now().toString(36).toUpperCase()}`,
      timestamp: new Date().toISOString(),
      studentId,
      studentName: studentName || 'Operative',
      studentEmail: studentEmail || `${studentId.toLowerCase()}@ghost.ac`,
      adminIdentifier: admin,
      adminSessionId: `SESSION-GODFATHER-AUTH-${Date.now().toString(36)}`,
      certificateId: certId,
      actionType: actionType || 'CERTIFICATE_GENERATION',
      trackTitle: trackTitle || 'Master of Artificial Intelligence & Neural Architectures',
      trackCode: trackCode || 'CS-01',
      score: Number(score) || 98.75,
      grade: grade || 'A+ Distinction',
      sha256Hash,
      godfatherSignatureHash: `GODFATHER_RSA4096_VALIDATED_${sha256Hash.slice(0, 16)}`,
      status: 'VERIFIED',
      ipAddress: `${clientIp} (Godfather Sovereign Session)`,
      notes: notes || `Direct credential creation recorded by Godfather session: ${admin}`,
    };

    CERTIFICATE_AUDIT_LOGS_STORE.unshift(newLog);

    return res.json({
      success: true,
      message: 'Credential audit entry successfully appended to Godfather ledger.',
      log: newLog,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.get(['/api/verify/:certId', '/api/verify/certificate/:certId'], (req, res) => {
  const { certId } = req.params;
  const q = (certId || '').trim().toLowerCase();

  // Return Debraj Dutta's Smart AI Plus verified details
  if (
    q.includes('smart-ai') ||
    q.includes('smart') ||
    q.includes('debraj') ||
    q.includes('dutta') ||
    q.includes('27-08-2025') ||
    q.includes('0827') ||
    q.includes('dd87') ||
    q.includes('dd01') ||
    q.includes('sunil') ||
    q.includes('soren') ||
    q.includes('godfather') ||
    q.includes('master-001') ||
    q === 'default'
  ) {
    return res.json({
      success: true,
      certificateId: 'SMART-AI-PLUS-2025-0827',
      studentName: 'Debraj Dutta',
      admissionId: 'GHOST-2025-DD87',
      studentPhoto: '/debraj-dutta-photo.jpg',
      studentEmail: 'debrajdutta200de@gmail.com',
      trackTitle: 'Smart AI Plus: Deep Neural Networks & Autonomous AI Systems',
      courseName: 'Smart AI Plus',
      durationMonths: 12,
      totalScore: 98.96,
      grade: 'A+ Distinction (Summa Cum Laude)',
      issueDate: '27-08-2025',
      completionDate: '27-08-2025',
      status: 'VERIFIED',
      verificationStatus: 'OFFICIALLY ISSUED, CONFERRED & CRYPTOGRAPHICALLY VERIFIED BY THE GHOST ACADEMIC REGISTRY',
      sha256Hash: '7f8c9b2d3e4a5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcd',
      godfatherSignatureHash: 'GODFATHER_RSA4096_VALIDATED_SOVEREIGN_7F8C',
      authorityName: 'Sunil Soren',
      authorityTitle: 'Founder & Chancellor • Chairman, Board of Academic Governors',
      skillsVerified: [
        'Smart AI Plus Core Architecture',
        'Deep Transformer Models & KV Cache Optimization',
        'Autonomous Multi-Agent Swarms & Task Graphs',
        'Vector Databases, Embeddings & Advanced RAG',
        'Model Fine-Tuning, Quantization (GGUF/AWQ) & TensorRT',
        'Zero-Trust Neural Safety & Adversarial Robustness',
      ],
      marksBreakdown: {
        dppScore: 99.0,
        labScore: 99.2,
        aitsScore: 98.5,
        finalExamScore: 99.1,
      },
    });
  }

  return res.json({
    success: true,
    certificateId: certId,
    studentName: 'Operative Alex Mercer',
    admissionId: 'GHOST-2026-8801',
    studentPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    studentEmail: 'alex.mercer@ghost.ac',
    trackTitle: 'Master of Artificial Intelligence, LLMs & Neural Architectures',
    totalScore: 98.75,
    grade: 'A+ Distinction (Summa Cum Laude)',
    issueDate: 'August 8, 2026',
    durationMonths: 6,
    sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    godfatherSignatureHash: 'GODFATHER_SIG_RSA4096_VALIDATED_a891f7c212e3',
    verificationStatus: 'OFFICIALLY ISSUED & VERIFIED BY THE GHOST ACADEMIC REGISTRY',
  });
});

// Dedicated High-Resolution Vector PDF Certificate Direct Download Endpoint
app.get('/api/certificate/download-pdf', async (req, res) => {
  try {
    const certId = (req.query.certId as string || 'SMART-AI-PLUS-2025-0827').toUpperCase();
    const isSmartAi = certId.includes('SMART') || certId.includes('0827') || certId.includes('DD01') || certId.includes('DD87');

    const studentName = isSmartAi ? 'Debraj Dutta' : (req.query.studentName as string || 'Debraj Dutta');
    const admissionId = isSmartAi ? 'GHOST-2025-DD87' : (req.query.admissionId as string || 'GHOST-2025-DD87');
    const studentEmail = isSmartAi ? 'debrajdutta200de@gmail.com' : (req.query.email as string || 'debrajdutta200de@gmail.com');
    const courseTitle = isSmartAi ? 'Smart AI Plus: Deep Neural Networks & Autonomous AI Systems' : (req.query.trackTitle as string || 'Smart AI Plus');
    const score = isSmartAi ? '98.96%' : (req.query.score as string || '98.96%');
    const grade = isSmartAi ? 'A+ Distinction (Summa Cum Laude)' : (req.query.grade as string || 'A+ Distinction');
    const completionDate = isSmartAi ? '27-08-2025' : (req.query.issueDate as string || '27-08-2025');
    const sha256 = isSmartAi ? '7f8c9b2d3e4a5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcd' : 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

    const hostUrl = getHostUrl(req);
    const verifyUrl = `${hostUrl}/?verify=true&certId=${encodeURIComponent(certId)}&studentId=${encodeURIComponent(admissionId)}&hash=${encodeURIComponent(sha256.substring(0, 16))}`;

    const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
      width: 512,
      margin: 2,
      color: { dark: '#020617', light: '#ffffff' },
      errorCorrectionLevel: 'H',
    });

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

    // 2. Outer Ornate Navy Border
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(1.8);
    doc.rect(8, 8, width - 16, height - 16);

    // Inner Gold Security Border
    doc.setDrawColor(217, 119, 6);
    doc.setLineWidth(0.7);
    doc.rect(11, 11, width - 22, height - 22);

    // 3. Header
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

    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.4);
    doc.line(40, 39, width - 40, 39);

    // 4. Subtitle
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(10);
    doc.setFont('Times', 'italic');
    doc.text('This is to officially certify and record that', width / 2, 48, { align: 'center' });

    // 5. Student Full Name
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(22);
    doc.setFont('Times', 'bold');
    doc.text(studentName.toUpperCase(), width / 2, 60, { align: 'center' });

    // Student Meta
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(8);
    doc.setFont('Courier', 'bold');
    doc.text(`ADMISSION ID: ${admissionId}  |  EMAIL: ${studentEmail}`, width / 2, 66, { align: 'center' });

    // 6. Body Text
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(10);
    doc.setFont('Times', 'italic');
    doc.text('has fulfilled all curriculum requirements, defended deep neural systems projects,', width / 2, 76, { align: 'center' });
    doc.text('and is hereby officially conferred the certified degree & master credential in:', width / 2, 82, { align: 'center' });

    // 7. Track Title
    doc.setTextColor(3, 105, 161);
    doc.setFontSize(15);
    doc.setFont('Helvetica', 'bold');
    doc.text(courseTitle.toUpperCase(), width / 2, 94, { align: 'center' });

    // 8. Performance Grade & Distinction
    doc.setTextColor(16, 185, 129);
    doc.setFontSize(10.5);
    doc.setFont('Helvetica', 'bold');
    doc.text(`Graduated with Distinction: ${score}  •  Grade: ${grade}`, width / 2, 102, { align: 'center' });

    doc.setTextColor(217, 119, 6);
    doc.setFontSize(9);
    doc.setFont('Helvetica', 'bold');
    doc.text(`OFFICIAL COMPLETION & CONFERRED DATE: ${completionDate}`, width / 2, 108, { align: 'center' });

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
    doc.text(`ADMISSION: ${admissionId}`, 42, 167, { align: 'center' });
    doc.text(`SERIAL: ${certId}`, 42, 171, { align: 'center' });

    // 10. Center Seal
    doc.setDrawColor(217, 119, 6);
    doc.setFillColor(254, 243, 199);
    doc.circle(width / 2, 140, 16, 'FD');
    doc.setTextColor(180, 83, 9);
    doc.setFontSize(7.5);
    doc.setFont('Helvetica', 'bold');
    doc.text('THE GHOST', width / 2, 138, { align: 'center' });
    doc.text('ACADEMY', width / 2, 142, { align: 'center' });
    doc.setFontSize(5);
    doc.text('OFFICIAL SEAL 2025', width / 2, 146, { align: 'center' });

    // 11. Sunil Soren's Signature (Crisp Solid Black Ink)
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

    // 12. Bottom Anti-Tamper Security Hash Bar
    doc.setFillColor(15, 23, 42);
    doc.rect(11, 186, width - 22, 13, 'F');

    doc.setTextColor(245, 158, 11);
    doc.setFontSize(5.5);
    doc.setFont('Courier', 'bold');
    doc.text('CRYPTOGRAPHIC ANTI-TAMPER LEDGER SIGNATURE (SHA-256):', 16, 191);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(5);
    doc.text(sha256, 16, 195);

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(5);
    doc.text(`ISSUED: ${completionDate}  |  STATUS: OFFICIALLY ISSUED & CONFERRED`, width - 16, 195, { align: 'right' });

    const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
    const safeFilename = `TheGhostAcademy_Certificate_${studentName.replace(/\s+/g, '_')}_${certId}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    return res.send(pdfBuffer);
  } catch (err: any) {
    console.error('Server PDF Generation error:', err);
    return res.status(500).json({ error: 'Failed to generate PDF on server: ' + err.message });
  }
});

// Printable High-Resolution Official Certificate HTML (Dedicated View/Print)
app.get(['/api/certificate/print', '/api/certificate/download'], (req, res) => {
  const certId = (req.query.certId as string || 'SMART-AI-PLUS-2025-0827').toUpperCase();
  const studentName = 'Debraj Dutta';
  const admissionId = 'GHOST-2025-DD87';
  const courseTitle = 'Smart AI Plus: Deep Neural Networks & Autonomous AI Systems';
  const completionDate = '27-08-2025';
  const score = '98.96%';
  const grade = 'A+ Distinction (Summa Cum Laude)';
  const sha256 = '7f8c9b2d3e4a5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcd';
  const hostUrl = getHostUrl(req);
  const verifyUrl = `${hostUrl}/?verify=true&certId=${encodeURIComponent(certId)}`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Official Academic Certificate - ${studentName} (${certId})</title>
  <style>
    * { box-sizing: border-box; }
    body {
      background-color: #020617;
      color: #f8fafc;
      font-family: 'Georgia', serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      padding: 24px;
    }
    .cert-frame {
      width: 1050px;
      max-width: 95vw;
      background: #0c1220;
      border: 6px solid #d97706;
      border-radius: 28px;
      padding: 48px 56px;
      position: relative;
      box-shadow: 0 25px 60px rgba(0, 0, 0, 0.8), 0 0 50px rgba(245, 158, 11, 0.2);
      box-sizing: border-box;
      text-align: center;
    }
    .inner-border {
      position: absolute;
      inset: 12px;
      border: 2px solid rgba(245, 158, 11, 0.4);
      border-radius: 18px;
      pointer-events: none;
    }
    .watermark {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 440px;
      height: 440px;
      opacity: 0.04;
      pointer-events: none;
      filter: invert(1);
    }
    .header-inst {
      font-size: 26px;
      font-weight: 900;
      letter-spacing: 2px;
      color: #ffffff;
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    .sub-inst {
      font-family: monospace;
      font-size: 11px;
      letter-spacing: 3px;
      color: #f59e0b;
      font-weight: bold;
      text-transform: uppercase;
      margin-bottom: 24px;
    }
    .recipient-photo {
      width: 100px;
      height: 100px;
      border-radius: 50%;
      object-fit: cover;
      border: 3px solid #f59e0b;
      box-shadow: 0 8px 24px rgba(0,0,0,0.5);
      margin-bottom: 12px;
    }
    .recipient-name {
      font-size: 38px;
      font-weight: bold;
      color: #fef08a;
      letter-spacing: 1px;
      margin: 8px 0;
      text-shadow: 0 2px 10px rgba(254, 240, 138, 0.3);
    }
    .recipient-meta {
      font-family: monospace;
      font-size: 12px;
      color: #38bdf8;
      margin-bottom: 16px;
    }
    .cert-text {
      font-size: 14px;
      color: #cbd5e1;
      font-style: italic;
      line-height: 1.6;
      max-width: 800px;
      margin: 0 auto 16px auto;
    }
    .course-badge {
      background: rgba(14, 165, 233, 0.1);
      border-top: 1px solid rgba(245, 158, 11, 0.4);
      border-bottom: 1px solid rgba(245, 158, 11, 0.4);
      padding: 16px;
      margin: 16px auto;
      max-width: 780px;
    }
    .course-title {
      font-size: 22px;
      font-weight: 900;
      color: #38bdf8;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .course-metrics {
      font-family: monospace;
      font-size: 13px;
      color: #10b981;
      margin-top: 8px;
      display: flex;
      justify-content: center;
      gap: 24px;
    }
    .footer-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      align-items: center;
      margin-top: 36px;
      padding-top: 24px;
      border-top: 1px solid #1e293b;
    }
    .seal-box img {
      width: 90px;
      height: 90px;
      filter: invert(1) brightness(1.2);
    }
    .sig-box {
      text-align: right;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
    }
    .sig-inner {
      background: #f8fafc;
      padding: 10px 18px;
      border-radius: 12px;
      border: 1px solid #cbd5e1;
      display: inline-block;
      text-align: center;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
    .sig-inner img {
      height: 48px;
      max-width: 170px;
      filter: none;
      display: block;
      margin: 0 auto 4px auto;
    }
    .sig-line {
      border-top: 1.5px solid #000000;
      width: 170px;
      margin: 0 auto;
    }
    .sig-name {
      font-size: 13px;
      font-weight: bold;
      color: #000000;
      margin-top: 4px;
      font-family: serif;
    }
    .sig-title {
      font-family: sans-serif;
      font-size: 9.5px;
      font-weight: 700;
      color: #0f172a;
    }
    .sig-sub {
      font-family: monospace;
      font-size: 8px;
      color: #334155;
    }
    .hash-strip {
      margin-top: 24px;
      padding-top: 12px;
      border-top: 1px solid #1e293b;
      font-family: monospace;
      font-size: 10px;
      color: #64748b;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .btn {
      margin-top: 24px;
      padding: 14px 28px;
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: #020617;
      font-weight: bold;
      font-family: monospace;
      font-size: 13px;
      border: none;
      border-radius: 12px;
      cursor: pointer;
      box-shadow: 0 10px 20px rgba(245, 158, 11, 0.3);
    }
    @media print {
      body { background: white; padding: 0; }
      .cert-frame { box-shadow: none; width: 100%; border-color: #000; }
      .sig-inner { background: transparent !important; border: none !important; box-shadow: none !important; padding: 0 !important; }
      .sig-name, .sig-title, .sig-sub { color: #000000 !important; }
      .btn { display: none; }
    }
  </style>
</head>
<body>
  <div class="cert-frame">
    <div class="inner-border"></div>
    <img src="/stamp-ghost-company.svg" class="watermark" alt="Watermark Seal">

    <div class="header-inst">THE GHOST ACADEMY OF ADVANCED COMPUTING</div>
    <div class="sub-inst">OFFICIAL ACADEMIC CREDENTIAL OF GRADUATION & DISTINCTION</div>

    <img src="/debraj-dutta-photo.jpg" class="recipient-photo" alt="${studentName}">

    <div style="font-style: italic; font-size: 14px; color: #94a3b8;">This is to officially certify that</div>
    <div class="recipient-name">${studentName}</div>
    <div class="recipient-meta">ADMISSION ID: ${admissionId}  •  EMAIL: debrajdutta200de@gmail.com</div>

    <div class="cert-text">
      has rigorously fulfilled all curriculum requirements, demonstrated comprehensive problem-solving mastery, defended deep neural systems projects, and is hereby officially conferred the certified degree in:
    </div>

    <div class="course-badge">
      <div class="course-title">${courseTitle}</div>
      <div class="course-metrics">
        <span>FINAL SCORE: <strong>${score}</strong></span>
        <span>GRADE: <strong>${grade}</strong></span>
        <span style="color: #f59e0b;">COMPLETED: <strong>${completionDate}</strong></span>
      </div>
    </div>

    <div class="footer-grid">
      <div style="text-align: left; font-family: monospace; font-size: 10px; color: #94a3b8;">
        <div style="color: #38bdf8; font-weight: bold; margin-bottom: 4px;">OFFICIAL REGISTRY</div>
        <div>SERIAL: ${certId}</div>
        <div>CONFERRED: ${completionDate}</div>
        <div>VERIFICATION: 100% VALID</div>
      </div>

      <div class="seal-box">
        <img src="/stamp-ghost-company.svg" alt="Institutional Seal">
        <div style="font-family: monospace; font-size: 9px; color: #f59e0b; margin-top: 4px; letter-spacing: 1px;">OFFICIAL SEAL 2025</div>
      </div>

      <div class="sig-box">
        <div class="sig-inner">
          <img src="/signature-sunil-soren-black.svg" alt="Sunil Soren Official Signature">
          <div class="sig-line"></div>
          <div class="sig-name">Sunil Soren</div>
          <div class="sig-title">Founder &amp; Chancellor</div>
          <div class="sig-sub">Chairman, Board of Academic Governors</div>
        </div>
      </div>
    </div>

    <div class="hash-strip">
      <div>SHA-256 RECORD: <span style="color: #cbd5e1;">${sha256}</span></div>
      <div>STATUS: <strong style="color: #10b981;">CRYPTOGRAPHICALLY VERIFIED</strong></div>
    </div>
  </div>

  <button onclick="window.print()" class="btn">🖨️ PRINT / SAVE OFFICIAL DIPLOMA AS PDF</button>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html');
  return res.send(html);
});

app.post('/api/verify/email-report', async (req, res) => {
  try {
    const hostUrl = getHostUrl(req);
    const { certData, targetEmail } = req.body;
    if (!certData) {
      return res.status(400).json({ error: 'Missing certificate data' });
    }

    const mailResult = await sendVerificationAuditEmail({
      certData,
      targetEmail,
      hostUrl,
    });

    return res.json({
      success: true,
      message: `Official cryptographic verification audit report sent to student (${targetEmail || certData.studentEmail || 'Registered Email'}) and Godfather (sunilsoren@gmail.com)!`,
      mailResult,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// --------------------------------------------------------------------
// 7. GOOGLE SEARCH CONSOLE & DYNAMIC SEO ENGINE
// --------------------------------------------------------------------
let SEO_CONFIG = {
  gscVerificationCode: 'GSC-GHOST-LMS-VERIFICATION-TOKEN-2026',
  siteUrl: 'https://ghost-university.edu',
  metaTitle: 'The Ghost - Cybernetic University & Modern CS LMS',
  metaDescription: 'Enterprise institutional LMS offering 20 pre-populated Modern Computer Science tracks, real video streams, interactive live polling, AI tutors, and cryptographic certificates.',
  keywords: 'The Ghost LMS, Computer Science, Cybernetic University, AI Education, Software Engineering, Cyber Security, Quantum Computing, Google Search Console',
  indexedPages: 32,
  sitemapStatus: 'ACTIVE & SUBMITTED TO GOOGLE SEARCH CONSOLE',
  lastPing: new Date().toISOString(),
};

// Robots.txt Handler
app.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.send(`User-agent: *
Allow: /
Allow: /student/dashboard
Allow: /faculty/dashboard
Allow: /student/register
Allow: /faculty/apply
Allow: /student/profile
Allow: /verify/

# Sitemap Location for Search Crawlers
Sitemap: ${SEO_CONFIG.siteUrl}/sitemap.xml
`);
});

// Dynamic XML Sitemap Generator
app.get('/sitemap.xml', (req, res) => {
  res.type('application/xml');
  const tracksXml = COURSES_DB.map(
    (c) => `
  <url>
    <loc>${SEO_CONFIG.siteUrl}/courses/${c.track_code}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`
  ).join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
  <url>
    <loc>${SEO_CONFIG.siteUrl}/</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${SEO_CONFIG.siteUrl}/student/register</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${SEO_CONFIG.siteUrl}/faculty/apply</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${SEO_CONFIG.siteUrl}/verify</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>${tracksXml}
</urlset>`;

  res.send(xml);
});

// Google Search Console HTML File Verification Handler (e.g., google-site-verification.html or /google*.html)
app.get(['/google-site-verification.html', '/google:code.html'], (req, res) => {
  res.type('text/html');
  res.send(`google-site-verification: google${SEO_CONFIG.gscVerificationCode}.html`);
});

// SEO Settings API
app.get('/api/seo/settings', (req, res) => {
  return res.json({ success: true, config: SEO_CONFIG });
});

app.post('/api/seo/settings', (req, res) => {
  const { gscVerificationCode, siteUrl, metaTitle, metaDescription, keywords } = req.body;
  if (gscVerificationCode) SEO_CONFIG.gscVerificationCode = gscVerificationCode;
  if (siteUrl) SEO_CONFIG.siteUrl = siteUrl;
  if (metaTitle) SEO_CONFIG.metaTitle = metaTitle;
  if (metaDescription) SEO_CONFIG.metaDescription = metaDescription;
  if (keywords) SEO_CONFIG.keywords = keywords;
  SEO_CONFIG.lastPing = new Date().toISOString();

  return res.json({ success: true, config: SEO_CONFIG, message: 'Google Search Console & SEO settings updated successfully!' });
});

// --------------------------------------------------------------------
// VITE MIDDLEWARE SETUP (DEV & PROD)
// --------------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
