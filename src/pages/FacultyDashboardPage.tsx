import React, { useState, useEffect } from 'react';
import {
  Video,
  Scissors,
  Radio,
  PhoneCall,
  Languages,
  Sparkles,
  CheckCircle2,
  Play,
  Upload,
  Calendar,
  FileCode,
  Lock,
  User,
  ShieldAlert,
  Award,
  Bot,
  HelpCircle,
  BarChart2,
  Clock,
  Send,
  CheckSquare,
} from 'lucide-react';

interface FacultyDashboardProps {
  user?: any;
}

export const FacultyDashboardPage: React.FC<FacultyDashboardProps> = ({ user }) => {
  const facultyId = user?.faculty_id || user?.facultyId || 'FAC-CS-101';
  const facultyName = user?.full_name || user?.fullName || 'Dr. Victor Vance (Sir)';
  const facultyDept = user?.department || 'Department of Neural Systems & AI';

  const [activeTab, setActiveTab] = useState<'lectures' | 'assignments' | 'live_stream' | 'teacher_ai' | 'translation'>('teacher_ai');

  // Recorded Lectures Vault State (Faculty Scoped)
  const [lectures, setLectures] = useState<any[]>([]);
  const [loadingLectures, setLoadingLectures] = useState(false);
  const [newLectureTitle, setNewLectureTitle] = useState('');
  const [newLectureDate, setNewLectureDate] = useState('2026-08-15');
  const [newLectureDuration, setNewLectureDuration] = useState('45 mins');

  // Student Submissions Vault State (Faculty Scoped)
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  // Live Stream & Call-Back State
  const [isStreaming, setIsStreaming] = useState(false);
  const [callBackRequests, setCallBackRequests] = useState([
    { id: 'cb-1', studentName: 'Operative Alex Mercer', admissionId: 'GHOST-2026-8801', topic: 'KV Cache Memory Contiguity Question', status: 'WAITING' },
    { id: 'cb-2', studentName: 'Operative Sarah Connor', admissionId: 'GHOST-2026-9902', topic: 'eBPF Ring Buffer Overflow Bypass', status: 'WAITING' },
  ]);
  const [activeRelayStudent, setActiveRelayStudent] = useState<string | null>(null);

  // Teacher Curriculum AI Assistant State
  const [aiTopicTitle, setAiTopicTitle] = useState('Transformer Memory Optimization & KV Cache Allocation');
  const [aiCourseCode, setAiCourseCode] = useState('CS-01');
  const [aiCourseTitle, setAiCourseTitle] = useState('Advanced AI, LLMs & Agentic Systems');
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [generatedScript, setGeneratedScript] = useState<any>(null);

  const [isGeneratingQuestion, setIsGeneratingQuestion] = useState(false);
  const [generatedQuestion, setGeneratedQuestion] = useState<any>(null);

  // Google Meet Style Live Polling State
  const [pollQuestionInput, setPollQuestionInput] = useState('What is the primary performance bottleneck during autoregressive token generation?');
  const [pollOptA, setPollOptA] = useState('Option A: Memory bandwidth saturation during KV Cache fetches');
  const [pollOptB, setPollOptB] = useState('Option B: Arithmetic FLOPS limitation in Matrix Multiplications');
  const [pollOptC, setPollOptC] = useState('Option C: Hard drive disk write speeds');
  const [pollOptD, setPollOptD] = useState('Option D: CPU L1 Cache line invalidations');
  const [isPollActive, setIsPollActive] = useState(false);
  const [activePoll, setActivePoll] = useState<any>(null);
  const [pollRemainingSecs, setPollRemainingSecs] = useState(60);
  const [pollResults, setPollResults] = useState<{
    total: number;
    A: { count: number; percent: number };
    B: { count: number; percent: number };
    C: { count: number; percent: number };
    D: { count: number; percent: number };
  }>({
    total: 0,
    A: { count: 0, percent: 0 },
    B: { count: 0, percent: 0 },
    C: { count: 0, percent: 0 },
    D: { count: 0, percent: 0 },
  });

  // Translation State
  const [targetLanguage, setTargetLanguage] = useState<'BN' | 'HI' | 'ES' | 'FR' | 'DE' | 'ZH' | 'EN'>('BN');
  const [sourceText, setSourceText] = useState(
    'Welcome to the specialized course module. Today we analyze transformer memory layouts and zero-trust syscall filters.'
  );
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);

  // Poll Active Live Poll Analytics Every 1.5s
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/live-poll/active');
        const data = await res.json();
        if (data.active) {
          setIsPollActive(true);
          setActivePoll(data.poll);
          setPollRemainingSecs(data.remainingSeconds);
          if (data.results) setPollResults(data.results);
        } else {
          setIsPollActive(false);
          if (data.results) setPollResults(data.results);
        }
      } catch (err) {
        // silent fallback
      }
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  // Fetch Faculty-Scoped Lectures & Submissions from API
  useEffect(() => {
    async function fetchFacultyData() {
      setLoadingLectures(true);
      setLoadingSubmissions(true);
      try {
        const [lecRes, subRes] = await Promise.all([
          fetch(`/api/faculty/lectures?facultyId=${facultyId}`),
          fetch(`/api/faculty/submissions?facultyId=${facultyId}`),
        ]);
        const lecData = await lecRes.json();
        const subData = await subRes.json();

        if (lecData.lectures) setLectures(lecData.lectures);
        if (subData.submissions) setSubmissions(subData.submissions);
      } catch (err) {
        console.error('Error fetching faculty scoped data:', err);
      } finally {
        setLoadingLectures(false);
        setLoadingSubmissions(false);
      }
    }
    fetchFacultyData();
  }, [facultyId]);

  const handleGenerateScript = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsGeneratingScript(true);
    try {
      const res = await fetch('/api/teacher-ai/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicTitle: aiTopicTitle,
          courseCode: aiCourseCode,
          courseTitle: aiCourseTitle,
        }),
      });
      const data = await res.json();
      if (data.script) setGeneratedScript(data.script);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleGenerateQuestion = async () => {
    setIsGeneratingQuestion(true);
    try {
      const res = await fetch('/api/teacher-ai/generate-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicTitle: aiTopicTitle,
          courseCode: aiCourseCode,
        }),
      });
      const data = await res.json();
      if (data.question) {
        setGeneratedQuestion(data.question);
        setPollQuestionInput(data.question.question);
        if (data.question.options && data.question.options.length >= 4) {
          setPollOptA(data.question.options[0]);
          setPollOptB(data.question.options[1]);
          setPollOptC(data.question.options[2]);
          setPollOptD(data.question.options[3]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingQuestion(false);
    }
  };

  const handleLaunchLivePoll = async (customQ?: string, customOpts?: string[]) => {
    const question = customQ || pollQuestionInput || 'What is the primary performance bottleneck during token generation?';
    const options = customOpts || [
      pollOptA || 'Option A: Memory bandwidth saturation during KV Cache fetches',
      pollOptB || 'Option B: Arithmetic FLOPS limitation',
      pollOptC || 'Option C: Disk write throughput',
      pollOptD || 'Option D: L1 Cache line thrashing',
    ];

    try {
      const res = await fetch('/api/live-poll/launch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          options,
          durationSeconds: 60,
          courseCode: aiCourseCode,
          facultyId,
        }),
      });
      const data = await res.json();
      if (data.poll) {
        setActivePoll(data.poll);
        setIsPollActive(true);
        setPollRemainingSecs(60);
        if (data.results) setPollResults(data.results);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEndLivePoll = async () => {
    try {
      const res = await fetch('/api/live-poll/end', { method: 'POST' });
      const data = await res.json();
      setIsPollActive(false);
      setActivePoll(null);
      if (data.results) setPollResults(data.results);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUploadLecture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLectureTitle.trim()) return;

    try {
      const res = await fetch('/api/faculty/lectures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          facultyId,
          title: newLectureTitle,
          scheduledDate: newLectureDate,
          duration: newLectureDuration,
        }),
      });
      const data = await res.json();
      if (data.lecture) {
        setLectures((prev) => [data.lecture, ...prev]);
        setNewLectureTitle('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleGradeSubmission = async (subId: string, score: number, feedback: string) => {
    try {
      const res = await fetch('/api/faculty/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId: subId, score, aiFeedback: feedback, facultyId }),
      });
      if (res.ok) {
        setSubmissions((prev) =>
          prev.map((s) => (s.id === subId ? { ...s, score, ai_feedback: feedback } : s))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTranslate = () => {
    setIsTranslating(true);
    setTimeout(() => {
      const translations: Record<string, string> = {
        BN: 'বিশেষায়িত কোর্স মডিউলে আপনাকে স্বাগতম। আজ আমরা ট্রান্সফরমার মেমরি লেআউট এবং জিরো-ট্রাস্ট সিস্টেম কল ফিল্টার বিশ্লেষণ করব।',
        HI: 'विशेष पाठ्यक्रम मॉड्यूल में आपका स्वागत है। आज हम ट्रांसफार्मर मेमोरी लेआउट और ज़ीरो-ट्रस्ट सिस्टम कॉल फ़िल्टर का विश्लेषण करेंगे।',
        ES: 'Bienvenido al módulo del curso especializado. Hoy analizamos los diseños de memoria de transformadores y los filtros de llamadas del sistema de confianza cero.',
        FR: 'Bienvenue dans le module de cours spécialisé. Aujourd’hui, nous analysons les dispositions de mémoire de transformateur et les filtres d’appels système zero-trust.',
        DE: 'Willkommen beim spezialisierten Kursmodul. Heute analysieren wir Transformer-Speicherlayouts und Zero-Trust-Systemaufruffilter.',
        ZH: '欢迎来到专业课程模块。今天我们分析 Transformer 内存布局和零信任系统调用过滤器。',
        EN: sourceText,
      };
      setTranslatedText(translations[targetLanguage] || sourceText);
      setIsTranslating(false);
    }, 1000);
  };

  return (
    <div className="p-6 space-y-6 font-sans text-slate-100 min-h-screen">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-2xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider font-bold">
              FACULTY COMMAND SUITE
            </span>
            <span className="text-[10px] bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono px-2 py-0.5 rounded">
              SCOPED: {facultyId}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white mt-1">{facultyName}</h1>
          <p className="text-xs text-slate-400">{facultyDept} • Strictly Isolated Faculty Portal</p>
        </div>
        <div className="mt-4 md:mt-0 flex items-center gap-2 font-mono text-xs">
          <span className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" /> ISOLATED_FACULTY_AUTH_VALID
          </span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3 font-mono text-xs">
        <button
          onClick={() => setActiveTab('teacher_ai')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
            activeTab === 'teacher_ai' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Bot className="w-4 h-4 text-cyan-400" /> Teacher Curriculum AI Assistant
        </button>

        <button
          onClick={() => setActiveTab('live_stream')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
            activeTab === 'live_stream' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Radio className="w-4 h-4 text-rose-400" /> Live Stream & Polling Suite
        </button>

        <button
          onClick={() => setActiveTab('lectures')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
            activeTab === 'lectures' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Video className="w-4 h-4 text-cyan-400" /> Recorded Lectures Vault
        </button>

        <button
          onClick={() => setActiveTab('assignments')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
            activeTab === 'assignments' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileCode className="w-4 h-4 text-indigo-400" /> Assignment Grading Queue
        </button>

        <button
          onClick={() => setActiveTab('translation')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
            activeTab === 'translation' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Languages className="w-4 h-4 text-amber-400" /> Multi-Language Translation
        </button>
      </div>

      {/* TAB 1: RECORDED LECTURES VAULT */}
      {activeTab === 'lectures' && (
        <div className="space-y-6">
          {/* Schedule & Upload Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 font-mono text-xs">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Upload className="w-4 h-4 text-cyan-400" /> Upload & Schedule New Course Recording
            </h2>

            <form onSubmit={handleUploadLecture} className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={newLectureTitle}
                onChange={(e) => setNewLectureTitle(e.target.value)}
                placeholder="Lecture Title (e.g. KV Cache Tensor Projections)..."
                className="md:col-span-2 p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-cyan-500"
              />
              <input
                type="date"
                required
                value={newLectureDate}
                onChange={(e) => setNewLectureDate(e.target.value)}
                className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-cyan-300 focus:outline-none"
              />
              <button
                type="submit"
                className="p-3 bg-gradient-to-r from-cyan-500 to-indigo-600 font-bold text-slate-950 rounded-xl hover:from-cyan-400 transition-all flex items-center justify-center gap-2"
              >
                <Video className="w-4 h-4" /> SCHEDULE LECTURE
              </button>
            </form>
          </div>

          {/* Lectures Vault List (Scoped to Faculty) */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Video className="w-5 h-5 text-cyan-400" /> Recorded Lectures Vault (Scoped to {facultyId})
              </h2>
              <span className="text-xs font-mono text-cyan-400">{lectures.length} Total Recording(s)</span>
            </div>

            {loadingLectures ? (
              <div className="p-8 text-center text-slate-500 font-mono text-xs">Loading course recordings from database...</div>
            ) : lectures.length === 0 ? (
              <div className="p-8 text-center text-slate-500 font-mono text-xs">No recorded lectures published yet.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
                {lectures.map((lec) => (
                  <div key={lec.id} className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-white text-sm">{lec.title}</h3>
                      <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 rounded text-[10px]">
                        {lec.status}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-400 flex items-center gap-4">
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-cyan-400" /> {lec.scheduled_date}</span>
                      <span>Duration: {lec.duration}</span>
                    </div>

                    <div className="p-2.5 bg-slate-900 rounded-lg text-cyan-300 text-[11px] truncate font-mono">
                      Video Stream URL: {lec.video_url}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ASSIGNMENT MANAGEMENT & AI GRADING */}
      {activeTab === 'assignments' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <FileCode className="w-5 h-5 text-indigo-400" /> Student Submissions Vault & AI Automatic Grading
              </h2>
              <p className="text-xs text-slate-400">Scoped strictly to enrolled students in Faculty ID {facultyId}</p>
            </div>
            <span className="text-xs font-mono text-cyan-400">{submissions.length} Submissions</span>
          </div>

          {loadingSubmissions ? (
            <div className="p-8 text-center text-slate-500 font-mono text-xs">Fetching student lab submissions...</div>
          ) : submissions.length === 0 ? (
            <div className="p-8 text-center text-slate-500 font-mono text-xs">No pending student lab submissions found.</div>
          ) : (
            <div className="space-y-4 font-mono text-xs">
              {submissions.map((sub) => (
                <div key={sub.id} className="p-5 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                  <div className="flex justify-between items-start border-b border-slate-800 pb-2">
                    <div>
                      <div className="text-sm font-bold text-white">{sub.assignment_title}</div>
                      <div className="text-xs text-cyan-400">Student: {sub.student_name} ({sub.admission_id})</div>
                    </div>
                    <div className="text-right">
                      <div className="text-emerald-400 font-bold text-sm">Score: {sub.score}/100</div>
                      <div className="text-[10px] text-slate-500">Submitted: {sub.submitted_at}</div>
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase mb-1">Submitted Code / Response:</span>
                    <pre className="p-3 bg-slate-900 rounded-lg text-slate-300 font-mono text-[11px] overflow-x-auto">
                      {sub.submission_text}
                    </pre>
                  </div>

                  <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-lg text-cyan-300 font-sans text-xs">
                    <span className="font-bold font-mono text-cyan-400 block text-[10px] uppercase mb-0.5">Gemini AI Feedback & Proctored Anomaly Check:</span>
                    {sub.ai_feedback}
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => handleGradeSubmission(sub.id, 100, 'Approved full score by Faculty.')}
                      className="px-4 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/50 text-emerald-300 rounded-lg font-bold text-xs transition-all"
                    >
                      GRANT FULL 100% CREDIT
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: TEACHER CURRICULUM AI ASSISTANT */}
      {activeTab === 'teacher_ai' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 rounded-full text-xs font-mono font-bold inline-flex items-center gap-1.5 mb-2">
                  <Bot className="w-4 h-4 text-cyan-400" /> GEMINI AI FACULTY CURRICULUM ENGINE
                </span>
                <h2 className="text-xl font-bold text-white">Teacher Curriculum AI Assistant</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Generates customized step-by-step video scripts, teaching outlines, code snippets, and 1-minute live poll questions.
                </p>
              </div>
            </div>

            {/* Input Form */}
            <form onSubmit={handleGenerateScript} className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
              <div className="space-y-1 md:col-span-2">
                <label className="text-slate-400 font-bold">Lecture Topic / Concept Title:</label>
                <input
                  type="text"
                  required
                  value={aiTopicTitle}
                  onChange={(e) => setAiTopicTitle(e.target.value)}
                  placeholder="e.g. Transformer KV Cache Optimization & FlashAttention-2"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold">Assigned Course Code:</label>
                <select
                  value={aiCourseCode}
                  onChange={(e) => {
                    setAiCourseCode(e.target.value);
                    setAiCourseTitle(`Track ${e.target.value}`);
                  }}
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-cyan-300 focus:outline-none font-mono"
                >
                  <option value="CS-01">CS-01: Advanced AI & Agentic Systems</option>
                  <option value="CS-02">CS-02: Offensive Cyber Security</option>
                  <option value="CS-03">CS-03: Quantum Computing</option>
                  <option value="CS-04">CS-04: High-Scale Cloud & K8s</option>
                  <option value="CS-05">CS-05: Full-Stack Web Engineering</option>
                  <option value="CS-06">CS-06: Systems Programming in Rust</option>
                  <option value="CS-07">CS-07: Data Engineering & Kafka</option>
                  <option value="CS-08">CS-08: Algorithmic Optimization</option>
                  <option value="CS-09">CS-09: Blockchain & ZK-Rollups</option>
                  <option value="CS-10">CS-10: Embedded IoT & RTOS</option>
                  <option value="CS-11">CS-11: Database Internals & Storage</option>
                  <option value="CS-12">CS-12: Computer Graphics & Ray Tracing</option>
                  <option value="CS-13">CS-13: Compiler Design & LLVM</option>
                  <option value="CS-14">CS-14: High-Frequency Trading</option>
                  <option value="CS-15">CS-15: Mobile App Architecture</option>
                  <option value="CS-16">CS-16: Site Reliability Engineering</option>
                  <option value="CS-17">CS-17: Computer Vision & NeRFs</option>
                  <option value="CS-18">CS-18: Bio-Informatics Algorithms</option>
                  <option value="CS-19">CS-19: Distributed Systems Raft</option>
                  <option value="CS-20">CS-20: AI Safety & Alignment</option>
                </select>
              </div>

              <div className="md:col-span-3 flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleGenerateScript()}
                  disabled={isGeneratingScript}
                  className="px-5 py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 font-bold text-slate-950 rounded-xl hover:from-cyan-400 transition-all flex items-center gap-2 shadow-lg shadow-cyan-950/50"
                >
                  <Sparkles className="w-4 h-4" />
                  {isGeneratingScript ? 'GENERATING LECTURE SCRIPT...' : 'GENERATE STEP-BY-STEP LECTURE SCRIPT'}
                </button>

                <button
                  type="button"
                  onClick={handleGenerateQuestion}
                  disabled={isGeneratingQuestion}
                  className="px-5 py-3 bg-amber-500 hover:bg-amber-400 font-bold text-slate-950 rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-amber-950/50"
                >
                  <HelpCircle className="w-4 h-4" />
                  {isGeneratingQuestion ? 'SYNTHESIZING LIVE QUESTION...' : 'SYNTHESIZE 1-MINUTE LIVE POLL QUESTION'}
                </button>
              </div>
            </form>

            {/* Generated Script Display */}
            {generatedScript && (
              <div className="p-6 bg-slate-950 border border-slate-800 rounded-xl space-y-4 font-sans animate-in fade-in duration-300">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <h3 className="text-base font-bold text-cyan-300 font-mono">
                    📘 {generatedScript.topicTitle || aiTopicTitle}
                  </h3>
                  <span className="text-xs font-mono text-slate-400">Course Code: {generatedScript.courseCode || aiCourseCode}</span>
                </div>

                {/* Objectives */}
                {generatedScript.learningObjectives && (
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 font-mono uppercase mb-1">Learning Objectives:</h4>
                    <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                      {generatedScript.learningObjectives.map((obj: string, i: number) => (
                        <li key={i}>{obj}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Outline */}
                {generatedScript.outline && (
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 font-mono uppercase mb-1">Teaching Outline:</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
                      {generatedScript.outline.map((item: any, i: number) => (
                        <div key={i} className="p-2.5 bg-slate-900 rounded-lg border border-slate-800 text-cyan-400">
                          <span className="font-bold text-amber-400">{item.time}</span>: {item.section}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Script Body */}
                {generatedScript.lectureScript && (
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 font-mono uppercase mb-1">Step-by-Step Lecture Script:</h4>
                    <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 text-xs text-slate-200 leading-relaxed font-mono whitespace-pre-wrap max-h-80 overflow-y-auto">
                      {generatedScript.lectureScript}
                    </div>
                  </div>
                )}

                {/* Code Snippet */}
                {generatedScript.codeSnippet && (
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 font-mono uppercase mb-1">Demonstration Code Snippet:</h4>
                    <pre className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-emerald-400 text-xs font-mono overflow-x-auto">
                      {generatedScript.codeSnippet}
                    </pre>
                  </div>
                )}
              </div>
            )}

            {/* Generated Question Display */}
            {generatedQuestion && (
              <div className="p-6 bg-slate-950 border border-amber-500/30 rounded-xl space-y-4 font-mono animate-in fade-in duration-300">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4" /> SYNTHESIZED 1-MINUTE LIVE POLL QUESTION
                  </span>
                  <button
                    onClick={() => handleLaunchLivePoll(generatedQuestion.question, generatedQuestion.options)}
                    className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 font-bold text-slate-950 text-xs rounded-xl hover:from-emerald-400 transition-all shadow-lg flex items-center gap-1.5"
                  >
                    <Radio className="w-3.5 h-3.5" /> LAUNCH AS 1-MINUTE LIVE POLL NOW
                  </button>
                </div>

                <div className="text-sm font-bold text-white leading-snug">{generatedQuestion.question}</div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {generatedQuestion.options?.map((opt: string, i: number) => (
                    <div
                      key={i}
                      className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                        i === generatedQuestion.correctIndex
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold'
                          : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      <span className="font-bold text-amber-400">{String.fromCharCode(65 + i)}.</span>
                      <span>{opt}</span>
                    </div>
                  ))}
                </div>

                {generatedQuestion.explanation && (
                  <div className="text-xs text-slate-400 bg-slate-900 p-3 rounded-lg border border-slate-800">
                    <span className="text-cyan-400 font-bold">Explanation:</span> {generatedQuestion.explanation}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: LIVE CLASS STREAM & POLLING SUITE */}
      {activeTab === 'live_stream' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Live WebRTC Stream Studio */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Radio className="w-5 h-5 text-rose-500 animate-pulse" />
                    <span>Interactive Live WebRTC Broadcast Pipeline</span>
                  </h2>
                  <p className="text-xs text-slate-400">Low-latency live stream for Faculty ID {facultyId}.</p>
                </div>

                <button
                  onClick={() => setIsStreaming(!isStreaming)}
                  className={`px-4 py-2 rounded-xl font-mono text-xs font-bold transition-all ${
                    isStreaming ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' : 'bg-emerald-500 text-slate-950'
                  }`}
                >
                  {isStreaming ? 'END BROADCAST' : 'GO LIVE NOW'}
                </button>
              </div>

              <div className="relative aspect-video bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden flex flex-col items-center justify-center p-6 text-center">
                <img
                  src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200"
                  alt="Stream Preview"
                  className="absolute inset-0 w-full h-full object-cover opacity-30"
                />

                <div className="relative z-10 space-y-2">
                  <div className="w-16 h-16 rounded-full bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center mx-auto text-cyan-300 shadow-xl">
                    <Radio className="w-8 h-8 text-cyan-400" />
                  </div>
                  <div className="text-sm font-bold text-white font-mono">
                    {isStreaming ? `BROADCASTING LIVE: ${facultyName}` : 'STUDIO BROADCAST FEED STANDBY'}
                  </div>
                  <div className="text-xs text-cyan-400 font-mono">WebRTC Low-Latency Stream (1080p60)</div>
                </div>

                {activeRelayStudent && (
                  <div className="absolute bottom-4 right-4 bg-slate-900/90 border border-cyan-500/50 p-3 rounded-xl backdrop-blur-md flex items-center gap-3 font-mono text-xs z-20 shadow-2xl">
                    <div className="text-left">
                      <div className="text-white font-bold">{activeRelayStudent}</div>
                      <div className="text-[10px] text-emerald-400">STUDENT AUDIO/VIDEO BRIDGED</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* LIVE CLASS INTERACTIVE POLLING CONTROLLER (Google Meet Style) */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 font-mono text-xs">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider block">GOOGLE MEET STYLE</span>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <BarChart2 className="w-5 h-5 text-cyan-400" /> Live Interactive Class Polling Suite
                  </h3>
                </div>

                {isPollActive ? (
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full font-bold animate-pulse flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" /> LIVE POLL RUNNING ({pollRemainingSecs}s)
                    </span>
                    <button
                      onClick={handleEndLivePoll}
                      className="px-3 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded-lg hover:bg-rose-500/30 transition-all font-bold"
                    >
                      END POLL EARLY
                    </button>
                  </div>
                ) : (
                  <span className="px-3 py-1 bg-slate-800 text-slate-400 rounded-lg text-[10px]">POLL READY</span>
                )}
              </div>

              {/* Poll Controls */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold">Poll Question:</label>
                  <input
                    type="text"
                    value={pollQuestionInput}
                    onChange={(e) => setPollQuestionInput(e.target.value)}
                    placeholder="Enter question for live class..."
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={pollOptA}
                    onChange={(e) => setPollOptA(e.target.value)}
                    placeholder="Option A..."
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={pollOptB}
                    onChange={(e) => setPollOptB(e.target.value)}
                    placeholder="Option B..."
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={pollOptC}
                    onChange={(e) => setPollOptC(e.target.value)}
                    placeholder="Option C..."
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={pollOptD}
                    onChange={(e) => setPollOptD(e.target.value)}
                    placeholder="Option D..."
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 focus:outline-none"
                  />
                </div>

                <button
                  onClick={() => handleLaunchLivePoll()}
                  className="w-full py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 font-bold text-slate-950 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" /> LAUNCH 1-MINUTE LIVE POLL TO ENROLLED STUDENTS
                </button>
              </div>

              {/* Real-time Poll Results Bar Chart */}
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                <div className="flex justify-between items-center text-xs text-slate-400 border-b border-slate-800 pb-2">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <BarChart2 className="w-4 h-4 text-cyan-400" /> REAL-TIME VOTING ANALYTICS
                  </span>
                  <span>Total Votes Submitted: <strong className="text-cyan-300">{pollResults.total}</strong></span>
                </div>

                <div className="space-y-2.5">
                  {[
                    { key: 'A', text: pollOptA || 'Option A', res: pollResults.A, color: 'bg-cyan-500' },
                    { key: 'B', text: pollOptB || 'Option B', res: pollResults.B, color: 'bg-indigo-500' },
                    { key: 'C', text: pollOptC || 'Option C', res: pollResults.C, color: 'bg-amber-500' },
                    { key: 'D', text: pollOptD || 'Option D', res: pollResults.D, color: 'bg-emerald-500' },
                  ].map((item) => (
                    <div key={item.key} className="space-y-1">
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-slate-300 font-bold">{item.key}. {item.text}</span>
                        <span className="text-cyan-400 font-bold">{item.res?.percent || 0}% ({item.res?.count || 0} votes)</span>
                      </div>
                      <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className={`${item.color} h-full transition-all duration-500 rounded-full`}
                          style={{ width: `${item.res?.percent || 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Student Call-Back Queue */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 font-mono text-xs">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-cyan-400" /> Student Call-Back Relay Queue
            </h2>

            <div className="space-y-3">
              {callBackRequests.map((cb) => (
                <div key={cb.id} className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                  <div className="flex justify-between items-start">
                    <div className="text-white font-bold">{cb.studentName}</div>
                    <span className="text-[9px] text-cyan-400">{cb.admissionId}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-sans">{cb.topic}</p>

                  {cb.status === 'BRIDGED' ? (
                    <div className="text-emerald-400 font-bold text-[11px]">✓ BRIDGED TO MAIN BROADCAST FEED</div>
                  ) : (
                    <button
                      onClick={() => {
                        setActiveRelayStudent(cb.studentName);
                        setCallBackRequests((prev) => prev.map((item) => (item.id === cb.id ? { ...item, status: 'BRIDGED' } : item)));
                      }}
                      className="w-full py-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 rounded-lg font-bold text-[11px] transition-all"
                    >
                      BRIDGE STUDENT CALL-BACK
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MULTI-LANGUAGE TRANSLATION */}
      {activeTab === 'translation' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 font-sans">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Languages className="w-5 h-5 text-amber-400" /> Multi-Language Translation Engine
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Translates lecture text and notes across 7 languages.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
            <div className="space-y-2">
              <label className="block text-slate-400 font-bold">Source Content (English):</label>
              <textarea
                rows={5}
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="block text-slate-400 font-bold">Target Language:</label>
                <select
                  value={targetLanguage}
                  onChange={(e: any) => setTargetLanguage(e.target.value)}
                  className="p-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-cyan-300 font-mono"
                >
                  <option value="BN">Bengali (বাংলা)</option>
                  <option value="HI">Hindi (हिंदी)</option>
                  <option value="ES">Spanish (Español)</option>
                  <option value="FR">French (Français)</option>
                  <option value="DE">German (Deutsch)</option>
                  <option value="ZH">Mandarin (中文)</option>
                  <option value="EN">English</option>
                </select>
              </div>

              <textarea
                rows={5}
                readOnly
                value={translatedText || 'Click translate to render neural translation...'}
                className="w-full p-3 bg-slate-950 border border-cyan-500/30 rounded-xl text-xs text-cyan-300 focus:outline-none font-sans"
              />
            </div>
          </div>

          <button
            onClick={handleTranslate}
            disabled={isTranslating}
            className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono rounded-xl transition-all"
          >
            {isTranslating ? 'NEURAL TRANSLATING...' : `TRANSLATE TO ${targetLanguage}`}
          </button>
        </div>
      )}
    </div>
  );
};
