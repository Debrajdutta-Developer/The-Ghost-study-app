import React, { useState, useEffect } from 'react';
import {
  Video,
  Radio,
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
  BookOpen,
  Users,
  MessageSquare,
  FileCheck,
  Plus,
  Search,
  Filter,
  Eye,
  Check,
  AlertCircle,
  TrendingUp,
  Download,
  Share2,
  Trash2,
  Edit3,
  Mic,
  Monitor,
  Volume2,
  Layers,
  ChevronRight,
  ExternalLink,
  Zap,
  Star,
  Flame,
  Shield,
  FileText
} from 'lucide-react';

interface FacultyDashboardProps {
  user?: any;
  initialTab?: string;
}

export const FacultyDashboardPage: React.FC<FacultyDashboardProps> = ({ user, initialTab = 'overview' }) => {
  const facultyId = user?.faculty_id || user?.facultyId || 'FAC-CS-101';
  const facultyName = user?.full_name || user?.fullName || 'Prof. Sunil Saren (Academic Dean)';
  const facultyDept = user?.department || 'Department of Neural Systems & AI';

  // Map initialTab to faculty sub-tabs
  const getCleanTab = (tab: string): 'overview' | 'curriculum' | 'live_stream' | 'batch_students' | 'doubt_desk' | 'assignments' | 'teacher_ai' | 'analytics' | 'profile' => {
    if (tab === 'faculty_curriculum' || tab === 'curriculum') return 'curriculum';
    if (tab === 'faculty_live_stream' || tab === 'live_stream') return 'live_stream';
    if (tab === 'faculty_batch' || tab === 'batch_students') return 'batch_students';
    if (tab === 'faculty_doubts' || tab === 'doubt_desk') return 'doubt_desk';
    if (tab === 'faculty_grading' || tab === 'assignments') return 'assignments';
    if (tab === 'faculty_ai_copilot' || tab === 'teacher_ai') return 'teacher_ai';
    if (tab === 'faculty_analytics' || tab === 'analytics') return 'analytics';
    if (tab === 'faculty_profile' || tab === 'profile') return 'profile';
    return 'overview';
  };

  const [activeTab, setActiveTab] = useState<'overview' | 'curriculum' | 'live_stream' | 'batch_students' | 'doubt_desk' | 'assignments' | 'teacher_ai' | 'analytics' | 'profile'>(() => getCleanTab(initialTab));

  useEffect(() => {
    if (initialTab) {
      setActiveTab(getCleanTab(initialTab));
    }
  }, [initialTab]);

  // Recorded Lectures & Course Modules State
  const [lectures, setLectures] = useState<any[]>([
    {
      id: 'lec-1',
      title: 'Module 1: Attention Tensor Projections & KV Cache Sizing',
      chapter: 'Transformer Architectures',
      scheduled_date: '2026-08-14',
      duration: '52 mins',
      status: 'PUBLISHED',
      video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      views: 312,
      dppCount: 5,
      notesAttached: true,
    },
    {
      id: 'lec-2',
      title: 'Module 2: PagedAttention & Continuous Batching Scheduling',
      chapter: 'High-Throughput Inference',
      scheduled_date: '2026-08-16',
      duration: '48 mins',
      status: 'PUBLISHED',
      video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      views: 289,
      dppCount: 5,
      notesAttached: true,
    },
    {
      id: 'lec-3',
      title: 'Module 3: Zero-Trust eBPF Kernel Memory Ring Buffers',
      chapter: 'Operating System Cybernetics',
      scheduled_date: '2026-08-18',
      duration: '60 mins',
      status: 'SCHEDULED',
      video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      views: 0,
      dppCount: 4,
      notesAttached: false,
    },
  ]);

  const [loadingLectures, setLoadingLectures] = useState(false);
  const [showAddLectureModal, setShowAddLectureModal] = useState(false);
  const [newLectureTitle, setNewLectureTitle] = useState('');
  const [newLectureChapter, setNewLectureChapter] = useState('Neural Network Compilers');
  const [newLectureDate, setNewLectureDate] = useState('2026-08-19');
  const [newLectureDuration, setNewLectureDuration] = useState('45 mins');
  const [newLectureVideoUrl, setNewLectureVideoUrl] = useState('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4');
  const [newLectureNotes, setNewLectureNotes] = useState('# Verified Lecture Notes\n\n- FlashAttention-3 Kernel Optimization\n- Shared Memory Tiling & Warp Shuffle Intrinsics');

  // Enrolled Batch & Students State
  const [selectedBatch, setSelectedBatch] = useState('Batch 2026 Alpha (Morning)');
  const [studentSearchQuery, setStudentSearchQuery] = useState('');
  const [batchStudents, setBatchStudents] = useState<any[]>([
    {
      id: 'st-1',
      admissionId: 'GHOST-2026-8801',
      fullName: 'Alex Mercer',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
      track: 'AI & Neural Systems',
      progress: 92,
      dppsSolved: '18 / 20',
      mockAvg: '94%',
      attendance: '96%',
      status: 'TOP_PERFORMER',
    },
    {
      id: 'st-2',
      admissionId: 'GHOST-2026-9902',
      fullName: 'Sarah Connor',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
      track: 'AI & Neural Systems',
      progress: 88,
      dppsSolved: '16 / 20',
      mockAvg: '89%',
      attendance: '91%',
      status: 'ON_TRACK',
    },
    {
      id: 'st-3',
      admissionId: 'GHOST-2025-SS01',
      fullName: 'Sunil Soren',
      avatarUrl: '/sunil-soren-photo.jpg',
      track: 'Smart AI Plus & Neural Systems',
      progress: 98,
      dppsSolved: '20 / 20',
      mockAvg: '99%',
      attendance: '100%',
      status: 'TOP_PERFORMER',
    },
    {
      id: 'st-4',
      admissionId: 'GHOST-2026-1104',
      fullName: 'Rohan Sharma',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
      track: 'AI & Neural Systems',
      progress: 64,
      dppsSolved: '9 / 20',
      mockAvg: '68%',
      attendance: '74%',
      status: 'NEEDS_ATTENTION',
    },
    {
      id: 'st-5',
      admissionId: 'GHOST-2026-7705',
      fullName: 'Priya Banerjee',
      avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200',
      track: 'AI & Neural Systems',
      progress: 85,
      dppsSolved: '17 / 20',
      mockAvg: '86%',
      attendance: '90%',
      status: 'ON_TRACK',
    },
  ]);

  // Batch Announcement State
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [announcementText, setAnnouncementText] = useState('');
  const [announcementSuccess, setAnnouncementSuccess] = useState(false);

  // Student Doubts Resolution Desk State
  const [doubts, setDoubts] = useState<any[]>([
    {
      id: 'dbt-1',
      studentName: 'Alex Mercer',
      admissionId: 'GHOST-2026-8801',
      topic: 'Transformer Attention KV Cache Memory Contiguity',
      question: 'Sir, during autoregressive decoding, why is static contiguous tensor allocation preferred over dynamically growing torch.cat tensors in VRAM?',
      codeSnippet: 'torch.cat([cached_kv, new_kv], dim=-2) # Why does this trigger CUDA reallocation lag?',
      status: 'RESOLVED',
      timestamp: '2 hours ago',
      facultyAnswer: 'Dynamic concatenation (torch.cat) invokes cudaMallocAsync / memory fragmentation across every token step. Pre-allocating contiguous static ring buffers with PagedAttention guarantees O(1) pointer updates without reallocation stalls.',
    },
    {
      id: 'dbt-2',
      studentName: 'Rohan Sharma',
      admissionId: 'GHOST-2026-1104',
      topic: 'DPP-04 Question 3: Matrix Multiplication Tiling',
      question: 'How do we calculate the optimal block size for shared memory tiling when the L1 cache size is strictly 128KB?',
      codeSnippet: '',
      status: 'PENDING',
      timestamp: '45 mins ago',
      facultyAnswer: '',
    },
    {
      id: 'dbt-3',
      studentName: 'Priya Banerjee',
      admissionId: 'GHOST-2026-7705',
      topic: 'Khatar Note (খাতার নোট) Submission Verification',
      question: 'Sir, I have submitted the handwritten mathematical derivation of FlashAttention online softmax rescale. Could you verify if step 4 normalization is correct?',
      codeSnippet: '',
      status: 'PENDING',
      timestamp: '15 mins ago',
      facultyAnswer: '',
    },
  ]);

  const [activeDoubtId, setActiveDoubtId] = useState<string | null>('dbt-2');
  const [facultyDoubtAnswerInput, setFacultyDoubtAnswerInput] = useState('');
  const [doubtAnswerSuccess, setDoubtAnswerSuccess] = useState(false);

  // Student Submissions & Grading State
  const [submissions, setSubmissions] = useState<any[]>([
    {
      id: 'sub-1',
      student_id: 'GHOST-2026-8801',
      studentName: 'Alex Mercer',
      assignment_title: 'Lab 01: FlashAttention CUDA Kernel Implementation',
      submitted_at: '2026-08-16 14:32',
      score: 95,
      type: 'CODE_LAB',
      submission_content: '// CUDA Kernel for Softmax Rescale\n__global__ void flash_attn_fwd_kernel(const float* Q, const float* K, const float* V, float* O) {\n    extern __shared__ float sram[];\n    // Tiled matrix multiply with warp shuffle intrinsics\n}',
      ai_feedback: 'Exceptional memory coalescing and warp level reductions. Verified 4.2x speedup over standard baseline.',
    },
    {
      id: 'sub-2',
      student_id: 'GHOST-2026-1104',
      studentName: 'Rohan Sharma',
      assignment_title: 'Lab 02: PagedAttention Block Allocator',
      submitted_at: '2026-08-16 18:15',
      score: null,
      type: 'CODE_LAB',
      submission_content: 'class BlockTableManager:\n    def __init__(self, block_size=16):\n        self.free_blocks = list(range(1024))\n    def allocate(self):\n        return self.free_blocks.pop(0)',
      ai_feedback: 'Basic block allocator implemented, but lacks garbage collection when context tokens are evicted.',
    },
    {
      id: 'sub-3',
      student_id: 'GHOST-2026-7705',
      studentName: 'Priya Banerjee',
      assignment_title: 'Handwritten Khatar Note (খাতার নোট): Softmax Derivation',
      submitted_at: '2026-08-17 09:10',
      score: null,
      type: 'HANDWRITTEN_NOTE',
      submission_content: 'OCR Scanned Text: m_i = max(m_{i-1}, row_max(S_i))\nd_i = d_{i-1} * exp(m_{i-1} - m_i) + sum(exp(S_i - m_i))\nO_i = diag(d_{i-1}/d_i * exp(m_{i-1} - m_i)) * O_{i-1} + exp(S_i - m_i) * V_i',
      ai_feedback: 'OCR Confidence 98.4%. Mathematical equations correctly follow the standard Tri Dao FlashAttention proof.',
    },
  ]);

  const [activeGradingSubId, setActiveGradingSubId] = useState<string | null>('sub-2');
  const [manualScoreInput, setManualScoreInput] = useState<number>(85);
  const [manualFeedbackInput, setManualFeedbackInput] = useState('Good structural logic. Make sure to add boundary checks for empty block pools.');
  const [gradeSuccess, setGradeSuccess] = useState(false);

  // Live Stream & Call-Back State
  const [isStreaming, setIsStreaming] = useState(false);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [callBackRequests, setCallBackRequests] = useState([
    { id: 'cb-1', studentName: 'Alex Mercer', admissionId: 'GHOST-2026-8801', topic: 'KV Cache Memory Contiguity Question', status: 'WAITING' },
    { id: 'cb-2', studentName: 'Sarah Connor', admissionId: 'GHOST-2026-9902', topic: 'eBPF Ring Buffer Overflow Bypass', status: 'WAITING' },
  ]);
  const [activeRelayStudent, setActiveRelayStudent] = useState<string | null>(null);

  // Live Polling State (PW / Google Meet Style)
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
    total: 38,
    A: { count: 32, percent: 84 },
    B: { count: 4, percent: 11 },
    C: { count: 1, percent: 3 },
    D: { count: 1, percent: 2 },
  });

  // Teacher Curriculum AI Assistant State
  const [aiTopicTitle, setAiTopicTitle] = useState('Transformer Memory Optimization & KV Cache Allocation');
  const [aiCourseCode, setAiCourseCode] = useState('CS-01');
  const [aiCourseTitle, setAiCourseTitle] = useState('Advanced AI, LLMs & Agentic Systems');
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [generatedScript, setGeneratedScript] = useState<any>(null);

  const [isGeneratingQuestion, setIsGeneratingQuestion] = useState(false);
  const [generatedQuestion, setGeneratedQuestion] = useState<any>(null);

  // Multi-Language Translation State
  const [targetLanguage, setTargetLanguage] = useState<'BN' | 'HI' | 'ES' | 'FR' | 'DE' | 'ZH' | 'EN'>('BN');
  const [sourceText, setSourceText] = useState(
    'Welcome to the specialized course module. Today we analyze transformer memory layouts, FlashAttention-3 kernels, and zero-trust syscall filters.'
  );
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);

  // Poll Active Live Poll Analytics Every 2s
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
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleLaunchLivePoll = async (customQ?: string, customOpts?: string[]) => {
    const question = customQ || pollQuestionInput;
    const options = customOpts || [pollOptA, pollOptB, pollOptC, pollOptD];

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
      // Local fallback simulator
      setIsPollActive(true);
      setPollRemainingSecs(60);
    }
  };

  const handleEndLivePoll = async () => {
    try {
      await fetch('/api/live-poll/end', { method: 'POST' });
    } catch (err) {
      console.error(err);
    }
    setIsPollActive(false);
    setActivePoll(null);
  };

  const handleCreateNewLecture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLectureTitle.trim()) return;

    const newLec = {
      id: `lec-${Date.now()}`,
      title: newLectureTitle,
      chapter: newLectureChapter,
      scheduled_date: newLectureDate,
      duration: newLectureDuration,
      status: 'PUBLISHED',
      video_url: newLectureVideoUrl,
      views: 0,
      dppCount: 5,
      notesAttached: true,
    };

    setLectures([newLec, ...lectures]);
    setShowAddLectureModal(false);
    setNewLectureTitle('');
  };

  const handleSendAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementText.trim()) return;
    setAnnouncementSuccess(true);
    setTimeout(() => {
      setAnnouncementSuccess(false);
      setShowAnnouncementModal(false);
      setAnnouncementText('');
    }, 1500);
  };

  const handlePostDoubtAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDoubtId || !facultyDoubtAnswerInput.trim()) return;

    setDoubts((prev) =>
      prev.map((d) =>
        d.id === activeDoubtId
          ? { ...d, status: 'RESOLVED', facultyAnswer: facultyDoubtAnswerInput }
          : d
      )
    );
    setDoubtAnswerSuccess(true);
    setTimeout(() => {
      setDoubtAnswerSuccess(false);
      setFacultyDoubtAnswerInput('');
    }, 1500);
  };

  const handleSubmitGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGradingSubId) return;

    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === activeGradingSubId
          ? { ...s, score: manualScoreInput, ai_feedback: manualFeedbackInput }
          : s
      )
    );
    setGradeSuccess(true);
    setTimeout(() => {
      setGradeSuccess(false);
    }, 1500);
  };

  const handleGenerateAiScript = async () => {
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
      // Fallback
      setGeneratedScript({
        topicTitle: aiTopicTitle,
        learningObjectives: [
          'Master KV Cache allocation geometry in VRAM',
          'Understand memory bandwidth constraints in autoregressive decode steps',
          'Implement PagedAttention block pointer mapping',
        ],
        blackboardPoints: [
          'Equation 1: KV Memory = 2 * n_layers * n_heads * d_head * seq_len * precision',
          'Equation 2: Memory Bandwidth Utilization = (Bytes Fetched / Latency) / Max_Bandwidth',
        ],
      });
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleGenerateAiQuestion = async () => {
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

  const handleTranslate = () => {
    setIsTranslating(true);
    setTimeout(() => {
      const translations: Record<string, string> = {
        BN: 'বিশেষায়িত কোর্স মডিউলে স্বাগতম। আজ আমরা ট্রান্সফরমার মেমরি লেআউট, ফ্ল্যাশঅ্যাটেনশন-৩ কার্নেল এবং জিরো-ট্রাস্ট সিস্টেম কল ফিল্টার বিশ্লেষণ করব।',
        HI: 'विशेष पाठ्यक्रम मॉड्यूल में आपका स्वागत है। आज हम ट्रांसफार्मर मेमोरी लेआउट, फ्लैशअटेंशन-3 कर्नेल और ज़ीरो-ट्रस्ट सिस्टम कॉल फ़िल्टर का विश्लेषण करेंगे।',
        ES: 'Bienvenido al módulo del curso especializado. Hoy analizamos los diseños de memoria de transformadores, los núcleos de FlashAttention-3 y los filtros de llamadas del sistema de confianza cero.',
        FR: 'Bienvenue dans le module de cours spécialisé. Aujourd’hui, nous analysons les dispositions de mémoire de transformateur, les noyaux FlashAttention-3 et les filtres d’appels système zero-trust.',
        DE: 'Willkommen beim spezialisierten Kursmodul. Heute analysieren wir Transformer-Speicherlayouts, FlashAttention-3-Kernel und Zero-Trust-Systemaufruffilter.',
        ZH: '欢迎来到专业课程模块。今天我们分析 Transformer 内存布局、FlashAttention-3 内核和零信任系统调用过滤器。',
        EN: sourceText,
      };
      setTranslatedText(translations[targetLanguage] || sourceText);
      setIsTranslating(false);
    }, 800);
  };

  return (
    <div className="p-6 space-y-6 font-sans text-slate-100 min-h-screen">
      {/* Top Header Banner */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-2xl gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider font-bold">
              FACULTY INSTRUCTOR SUITE (ALLEN / PW / IIT LEVEL)
            </span>
            <span className="text-[10px] bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono px-2 py-0.5 rounded">
              ID: {facultyId}
            </span>
            <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono px-2 py-0.5 rounded flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> VERIFIED DEAN INSTRUCTOR
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white mt-1.5">{facultyName}</h1>
          <p className="text-xs text-slate-400">{facultyDept} • Course & Batch Operations</p>
        </div>

        {/* Quick Instructor Metrics */}
        <div className="flex items-center gap-3 flex-wrap font-mono text-xs">
          <div className="px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <div>
              <div className="text-slate-400 text-[10px]">Faculty Rating</div>
              <div className="text-white font-bold">4.96 / 5.0</div>
            </div>
          </div>

          <div className="px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-400" />
            <div>
              <div className="text-slate-400 text-[10px]">Enrolled Students</div>
              <div className="text-white font-bold">348 Students</div>
            </div>
          </div>

          <div className="px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl flex items-center gap-2">
            <Zap className="w-4 h-4 text-emerald-400" />
            <div>
              <div className="text-slate-400 text-[10px]">Doubts SLA</div>
              <div className="text-emerald-400 font-bold">98.4% (avg 14m)</div>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Sub-Tab Navigation Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800 font-mono text-xs scrollbar-none">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'overview'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-950'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Layers className="w-4 h-4" /> Command Overview
        </button>

        <button
          onClick={() => setActiveTab('curriculum')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'curriculum'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-950'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <BookOpen className="w-4 h-4" /> Course & Curriculum Builder
          <span className="px-1.5 py-0.2 bg-slate-800 text-[10px] rounded text-slate-300">Modules & DPP</span>
        </button>

        <button
          onClick={() => setActiveTab('live_stream')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'live_stream'
              ? 'bg-rose-500 text-white font-bold shadow-md shadow-rose-950'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Radio className="w-4 h-4 text-rose-400" /> Live Classroom & Polling Studio
          <span className="px-1.5 py-0.2 bg-rose-950 text-rose-300 text-[10px] rounded">Live</span>
        </button>

        <button
          onClick={() => setActiveTab('batch_students')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'batch_students'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-950'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Users className="w-4 h-4" /> Enrolled Batch & Students
        </button>

        <button
          onClick={() => setActiveTab('doubt_desk')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'doubt_desk'
              ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-950'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <MessageSquare className="w-4 h-4 text-amber-400" /> Doubt Resolution Desk
          <span className="px-1.5 py-0.2 bg-amber-950 text-amber-300 text-[10px] rounded">2 Pending</span>
        </button>

        <button
          onClick={() => setActiveTab('assignments')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'assignments'
              ? 'bg-indigo-500 text-white font-bold shadow-md shadow-indigo-950'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <FileCheck className="w-4 h-4" /> Evaluation & Grading Suite
        </button>

        <button
          onClick={() => setActiveTab('teacher_ai')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'teacher_ai'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-950'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Sparkles className="w-4 h-4 text-cyan-400" /> Teacher AI Co-Pilot
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'analytics'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-950'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <BarChart2 className="w-4 h-4" /> Analytics & Ratings
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'profile'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-950'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Award className="w-4 h-4" /> Faculty ID Badge
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SUB-TAB 1: COMMAND OVERVIEW */}
      {/* ========================================================================= */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Quick Action Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono text-xs">
            <button
              onClick={() => setActiveTab('live_stream')}
              className="p-5 bg-gradient-to-br from-rose-950/40 to-slate-900 border border-rose-500/30 hover:border-rose-500/60 rounded-2xl text-left space-y-3 group transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
                <Radio className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="font-bold text-white text-sm">Start Live Lecture</div>
                <div className="text-slate-400 text-[11px] mt-1 font-sans">Launch interactive broadcast with in-class live polls</div>
              </div>
              <div className="text-rose-400 flex items-center gap-1 font-bold">
                Launch Broadcast <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </button>

            <button
              onClick={() => setShowAddLectureModal(true)}
              className="p-5 bg-gradient-to-br from-cyan-950/40 to-slate-900 border border-cyan-500/30 hover:border-cyan-500/60 rounded-2xl text-left space-y-3 group transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                <Plus className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-white text-sm">Publish New Module / DPP</div>
                <div className="text-slate-400 text-[11px] mt-1 font-sans">Upload video recording, add daily practice questions & notes</div>
              </div>
              <div className="text-cyan-400 flex items-center gap-1 font-bold">
                Open Curriculum Studio <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </button>

            <button
              onClick={() => setActiveTab('doubt_desk')}
              className="p-5 bg-gradient-to-br from-amber-950/40 to-slate-900 border border-amber-500/30 hover:border-amber-500/60 rounded-2xl text-left space-y-3 group transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-white text-sm">Answer Student Doubts</div>
                <div className="text-slate-400 text-[11px] mt-1 font-sans">2 pending conceptual questions from enrolled batch</div>
              </div>
              <div className="text-amber-400 flex items-center gap-1 font-bold">
                Open Doubt Inbox <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </button>

            <button
              onClick={() => setShowAnnouncementModal(true)}
              className="p-5 bg-gradient-to-br from-indigo-950/40 to-slate-900 border border-indigo-500/30 hover:border-indigo-500/60 rounded-2xl text-left space-y-3 group transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-white text-sm">Broadcast Notice</div>
                <div className="text-slate-400 text-[11px] mt-1 font-sans">Dispatch push alert / schedule notice to 348 students</div>
              </div>
              <div className="text-indigo-400 flex items-center gap-1 font-bold">
                Compose Notice <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </button>
          </div>

          {/* Institutional Highlights & Batch Health */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Recent Modules & Engagement */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-base font-bold text-white flex items-center gap-2 font-mono">
                    <BookOpen className="w-4 h-4 text-cyan-400" /> Active Course Modules ({lectures.length})
                  </h2>
                  <button
                    onClick={() => setActiveTab('curriculum')}
                    className="text-xs font-mono text-cyan-400 hover:underline"
                  >
                    View All in Curriculum Builder →
                  </button>
                </div>

                <div className="space-y-3 font-mono text-xs">
                  {lectures.map((lec) => (
                    <div key={lec.id} className="p-4 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="font-bold text-white text-sm">{lec.title}</div>
                        <div className="text-slate-400 text-[11px] flex items-center gap-3">
                          <span>Chapter: {lec.chapter}</span>
                          <span>•</span>
                          <span>{lec.duration}</span>
                          <span>•</span>
                          <span className="text-cyan-400">{lec.views} Student Views</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-2.5 py-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 rounded text-[10px]">
                          {lec.status}
                        </span>
                        <span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded text-[10px]">
                          {lec.dppCount} DPPs Attached
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 1 Col: Urgent Attention Alerts */}
            <div className="space-y-6 font-mono text-xs">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400" /> Actionable Teaching Tasks
                </h3>

                <div className="space-y-3">
                  <div
                    onClick={() => setActiveTab('doubt_desk')}
                    className="p-3 bg-amber-950/20 border border-amber-500/30 rounded-xl space-y-1 cursor-pointer hover:bg-amber-950/40 transition-all"
                  >
                    <div className="flex justify-between items-center text-amber-300 font-bold">
                      <span>2 Pending Doubts</span>
                      <span className="text-[10px] bg-amber-500/20 px-2 py-0.5 rounded">Action Required</span>
                    </div>
                    <p className="text-slate-400 text-[11px] font-sans">Students in Batch Alpha asked about Matrix Shared Memory Tiling.</p>
                  </div>

                  <div
                    onClick={() => setActiveTab('assignments')}
                    className="p-3 bg-indigo-950/20 border border-indigo-500/30 rounded-xl space-y-1 cursor-pointer hover:bg-indigo-950/40 transition-all"
                  >
                    <div className="flex justify-between items-center text-indigo-300 font-bold">
                      <span>3 Submissions to Grade</span>
                      <span className="text-[10px] bg-indigo-500/20 px-2 py-0.5 rounded">Pending</span>
                    </div>
                    <p className="text-slate-400 text-[11px] font-sans">Lab 02 and Handwritten Khatar Note scans waiting for review.</p>
                  </div>

                  <div
                    onClick={() => setActiveTab('live_stream')}
                    className="p-3 bg-rose-950/20 border border-rose-500/30 rounded-xl space-y-1 cursor-pointer hover:bg-rose-950/40 transition-all"
                  >
                    <div className="flex justify-between items-center text-rose-300 font-bold">
                      <span>Tomorrow's Live Broadcast</span>
                      <span className="text-[10px] bg-rose-500/20 px-2 py-0.5 rounded">10:00 AM IST</span>
                    </div>
                    <p className="text-slate-400 text-[11px] font-sans">Topic: Zero-Trust eBPF Ring Buffers & Memory Safety.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: COURSE & CURRICULUM BUILDER */}
      {/* ========================================================================= */}
      {activeTab === 'curriculum' && (
        <div className="space-y-6">
          {/* Header Action */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-900 border border-slate-800 p-5 rounded-2xl gap-4 font-mono text-xs">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-cyan-400" /> Course Curriculum & Lesson Architect
              </h2>
              <p className="text-slate-400 font-sans mt-0.5">Manage chapters, video lectures, Daily Practice Problems (DPP), and verified handwritten notes for enrolled students.</p>
            </div>
            <button
              onClick={() => setShowAddLectureModal(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 font-bold rounded-xl flex items-center gap-2 hover:from-cyan-400 transition-all shrink-0"
            >
              <Plus className="w-4 h-4" /> ADD NEW LESSON & DPP
            </button>
          </div>

          {/* Module List */}
          <div className="space-y-4">
            {lectures.map((lec, idx) => (
              <div key={lec.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 font-mono text-xs">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-300 rounded font-bold">
                        LESSON {idx + 1}
                      </span>
                      <span className="text-slate-400">• Chapter: {lec.chapter}</span>
                    </div>
                    <h3 className="text-base font-bold text-white">{lec.title}</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-xl font-bold">
                      {lec.status}
                    </span>
                    <button className="p-2 bg-slate-950 border border-slate-800 hover:border-cyan-500/50 rounded-xl text-slate-300">
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Lesson Contents Breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5">
                    <div className="text-slate-400 text-[10px] flex items-center gap-1.5">
                      <Video className="w-3.5 h-3.5 text-cyan-400" /> Video Lecture Stream
                    </div>
                    <div className="text-white font-bold truncate">{lec.video_url}</div>
                    <div className="text-slate-500 text-[10px]">Duration: {lec.duration} • Scheduled: {lec.scheduled_date}</div>
                  </div>

                  <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5">
                    <div className="text-slate-400 text-[10px] flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-400" /> Daily Practice Problems (DPP)
                    </div>
                    <div className="text-amber-400 font-bold">{lec.dppCount} Practice Questions Configured</div>
                    <div className="text-slate-500 text-[10px]">Includes Step-by-Step Derivations (+4 / -1 Marking)</div>
                  </div>

                  <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5">
                    <div className="text-slate-400 text-[10px] flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-indigo-400" /> Verified Class Notes (খাতার নোট)
                    </div>
                    <div className="text-indigo-300 font-bold">
                      {lec.notesAttached ? 'PDF & DOCX Attached' : 'Pending Upload'}
                    </div>
                    <div className="text-slate-500 text-[10px]">1-Click Export ready for enrolled students</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: LIVE BROADCAST STUDIO & IN-CLASS POLLING */}
      {/* ========================================================================= */}
      {activeTab === 'live_stream' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-mono text-xs">
          {/* Left 2 Cols: Broadcast Video Console & Real-time In-Class Poll Launcher */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping" />
                  <h2 className="text-base font-bold text-white">Live Classroom Broadcast Studio</h2>
                </div>
                <span className="px-2.5 py-1 bg-rose-500/10 text-rose-400 border border-rose-500/30 rounded font-bold">
                  {isStreaming ? 'STREAMING LIVE (1080p60)' : 'STANDBY MODE'}
                </span>
              </div>

              {/* WebRTC Video Canvas Simulator */}
              <div className="relative aspect-video bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden flex flex-col items-center justify-center">
                {isStreaming ? (
                  <div className="w-full h-full relative">
                    <video
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover"
                      src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
                    />
                    <div className="absolute top-4 left-4 bg-rose-600 px-3 py-1 rounded text-white font-bold text-xs flex items-center gap-1.5 shadow-lg">
                      <span className="w-2 h-2 rounded-full bg-white animate-pulse" /> LIVE • 312 Students Connected
                    </div>
                    <div className="absolute bottom-4 left-4 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800 text-cyan-300 text-xs">
                      Instructor: {facultyName}
                    </div>
                  </div>
                ) : (
                  <div className="text-center space-y-3 p-6">
                    <Radio className="w-12 h-12 text-slate-700 mx-auto" />
                    <div className="text-slate-400 text-sm font-bold">Instructor Broadcast Feed is Currently Offline</div>
                    <p className="text-slate-500 text-xs max-w-sm font-sans">Click Start Broadcast to transmit 1080p lecture feed to enrolled students.</p>
                  </div>
                )}
              </div>

              {/* Studio Controls */}
              <div className="flex items-center justify-between flex-wrap gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsStreaming(!isStreaming)}
                    className={`px-5 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 ${
                      isStreaming
                        ? 'bg-rose-600 hover:bg-rose-500 text-white'
                        : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    }`}
                  >
                    <Radio className="w-4 h-4" /> {isStreaming ? 'END BROADCAST' : 'START BROADCAST'}
                  </button>

                  <button
                    onClick={() => setIsMicMuted(!isMicMuted)}
                    className={`p-2.5 rounded-xl border transition-all ${
                      isMicMuted
                        ? 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setIsScreenSharing(!isScreenSharing)}
                    className={`p-2.5 rounded-xl border transition-all ${
                      isScreenSharing
                        ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    <Monitor className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-slate-400 text-xs flex items-center gap-2">
                  <span>Server Ingress:</span>
                  <span className="text-emerald-400 font-bold">rtmp://live.institute.internal/hls</span>
                </div>
              </div>
            </div>

            {/* LIVE IN-CLASS POLLING ENGINE (PW / GOOGLE MEET STYLE) */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <BarChart2 className="w-4 h-4 text-cyan-400" /> Real-Time In-Class Polling (PW / Meet Style)
                  </h3>
                  <p className="text-slate-400 text-[11px] font-sans">Trigger instant concept check polls directly on connected student classroom screens.</p>
                </div>
                {isPollActive && (
                  <span className="px-3 py-1 bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-xl font-bold flex items-center gap-1.5 animate-pulse">
                    <Clock className="w-3.5 h-3.5" /> LIVE IN PROGRESS ({pollRemainingSecs}s)
                  </span>
                )}
              </div>

              {/* Polling Input Form */}
              <div className="space-y-3">
                <input
                  type="text"
                  value={pollQuestionInput}
                  onChange={(e) => setPollQuestionInput(e.target.value)}
                  placeholder="Poll Question (e.g. What is the bottleneck during autoregressive token generation?)..."
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-cyan-500"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={pollOptA}
                    onChange={(e) => setPollOptA(e.target.value)}
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-cyan-300 text-xs"
                  />
                  <input
                    type="text"
                    value={pollOptB}
                    onChange={(e) => setPollOptB(e.target.value)}
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 text-xs"
                  />
                  <input
                    type="text"
                    value={pollOptC}
                    onChange={(e) => setPollOptC(e.target.value)}
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 text-xs"
                  />
                  <input
                    type="text"
                    value={pollOptD}
                    onChange={(e) => setPollOptD(e.target.value)}
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 text-xs"
                  />
                </div>

                <div className="flex items-center gap-3 pt-1">
                  {isPollActive ? (
                    <button
                      onClick={handleEndLivePoll}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl"
                    >
                      END POLL & REVEAL RESULTS
                    </button>
                  ) : (
                    <button
                      onClick={() => handleLaunchLivePoll()}
                      className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 font-bold rounded-xl hover:from-cyan-400"
                    >
                      🚀 LAUNCH 60-SEC POLL TO STUDENTS
                    </button>
                  )}

                  <button
                    onClick={handleGenerateAiQuestion}
                    disabled={isGeneratingQuestion}
                    className="px-4 py-2 bg-slate-950 border border-slate-800 hover:border-cyan-500/50 text-cyan-300 rounded-xl flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> {isGeneratingQuestion ? 'Generating...' : 'AI Generate Hard Poll'}
                  </button>
                </div>
              </div>

              {/* Real-time Voting Bar Chart */}
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white">Live Voting Distribution ({pollResults.total} Votes Cast)</span>
                  <span className="text-cyan-400">Updates live every 1.5s</span>
                </div>

                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-cyan-300">{pollOptA}</span>
                      <span className="font-bold text-cyan-400">{pollResults.A.percent}% ({pollResults.A.count} votes)</span>
                    </div>
                    <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                      <div className="h-full bg-cyan-500 rounded-full transition-all duration-500" style={{ width: `${pollResults.A.percent}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-slate-300">{pollOptB}</span>
                      <span className="font-bold text-slate-400">{pollResults.B.percent}% ({pollResults.B.count} votes)</span>
                    </div>
                    <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${pollResults.B.percent}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-slate-300">{pollOptC}</span>
                      <span className="font-bold text-slate-400">{pollResults.C.percent}% ({pollResults.C.count} votes)</span>
                    </div>
                    <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                      <div className="h-full bg-slate-600 rounded-full transition-all duration-500" style={{ width: `${pollResults.C.percent}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-slate-300">{pollOptD}</span>
                      <span className="font-bold text-slate-400">{pollResults.D.percent}% ({pollResults.D.count} votes)</span>
                    </div>
                    <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                      <div className="h-full bg-slate-600 rounded-full transition-all duration-500" style={{ width: `${pollResults.D.percent}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right 1 Col: Live Student Doubt Call-Back Queue */}
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-cyan-400" /> Student Call-Back Queue
                </h3>
                <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-400 rounded text-[10px]">
                  {callBackRequests.length} in queue
                </span>
              </div>
              <p className="text-slate-400 text-[11px] font-sans">Enrolled students requesting live audio relay to ask doubt during class.</p>

              <div className="space-y-3">
                {callBackRequests.map((req) => (
                  <div key={req.id} className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-bold text-white">{req.studentName}</div>
                        <div className="text-[10px] text-slate-500">{req.admissionId}</div>
                      </div>
                      <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded text-[10px]">
                        {req.status}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-300 bg-slate-900 p-2 rounded">
                      Topic: {req.topic}
                    </div>

                    <button
                      onClick={() => setActiveRelayStudent(req.studentName)}
                      className="w-full py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 text-slate-950 font-bold rounded-lg text-xs transition-all"
                    >
                      CONNECT LIVE RELAY
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 4: ENROLLED BATCH & STUDENTS */}
      {/* ========================================================================= */}
      {activeTab === 'batch_students' && (
        <div className="space-y-6 font-mono text-xs">
          {/* Batch Selector & Search Bar */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 border border-slate-800 p-5 rounded-2xl gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <select
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
                className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="Batch 2026 Alpha (Morning)">Batch 2026 Alpha (Morning) — 182 Students</option>
                <option value="Batch 2026 Beta (Evening)">Batch 2026 Beta (Evening) — 166 Students</option>
              </select>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="text"
                  value={studentSearchQuery}
                  onChange={(e) => setStudentSearchQuery(e.target.value)}
                  placeholder="Search student by name or ID..."
                  className="pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-cyan-500 w-64"
                />
              </div>
            </div>

            <button
              onClick={() => setShowAnnouncementModal(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 font-bold rounded-xl flex items-center gap-2 hover:from-cyan-400 transition-all shrink-0"
            >
              <Send className="w-4 h-4" /> BROADCAST BATCH NOTICE
            </button>
          </div>

          {/* Student Roster Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center">
              <span className="font-bold text-white">Enrolled Students Roster ({batchStudents.length} Active in view)</span>
              <span className="text-slate-400 text-[11px]">Synced with Dean Enrollment Registry</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                  <tr>
                    <th className="p-3.5">Student / ID</th>
                    <th className="p-3.5">Track</th>
                    <th className="p-3.5">Lecture Progress</th>
                    <th className="p-3.5">DPPs Solved</th>
                    <th className="p-3.5">Mock Test Avg</th>
                    <th className="p-3.5">Attendance</th>
                    <th className="p-3.5">Academic Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {batchStudents.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-950/40 transition-colors">
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <img src={st.avatarUrl} alt={st.fullName} className="w-8 h-8 rounded-full border border-slate-700 object-cover" />
                          <div>
                            <div className="font-bold text-white">{st.fullName}</div>
                            <div className="text-[10px] text-cyan-400 font-mono">{st.admissionId}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5 text-slate-300">{st.track}</td>
                      <td className="p-3.5">
                        <div className="space-y-1">
                          <div className="text-white font-bold">{st.progress}%</div>
                          <div className="w-24 h-1.5 bg-slate-950 rounded-full overflow-hidden">
                            <div className="h-full bg-cyan-500 rounded-full" style={{ width: `${st.progress}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5 text-amber-400 font-bold">{st.dppsSolved}</td>
                      <td className="p-3.5 text-emerald-400 font-bold">{st.mockAvg}</td>
                      <td className="p-3.5 text-slate-300">{st.attendance}</td>
                      <td className="p-3.5">
                        <span
                          className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                            st.status === 'TOP_PERFORMER'
                              ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                              : st.status === 'ON_TRACK'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {st.status.replace('_', ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 5: DOUBT RESOLUTION DESK (FACULTY INBOX) */}
      {/* ========================================================================= */}
      {activeTab === 'doubt_desk' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-mono text-xs">
          {/* Left 1 Col: Student Doubts Queue */}
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-amber-400" /> Student Doubts Queue
                </h3>
                <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 rounded text-[10px]">
                  {doubts.filter((d) => d.status === 'PENDING').length} Unresolved
                </span>
              </div>

              <div className="space-y-2.5">
                {doubts.map((d) => (
                  <div
                    key={d.id}
                    onClick={() => setActiveDoubtId(d.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-2 ${
                      activeDoubtId === d.id
                        ? 'bg-amber-950/30 border-amber-500/50 text-white shadow-lg'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-xs">{d.studentName}</span>
                      <span
                        className={`text-[9px] px-2 py-0.5 rounded font-bold ${
                          d.status === 'RESOLVED'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {d.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">{d.topic}</div>
                    <div className="text-[10px] text-slate-500">{d.timestamp}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 2 Cols: Doubt Detail & Faculty Answer Composer */}
          <div className="lg:col-span-2 space-y-6">
            {activeDoubtId ? (
              (() => {
                const doubt = doubts.find((d) => d.id === activeDoubtId);
                if (!doubt) return null;

                return (
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
                    {/* Doubt Header */}
                    <div className="flex justify-between items-start pb-4 border-b border-slate-800">
                      <div>
                        <div className="text-amber-400 font-bold text-xs uppercase">{doubt.topic}</div>
                        <h3 className="text-base font-bold text-white mt-1">{doubt.question}</h3>
                        <div className="text-slate-400 text-xs mt-1">
                          Asked by: <span className="text-white font-bold">{doubt.studentName}</span> ({doubt.admissionId}) • {doubt.timestamp}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded text-[10px] font-bold">
                        {doubt.status}
                      </span>
                    </div>

                    {/* Code Snippet if present */}
                    {doubt.codeSnippet && (
                      <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                        <div className="text-slate-500 text-[10px]">Student Code Snippet:</div>
                        <pre className="text-cyan-300 font-mono text-xs overflow-x-auto">{doubt.codeSnippet}</pre>
                      </div>
                    )}

                    {/* Existing Answer or Compose Answer */}
                    {doubt.facultyAnswer ? (
                      <div className="p-4 bg-emerald-950/20 border border-emerald-500/30 rounded-xl space-y-2">
                        <div className="text-emerald-400 font-bold text-xs flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" /> VERIFIED FACULTY SOLUTION
                        </div>
                        <p className="text-slate-200 text-xs font-sans leading-relaxed">{doubt.facultyAnswer}</p>
                      </div>
                    ) : (
                      <form onSubmit={handlePostDoubtAnswer} className="space-y-3">
                        <div className="flex justify-between items-center">
                          <label className="text-white font-bold text-xs">Write Step-by-Step Teacher Explanation:</label>
                          <span className="text-slate-500 text-[11px]">Markdown & Math Formulas supported</span>
                        </div>

                        <textarea
                          rows={6}
                          required
                          value={facultyDoubtAnswerInput}
                          onChange={(e) => setFacultyDoubtAnswerInput(e.target.value)}
                          placeholder="Type comprehensive mathematical derivation or architectural explanation..."
                          className="w-full p-4 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 text-xs font-sans"
                        />

                        {doubtAnswerSuccess && (
                          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/30 font-bold">
                            ✓ Solution posted and dispatched to student Saarthi Doubt Desk!
                          </div>
                        )}

                        <div className="flex items-center gap-3">
                          <button
                            type="submit"
                            className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-bold rounded-xl hover:from-amber-400 transition-all flex items-center gap-2"
                          >
                            <Send className="w-4 h-4" /> PUBLISH VERIFIED SOLUTION
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                );
              })()
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500">
                Select a student doubt from the left queue to review and publish a verified explanation.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 6: EVALUATION & ASSIGNMENT GRADING SUITE */}
      {/* ========================================================================= */}
      {activeTab === 'assignments' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-mono text-xs">
          {/* Left 1 Col: Submissions List */}
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-indigo-400" /> Submissions Queue
                </h3>
                <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded text-[10px]">
                  {submissions.length} Total
                </span>
              </div>

              <div className="space-y-2.5">
                {submissions.map((sub) => (
                  <div
                    key={sub.id}
                    onClick={() => {
                      setActiveGradingSubId(sub.id);
                      setManualScoreInput(sub.score || 85);
                      setManualFeedbackInput(sub.ai_feedback || '');
                    }}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-2 ${
                      activeGradingSubId === sub.id
                        ? 'bg-indigo-950/30 border-indigo-500/50 text-white shadow-lg'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-xs">{sub.studentName}</span>
                      <span
                        className={`text-[9px] px-2 py-0.5 rounded font-bold ${
                          sub.score !== null
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {sub.score !== null ? `Graded (${sub.score}/100)` : 'Ungraded'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">{sub.assignment_title}</div>
                    <div className="text-[10px] text-slate-500">{sub.submitted_at}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 2 Cols: Evaluation Studio */}
          <div className="lg:col-span-2 space-y-6">
            {activeGradingSubId ? (
              (() => {
                const sub = submissions.find((s) => s.id === activeGradingSubId);
                if (!sub) return null;

                return (
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
                    <div className="flex justify-between items-start pb-4 border-b border-slate-800">
                      <div>
                        <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 rounded text-[10px] font-bold">
                          {sub.type}
                        </span>
                        <h3 className="text-base font-bold text-white mt-1">{sub.assignment_title}</h3>
                        <div className="text-slate-400 text-xs mt-1">
                          Student: <span className="text-white font-bold">{sub.studentName}</span> ({sub.student_id}) • Submitted at {sub.submitted_at}
                        </div>
                      </div>

                      {sub.score !== null && (
                        <div className="text-right">
                          <div className="text-emerald-400 font-bold text-lg">{sub.score} / 100</div>
                          <span className="text-slate-500 text-[10px]">Official Grade</span>
                        </div>
                      )}
                    </div>

                    {/* Student Submission Content Box */}
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                      <div className="text-slate-400 text-[11px] font-bold">Student Work Content:</div>
                      <pre className="text-cyan-300 font-mono text-xs overflow-x-auto whitespace-pre-wrap max-h-60 p-2 bg-slate-900/50 rounded-lg">
                        {sub.submission_content}
                      </pre>
                    </div>

                    {/* Grading Form */}
                    <form onSubmit={handleSubmitGrade} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-white font-bold text-xs">Score (0 - 100):</label>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            required
                            value={manualScoreInput}
                            onChange={(e) => setManualScoreInput(Number(e.target.value))}
                            className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 font-bold text-sm focus:outline-none focus:border-indigo-500"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-white font-bold text-xs">Evaluation Status:</label>
                          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 text-xs flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Ready to commit official record
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-white font-bold text-xs">Personalized Faculty Feedback & Advice:</label>
                        <textarea
                          rows={3}
                          value={manualFeedbackInput}
                          onChange={(e) => setManualFeedbackInput(e.target.value)}
                          className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs font-sans focus:outline-none focus:border-indigo-500"
                        />
                      </div>

                      {gradeSuccess && (
                        <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/30 font-bold">
                          ✓ Grade committed and official scorecard dispatched to student!
                        </div>
                      )}

                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold rounded-xl hover:from-indigo-400 transition-all flex items-center gap-2"
                      >
                        <FileCheck className="w-4 h-4" /> COMMIT OFFICIAL SCORE
                      </button>
                    </form>
                  </div>
                );
              })()
            ) : null}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 7: TEACHER AI CO-PILOT */}
      {/* ========================================================================= */}
      {activeTab === 'teacher_ai' && (
        <div className="space-y-6 font-mono text-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-800">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-cyan-400" /> Teacher Pedagogical AI Co-Pilot (Gemini 3.6 Engine)
                </h2>
                <p className="text-slate-400 font-sans mt-0.5">Synthesize deep mathematical proofs, blackboard diagrams, hard DPP questions, and multilingual lecture translations.</p>
              </div>
            </div>

            {/* Input Form */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-1">
                <label className="text-white font-bold">Topic or Mathematical Concept:</label>
                <input
                  type="text"
                  value={aiTopicTitle}
                  onChange={(e) => setAiTopicTitle(e.target.value)}
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-white font-bold">Course Code:</label>
                <input
                  type="text"
                  value={aiCourseCode}
                  onChange={(e) => setAiCourseCode(e.target.value)}
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-cyan-300"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={handleGenerateAiScript}
                disabled={isGeneratingScript}
                className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 font-bold rounded-xl hover:from-cyan-400 transition-all flex items-center gap-2"
              >
                <Bot className="w-4 h-4" /> {isGeneratingScript ? 'Synthesizing...' : 'GENERATE PEDAGOGICAL LECTURE SCRIPT'}
              </button>

              <button
                onClick={handleGenerateAiQuestion}
                disabled={isGeneratingQuestion}
                className="px-5 py-2.5 bg-slate-950 border border-slate-800 hover:border-cyan-500/50 text-cyan-300 font-bold rounded-xl transition-all flex items-center gap-2"
              >
                <Zap className="w-4 h-4 text-amber-400" /> {isGeneratingQuestion ? 'Compiling...' : 'GENERATE HARD DPP PROBLEM'}
              </button>
            </div>

            {/* Script Display */}
            {generatedScript && (
              <div className="p-5 bg-slate-950 border border-slate-800 rounded-xl space-y-4">
                <div className="text-cyan-400 font-bold text-sm">Generated Pedagogical Blueprint: {generatedScript.topicTitle}</div>

                <div className="space-y-2">
                  <div className="text-white font-bold text-xs">Core Learning Objectives:</div>
                  <ul className="list-disc pl-5 text-slate-300 space-y-1 font-sans">
                    {generatedScript.learningObjectives?.map((obj: string, i: number) => (
                      <li key={i}>{obj}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <div className="text-white font-bold text-xs">Blackboard Mathematical Points:</div>
                  <div className="p-3 bg-slate-900 rounded-lg text-amber-300 space-y-1 font-mono text-xs">
                    {generatedScript.blackboardPoints?.map((pt: string, i: number) => (
                      <div key={i}>• {pt}</div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Multilingual Translation Section */}
            <div className="pt-4 border-t border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Languages className="w-4 h-4 text-amber-400" /> Real-Time Multilingual Lecture Translator
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-slate-400 text-xs">English Source Lecture Text:</label>
                  <textarea
                    rows={4}
                    value={sourceText}
                    onChange={(e) => setSourceText(e.target.value)}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs font-sans"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-slate-400 text-xs">Target Language Translation:</label>
                    <select
                      value={targetLanguage}
                      onChange={(e) => setTargetLanguage(e.target.value as any)}
                      className="p-1 bg-slate-950 border border-slate-800 rounded text-cyan-300 text-xs"
                    >
                      <option value="BN">Bengali (বাংলা)</option>
                      <option value="HI">Hindi (हिन्दी)</option>
                      <option value="ES">Spanish (Español)</option>
                      <option value="FR">French (Français)</option>
                      <option value="DE">German (Deutsch)</option>
                      <option value="ZH">Chinese (中文)</option>
                    </select>
                  </div>
                  <textarea
                    rows={4}
                    readOnly
                    value={translatedText || 'Click Translate to generate official multi-language translation...'}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-cyan-300 text-xs font-sans"
                  />
                </div>
              </div>

              <button
                onClick={handleTranslate}
                disabled={isTranslating}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-bold rounded-xl hover:from-amber-400"
              >
                {isTranslating ? 'Translating...' : 'TRANSLATE LECTURE'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 8: FACULTY ANALYTICS & RATINGS */}
      {/* ========================================================================= */}
      {activeTab === 'analytics' && (
        <div className="space-y-6 font-mono text-xs">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-2">
              <div className="text-slate-400 text-xs">Overall Faculty Rating</div>
              <div className="text-2xl font-bold text-amber-400 flex items-center gap-1.5">
                4.96 <Star className="w-5 h-5 fill-amber-400" />
              </div>
              <div className="text-slate-500 text-[10px]">Based on 342 student evaluations</div>
            </div>

            <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-2">
              <div className="text-slate-400 text-xs">Lecture Completion Rate</div>
              <div className="text-2xl font-bold text-cyan-400">96.8%</div>
              <div className="text-slate-500 text-[10px]">Across all active batches</div>
            </div>

            <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-2">
              <div className="text-slate-400 text-xs">Doubt Resolution SLA</div>
              <div className="text-2xl font-bold text-emerald-400">14 Mins</div>
              <div className="text-slate-500 text-[10px]">Top 1% across the institution</div>
            </div>

            <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-2">
              <div className="text-slate-400 text-xs">AITS Batch Avg Percentile</div>
              <div className="text-2xl font-bold text-purple-400">92.4 %ile</div>
              <div className="text-slate-500 text-[10px]">All-India Test Series performance</div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 9: FACULTY ID CARD & OFFICIAL PROFILE */}
      {/* ========================================================================= */}
      {activeTab === 'profile' && (
        <div className="flex flex-col items-center justify-center p-6 space-y-6">
          {/* CR80 Physical Faculty ID Badge */}
          <div className="w-full max-w-md bg-gradient-to-br from-slate-900 via-slate-950 to-cyan-950/50 border-2 border-cyan-500/40 rounded-3xl p-6 shadow-2xl space-y-6 font-mono relative overflow-hidden">
            {/* Holographic Security Strip */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-cyan-400/20 via-indigo-500/10 to-transparent rotate-45 pointer-events-none" />

            <div className="flex justify-between items-center border-b border-cyan-500/30 pb-4">
              <div>
                <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest">FACULTY INSTRUCTOR CREDENTIAL</div>
                <div className="text-xs font-bold text-white">AUTONOMOUS ACADEMIC DEAN</div>
              </div>
              <Shield className="w-6 h-6 text-cyan-400" />
            </div>

            <div className="flex items-center gap-4">
              <img
                src={user?.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400'}
                alt={facultyName}
                className="w-20 h-20 rounded-2xl border-2 border-cyan-500/40 object-cover shadow-lg"
              />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">{facultyName}</h3>
                <div className="text-xs text-cyan-300 font-mono font-bold">{facultyId}</div>
                <div className="text-[11px] text-slate-400 font-sans">{facultyDept}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 text-[11px] border-t border-slate-800">
              <div>
                <div className="text-slate-500 text-[10px]">CLEARANCE</div>
                <div className="text-emerald-400 font-bold">LEVEL 5 DEAN</div>
              </div>
              <div>
                <div className="text-slate-500 text-[10px]">VERIFICATION</div>
                <div className="text-cyan-400 font-bold">SHA-256 VALIDATED</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD NEW LECTURE & DPP */}
      {showAddLectureModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-xl w-full space-y-4 font-mono text-xs shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-cyan-400" /> Create & Publish New Lesson
              </h3>
              <button onClick={() => setShowAddLectureModal(false)} className="text-slate-500 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateNewLecture} className="space-y-3">
              <div>
                <label className="text-slate-400 block mb-1">Lecture Title:</label>
                <input
                  type="text"
                  required
                  value={newLectureTitle}
                  onChange={(e) => setNewLectureTitle(e.target.value)}
                  placeholder="e.g. FlashAttention-3 Kernel Parallelism..."
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Chapter Name:</label>
                  <input
                    type="text"
                    value={newLectureChapter}
                    onChange={(e) => setNewLectureChapter(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Scheduled Date:</label>
                  <input
                    type="date"
                    value={newLectureDate}
                    onChange={(e) => setNewLectureDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-cyan-300"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Video Stream URL (MP4 / HLS / YouTube):</label>
                <input
                  type="text"
                  value={newLectureVideoUrl}
                  onChange={(e) => setNewLectureVideoUrl(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-cyan-300 font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Verified Class Notes & Formula Summary (Markdown):</label>
                <textarea
                  rows={4}
                  value={newLectureNotes}
                  onChange={(e) => setNewLectureNotes(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-sans text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddLectureModal(false)}
                  className="px-4 py-2 bg-slate-950 text-slate-400 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 font-bold rounded-xl hover:from-cyan-400"
                >
                  PUBLISH LESSON & DPP
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: BROADCAST BATCH NOTICE */}
      {showAnnouncementModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 font-mono text-xs shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Send className="w-4 h-4 text-cyan-400" /> Broadcast Batch Notice
              </h3>
              <button onClick={() => setShowAnnouncementModal(false)} className="text-slate-500 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSendAnnouncement} className="space-y-3">
              <div>
                <label className="text-slate-400 block mb-1">Select Batch:</label>
                <select
                  value={selectedBatch}
                  onChange={(e) => setSelectedBatch(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white"
                >
                  <option value="Batch 2026 Alpha (Morning)">Batch 2026 Alpha (Morning) — 182 Students</option>
                  <option value="Batch 2026 Beta (Evening)">Batch 2026 Beta (Evening) — 166 Students</option>
                  <option value="All Batches">All Batches (348 Students)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Notice Content:</label>
                <textarea
                  rows={4}
                  required
                  value={announcementText}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                  placeholder="e.g. Tomorrow's live lecture on KV Cache Memory starts promptly at 10:00 AM IST..."
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-sans text-xs"
                />
              </div>

              {announcementSuccess && (
                <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/30 font-bold">
                  ✓ Broadcast alert dispatched to all enrolled students!
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAnnouncementModal(false)}
                  className="px-4 py-2 bg-slate-950 text-slate-400 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold rounded-xl hover:from-indigo-400"
                >
                  DISPATCH NOTICE
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
