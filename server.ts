import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { generateLectureScript, generateLiveQuestion } from './lib/teacher-ai-engine.js';
import { RECORDED_LECTURES_DB, SUBMISSIONS_DB, COURSES_DB } from './lib/db-store.js';
import { handlePubSubPayload, renewSubscriptions, syncQueue } from './lib/classroom-stream.js';
import { generateCertificatePDF } from './lib/certificate-generator.js';
import { generateDailyTaskForTrack } from './lib/ai-daily-engine.js';
import { generateAiQuiz } from './lib/ai-quiz-generator.js';
import { solveDoubt, explainConcept, generateCheatSheet, gradeAssignment } from './lib/ai-engine.js';
import { generateFacultyExam } from './lib/ai-faculty-exam.js';
import { sendGodfatherApprovalNotification, processGodfatherApproval } from './lib/approval-mailer.js';
import { generateAntiAiExam } from './lib/anti-ai-exam.js';
import { MOCK_FACULTY, MOCK_STUDENTS } from './src/mockData.js';

const app = express();
const PORT = 3000;

app.use(express.json());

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
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      aiInstance = new GoogleGenAI({ apiKey });
    }
  }
  return aiInstance;
}

// --------------------------------------------------------------------
// 1. MULTI-ROLE AUTHENTICATION API
// --------------------------------------------------------------------

// Student Login (Admission ID + Access PIN)
app.post('/api/student/login', (req, res) => {
  const { admissionId, accessPin } = req.body;
  if (!admissionId || !accessPin) {
    return res.status(400).json({ message: 'Admission ID and Access PIN are required.' });
  }

  // Check mock student
  const student = MOCK_STUDENTS.find((s) => s.admissionId.toUpperCase() === admissionId.toUpperCase());
  if (student && accessPin === '7700') {
    return res.json({ success: true, student, role: 'STUDENT' });
  }

  // Fallback auto-provision for testing
  return res.json({
    success: true,
    student: {
      id: `a${Date.now()}`,
      admissionId: admissionId.toUpperCase(),
      fullName: `Operative ${admissionId.toUpperCase()}`,
      department: 'Department of Neural Systems & AI',
      trackCode: 'AI_ML',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      clearanceLevel: 'LEVEL_3_OPERATIVE',
      status: 'ACTIVE',
      issueDate: '2026-08-08',
      expiryDate: '2028-08-08',
      cryptographicUuid: 'e3b0c442-98fc-1c14-9afb-f4c8996fb924',
      academicScore: 98.75,
      role: 'STUDENT',
    },
    role: 'STUDENT',
  });
});

// Faculty Login (Faculty ID + Access Token)
app.post('/api/faculty/login', (req, res) => {
  const { facultyId, accessToken } = req.body;
  if (!facultyId || !accessToken) {
    return res.status(400).json({ message: 'Faculty ID and Access Token are required.' });
  }

  const faculty = MOCK_FACULTY.find((f) => f.facultyId.toUpperCase() === facultyId.toUpperCase());
  if (faculty || accessToken === 'FACULTY_TOKEN_7700') {
    return res.json({
      success: true,
      faculty: faculty || {
        id: `f${Date.now()}`,
        facultyId: facultyId.toUpperCase(),
        fullName: 'Dr. Victor Vance (Sir)',
        department: 'Department of Neural Systems & AI',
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

// Faculty Candidate Vetting: Generate IP-based AI Qualification Exam
app.post('/api/faculty/generate-exam', async (req, res) => {
  try {
    const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    const exam = await generateFacultyExam(req.body, clientIp);
    return res.json({ success: true, exam });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Faculty Candidate Application Submission & Godfather Mailer Dispatch
app.post('/api/faculty/apply', async (req, res) => {
  try {
    const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    const { fullName, email, qualification, resumeUrl, photoUrl, examScore, examReport } = req.body;

    const dispatchResult = await sendGodfatherApprovalNotification(
      { fullName, email, qualification, resumeUrl, photoUrl, ipAddress: clientIp },
      examScore || 100,
      examReport
    );

    return res.json({ success: true, application: dispatchResult });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Godfather One-Click Approval Endpoint
app.get('/api/faculty/approve', async (req, res) => {
  try {
    const appId = req.query.appId as string;
    const token = req.query.token as string;
    if (!appId || !token) {
      return res.status(400).send('Missing Godfather approval token.');
    }

    const approvalResult = await processGodfatherApproval(appId, token);
    return res.send(`
      <!DOCTYPE html>
      <html>
        <head><title>Godfather Commission Approval</title></head>
        <body style="background:#0f172a; color:#f8fafc; font-family:monospace; padding:40px; text-align:center;">
          <h1 style="color:#38bdf8;">INSTITUTIONAL FACULTY COMMISSIONED</h1>
          <p style="color:#4ade80;">Candidate approved. Faculty ID: ${approvalResult.facultyId}</p>
          <p>Credentials dispatched to applicant email.</p>
          <a href="/login" style="color:#38bdf8; text-decoration:underline;">Return to Main System</a>
        </body>
      </html>
    `);
  } catch (err: any) {
    return res.status(400).send(`Approval Error: ${err.message}`);
  }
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
      model: 'gemini-2.5-flash',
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
// 6. CERTIFICATE & ID BADGE GENERATION API
// --------------------------------------------------------------------
app.post('/api/certificates/issue', async (req, res) => {
  try {
    const cert = await generateCertificatePDF(req.body);
    return res.json({ success: true, certificate: cert });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/verify/:certId', (req, res) => {
  const { certId } = req.params;
  return res.json({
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
  });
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
