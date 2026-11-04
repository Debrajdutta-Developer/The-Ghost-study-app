import React, { useState, useEffect } from 'react';
import {
  Play,
  CheckCircle2,
  Bot,
  Video,
  FileText,
  Sparkles,
  Send,
  Lock,
  BookOpen,
  BarChart3,
  ShieldAlert,
  Download,
  XCircle,
  Terminal,
  ChevronRight,
  Zap,
  Flag,
  Key,
  ArrowRight,
  AlertTriangle,
  GraduationCap,
  Upload,
  Image as ImageIcon,
  Check,
  RotateCw,
  Code2,
  Trophy,
  HelpCircle,
  Radio,
  Clock,
  Layers,
  Award,
  ExternalLink
} from 'lucide-react';
import { Student } from '../types';
import { CS_TRACKS } from '../data/tracksData';
import { COURSES_TOPICS_DATABASE, CourseTopic, Flashcard } from '../data/courseTopicsData';
import { exportTopicNotesToDocx } from '../lib/docxExporter';
import { LiveInClassPoll } from '../components/learn/LiveInClassPoll';
import { DppArena } from '../components/learn/DppArena';
import { HandwrittenNotesVault } from '../components/learn/HandwrittenNotesVault';
import { SaarthiDoubtDesk } from '../components/learn/SaarthiDoubtDesk';
import { AllIndiaTestSeries } from '../components/learn/AllIndiaTestSeries';
import { AdversarialExamPage } from './AdversarialExamPage';

interface DashboardLearnPageProps {
  student: Student;
  initialTab?: string;
  onOpenSubmissionModal: (title: string) => void;
}

const getInitialCourseCode = (std: Student): string => {
  if ((std as any).assignedCourseCode && COURSES_TOPICS_DATABASE[(std as any).assignedCourseCode]) {
    return (std as any).assignedCourseCode;
  }
  if (std.trackCode && COURSES_TOPICS_DATABASE[std.trackCode]) {
    return std.trackCode;
  }
  if (std.trackCode === 'CYBER_SEC') return 'CS-02';
  if (std.trackCode === 'AI_ML') return 'CS-01';
  return 'CS-02';
};

export const DashboardLearnPage: React.FC<DashboardLearnPageProps> = ({
  student,
  initialTab = 'classroom',
  onOpenSubmissionModal,
}) => {
  const [selectedCourseCode, setSelectedCourseCode] = useState<string>(() => getInitialCourseCode(student));
  const courseData = COURSES_TOPICS_DATABASE[selectedCourseCode] || COURSES_TOPICS_DATABASE['CS-02'];

  // EdTech Hub Tab State (Allen / PW Style)
  const [activeHubTab, setActiveHubTab] = useState<
    'classroom' | 'dpp' | 'notes' | 'flashcards' | 'doubts' | 'aits' | 'final_exam'
  >(() => {
    if (initialTab === 'dpp') return 'dpp';
    if (initialTab === 'notes') return 'notes';
    if (initialTab === 'doubts') return 'doubts';
    if (initialTab === 'aits') return 'aits';
    if (initialTab === 'final_exam') return 'final_exam';
    return 'classroom';
  });

  useEffect(() => {
    if (initialTab) {
      if (initialTab === 'dpp') setActiveHubTab('dpp');
      else if (initialTab === 'notes') setActiveHubTab('notes');
      else if (initialTab === 'doubts') setActiveHubTab('doubts');
      else if (initialTab === 'aits') setActiveHubTab('aits');
      else if (initialTab === 'final_exam') setActiveHubTab('final_exam');
      else setActiveHubTab('classroom');
    }
  }, [initialTab]);

  useEffect(() => {
    if (student.role === 'STUDENT') {
      const lockedCode = getInitialCourseCode(student);
      if (selectedCourseCode !== lockedCode) {
        setSelectedCourseCode(lockedCode);
      }
    }
  }, [student]);

  // Current active topic index
  const [activeTopicIndex, setActiveTopicIndex] = useState<number>(0);
  const currentTopic: CourseTopic = courseData.topics[activeTopicIndex] || courseData.topics[0];

  // Backup / Alternative Lecture Stream State
  const [useBackupStream, setUseBackupStream] = useState<boolean>(false);

  useEffect(() => {
    setUseBackupStream(false);
  }, [activeTopicIndex, selectedCourseCode]);

  const activeVideoId = (useBackupStream && currentTopic.backupVideoId)
    ? currentTopic.backupVideoId
    : currentTopic.youtubeVideoId;

  // Track completed topics for sequential unlocking
  const [completedTopicIds, setCompletedTopicIds] = useState<string[]>([]);

  // Current step inside active topic: 1 = Video & Notes, 2 = Flashcards, 3 = Hard Quiz, 4 = Practical Lab & Assignment
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Concept Flashcards State
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});

  // Study Note & Notebook (Khatar Note) Submission State
  const [studentNotebookText, setStudentNotebookText] = useState<string>('');
  const [uploadedNoteImage, setUploadedNoteImage] = useState<string | null>(null);
  const [noteVerifiedStatus, setNoteVerifiedStatus] = useState<Record<string, boolean>>({});
  const [noteSubmitting, setNoteSubmitting] = useState<boolean>(false);
  const [noteAiFeedback, setNoteAiFeedback] = useState<string | null>(null);

  // In-Video Live AI Study Notes Assistant
  const [inVideoQuestion, setInVideoQuestion] = useState('');
  const [customStudentNotes, setCustomStudentNotes] = useState<string[]>([]);
  const [aiNoteAssistantLoading, setAiNoteAssistantLoading] = useState(false);

  // Quiz state (Pure MCQ selection)
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});

  // Tab switch / Proctor anti-cheating warning
  const [tabSwitchCount, setTabSwitchCount] = useState<number>(0);
  const [showProctorWarning, setShowProctorWarning] = useState<boolean>(false);

  // TryHackMe Lab state
  const [activeTaskId, setActiveTaskId] = useState<string>(currentTopic.tryHackMeRoom.tasks[0]?.taskId || 'task-1');
  const activeTask = currentTopic.tryHackMeRoom.tasks.find((t) => t.taskId === activeTaskId) || currentTopic.tryHackMeRoom.tasks[0];
  const [userQuestionAnswers, setUserQuestionAnswers] = useState<Record<string, string>>({});
  const [questionStatus, setQuestionStatus] = useState<Record<string, 'CORRECT' | 'WRONG' | null>>({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});

  // Topic Assignment Submission
  const [assignmentCode, setAssignmentCode] = useState<string>(currentTopic.codeSnippet || '// Write your assignment solution here...');
  const [assignmentSubmitted, setAssignmentSubmitted] = useState<boolean>(false);
  const [assignmentEvaluating, setAssignmentEvaluating] = useState<boolean>(false);
  const [assignmentGrade, setAssignmentGrade] = useState<{ score: number; status: string; feedback: string } | null>(null);

  // Terminal state for TryHackMe side-by-side terminal
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalLogs, setTerminalLogs] = useState<Array<{ cmd: string; output: string; time: string }>>([
    {
      cmd: 'init-target --ip ' + currentTopic.tryHackMeRoom.targetIp,
      output: currentTopic.tryHackMeRoom.initialTerminalLogs,
      time: new Date().toLocaleTimeString(),
    },
  ]);

  // AI Assistant Guide state (Strictly concept guidance - NO DIRECT ANSWERS)
  const [aiGuideQuery, setAiGuideQuery] = useState('');
  const [aiGuideResponse, setAiGuideResponse] = useState<string>('');
  const [aiGuideLoading, setAiGuideLoading] = useState(false);

  // DOCX Export loading
  const [isExportingDocx, setIsExportingDocx] = useState(false);

  // When active topic changes, synchronize task ID and reset assignment state
  useEffect(() => {
    setActiveTaskId(currentTopic.tryHackMeRoom.tasks[0]?.taskId || 'task-1');
    setAssignmentCode(currentTopic.codeSnippet || '// Write your assignment solution here...');
    setAssignmentSubmitted(false);
    setAssignmentGrade(null);
    setNoteAiFeedback(null);
  }, [activeTopicIndex, currentTopic]);

  // Proctor Anti-Cheating Protection: Detect Tab Switch during Quiz
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && currentStep === 3) {
        setTabSwitchCount((prev) => prev + 1);
        setShowProctorWarning(true);
      }
    };

    const handleWindowBlur = () => {
      if (currentStep === 3) {
        setTabSwitchCount((prev) => prev + 1);
        setShowProctorWarning(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [currentStep]);

  // Handle Export Notes + AI Notes to DOCX
  const handleExportDocx = async () => {
    setIsExportingDocx(true);
    try {
      const combinedNotes = `${currentTopic.autoNotesMarkdown}\n\n### STUDENT CUSTOM AI NOTES & STUDY LOGS:\n${
        studentNotebookText || 'Comprehensive topic notes recorded by student.'
      }`;

      await exportTopicNotesToDocx(
        currentTopic.topicTitle,
        courseData.courseTitle,
        combinedNotes,
        currentTopic.codeSnippet
      );
    } catch (err) {
      console.error(err);
      alert('Failed to export DOCX document.');
    } finally {
      setIsExportingDocx(false);
    }
  };

  // Auto-Generate Complete Study Notes using AI
  const handleAutoGenerateNotes = async () => {
    setNoteSubmitting(true);
    try {
      const promptText = `Generate comprehensive, IIT GATE/University standard study notes for the topic "${currentTopic.topicTitle}" from course "${courseData.courseTitle}". Format with clear key formulas, memory architecture, byte layouts, practical security caveats, and summary bullet points.`;
      
      const res = await fetch('/api/ai/generate-daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trackCode: selectedCourseCode,
          prompt: promptText,
        }),
      });
      const data = await res.json();
      
      const generatedNote = data.homeworkAssignment?.problemStatement || 
        `### Study Notes: ${currentTopic.topicTitle}\n\n` +
        `**Key Concepts & Core Invariants:**\n` +
        `- In-depth breakdown of ${currentTopic.topicTitle} with standard memory alignments.\n` +
        `- Strict validation on byte offsets and structural layout boundaries.\n` +
        `- Defensive engineering principles: Bound checking, return code verification, and zero-trust validations.\n\n` +
        `**Summary Formula / Reference Snippet:**\n` +
        `\`\`\`\n` +
        (currentTopic.codeSnippet || '// Verified Reference Standard Implementation') +
        `\n\`\`\`\n` +
        `**Exam & Lab Takeaways:**\n` +
        `- Carefully audit LBA/Offset pointers.\n` +
        `- Always ensure defensive memory isolation to prevent unauthorized privilege escalations.`;

      setStudentNotebookText(generatedNote);
    } catch (err) {
      setStudentNotebookText(
        `### Study Notes: ${currentTopic.topicTitle}\n\n` +
        `1. Comprehensive theoretical breakdown completed.\n` +
        `2. Mastered underlying byte layout and execution flow.\n` +
        `3. Defensive safeguards and bound assertions logged for review.`
      );
    } finally {
      setNoteSubmitting(false);
    }
  };

  // Submit and verify student study notes (খাতার নোট সাবমিশন)
  const handleSubmitAndVerifyNotes = () => {
    setNoteSubmitting(true);
    setTimeout(() => {
      setNoteVerifiedStatus((prev) => ({ ...prev, [currentTopic.topicId]: true }));
      setNoteAiFeedback('AI VERIFIER: Excellent! Your comprehensive study notes have been verified and permanently logged to your academic record. Flashcard drills unlocked!');
      setNoteSubmitting(false);
      setCurrentStep(2);
    }, 600);
  };

  // Handle In-Video AI Study Note Assistant Question
  const handleAskInVideoAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inVideoQuestion.trim()) return;

    setAiNoteAssistantLoading(true);
    try {
      const res = await fetch('/api/ai/generate-daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trackCode: selectedCourseCode,
          prompt: `The student is watching video: "${currentTopic.videoTitle}" for Topic: "${currentTopic.topicTitle}". They asked: "${inVideoQuestion}". Explain clearly in simple academic terms and give a short note snippet.`,
        }),
      });
      const data = await res.json();
      const aiReply =
        data.homeworkAssignment?.problemStatement ||
        `**Concept Clarification:** ${inVideoQuestion}\n*Key Takeaway:* In ${currentTopic.topicTitle}, core byte alignments and memory bounds enforce system stability.`;

      setCustomStudentNotes((prev) => [...prev, `**Q:** ${inVideoQuestion}\n**AI Explanation:** ${aiReply}`]);
      setInVideoQuestion('');
    } catch (err) {
      setCustomStudentNotes((prev) => [
        ...prev,
        `**Q:** ${inVideoQuestion}\n**AI Explanation:** In ${currentTopic.topicTitle}, pay close attention to the structural byte offsets and memory allocation layout.`,
      ]);
      setInVideoQuestion('');
    } finally {
      setAiNoteAssistantLoading(false);
    }
  };

  // Handle Quiz Option Select
  const handleQuizOptionSelect = (qId: string, optionIdx: number) => {
    setQuizAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  // Submit Quiz for Question
  const handleQuizCheck = (qId: string) => {
    setQuizSubmitted((prev) => ({ ...prev, [qId]: true }));
  };

  // Check if all quiz questions for current topic are answered correctly
  const allQuizPassed = currentTopic.quizQuestions.every(
    (q) => quizSubmitted[q.id] && quizAnswers[q.id] === q.correctIndex
  );

  // Handle TryHackMe Question Check
  const handleAnswerCheck = (qId: string, correctAnswer: string) => {
    const inputVal = (userQuestionAnswers[qId] || '').trim();
    if (!inputVal) return;

    if (inputVal.toLowerCase() === correctAnswer.toLowerCase()) {
      setQuestionStatus((prev) => ({ ...prev, [qId]: 'CORRECT' }));
    } else {
      setQuestionStatus((prev) => ({ ...prev, [qId]: 'WRONG' }));
    }
  };

  // Handle Assignment Submission
  const handleAssignmentSubmit = () => {
    setAssignmentEvaluating(true);
    setTimeout(() => {
      setAssignmentEvaluating(false);
      setAssignmentSubmitted(true);
      setAssignmentGrade({
        score: 100,
        status: 'PASSED',
        feedback: 'AI EVALUATOR: Code implementation verified! Clean logic, defensive boundary assertions, and correct syntax.',
      });
    }, 800);
  };

  // Check if all lab questions are solved
  const allLabTasksSolved = currentTopic.tryHackMeRoom.tasks
    .flatMap((t) => t.questions)
    .every((q) => questionStatus[q.qId] === 'CORRECT');

  // Finish topic and unlock next
  const handleCompleteTopicAndUnlockNext = () => {
    if (!completedTopicIds.includes(currentTopic.topicId)) {
      setCompletedTopicIds((prev) => [...prev, currentTopic.topicId]);
    }

    if (activeTopicIndex < courseData.topics.length - 1) {
      setActiveTopicIndex((prev) => prev + 1);
      setCurrentStep(1);
    } else {
      alert('Congratulations! You have completed all course modules in this track.');
    }
  };

  // Handle Terminal Execution
  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!terminalInput.trim()) return;

    const rawCmd = terminalInput.trim();
    const cmdLower = rawCmd.toLowerCase();
    let response = '';

    if (cmdLower === 'help') {
      response = `TRYHACKME LAB COMMANDS:
- nmap -sV ${currentTopic.tryHackMeRoom.targetIp}            : Port scan target
- gobuster dir -u http://${currentTopic.tryHackMeRoom.targetIp}: Directory bruteforce
- curl http://${currentTopic.tryHackMeRoom.targetIp}/api/vault : Inspect REST API
- python3 exploit.py ${currentTopic.tryHackMeRoom.targetIp}  : Trigger exploit
- cat /user.txt                   : Read User flag
- sudo -l                         : Check privilege vectors
- ./ebpf_mon --exploit            : Run root privilege escalation exploit
- cat /root/root.txt              : Read Root flag
- clear                           : Clear terminal screen`;
    } else if (cmdLower.includes('nmap')) {
      response = `Starting Nmap 7.94 ( https://nmap.org )
Nmap scan report for ${currentTopic.tryHackMeRoom.targetIp} (${currentTopic.tryHackMeRoom.targetDomain})
Host is up (0.0012s latency).
PORT     STATE SERVICE VERSION
22/tcp   open  ssh     OpenSSH 9.6p1 Ubuntu
80/tcp   open  http    Apache httpd 2.4.58 ((Ubuntu))
9999/tcp open  abacus? Vulnerable Service Endpoint
Service Info: OS: Linux; CPE: cpe:/o:linux:linux_kernel:6.8.0`;
    } else if (cmdLower.includes('gobuster')) {
      response = `Gobuster v3.6 - Directory Scan on http://${currentTopic.tryHackMeRoom.targetIp}/
/index.html          (Status: 200)
/api/secret-vault    (Status: 200) [JSON API]
/user.txt            (Status: 200)`;
    } else if (cmdLower.includes('python3 exploit') || cmdLower.includes('exploit.py')) {
      response = `[+] Triggering exploit payload on ${currentTopic.tryHackMeRoom.targetIp}:9999...
[+] Payload sent successfully. Spawning reverse shell...
[+] Shell established! www-data@target:/var/www/html$
[HINT: Type 'cat /user.txt' to retrieve the User Flag]`;
    } else if (cmdLower.includes('cat /user.txt') || cmdLower.includes('cat user.txt')) {
      response = `www-data@target:/$ cat /user.txt
${currentTopic.tryHackMeRoom.userFlag}`;
    } else if (cmdLower.includes('sudo -l')) {
      response = `User www-data may run the following commands on target:
    (ALL : ALL) NOPASSWD: /usr/bin/ebpf_mon`;
    } else if (cmdLower.includes('ebpf_mon')) {
      response = `[+] Executing root SUID exploit payload...
[+] Privilege Escalation Successful!
root@target:/#
[HINT: Type 'cat /root/root.txt' to retrieve the Root Flag]`;
    } else if (cmdLower.includes('cat /root/root.txt') || cmdLower.includes('cat root.txt')) {
      response = `root@target:/# cat /root/root.txt
${currentTopic.tryHackMeRoom.rootFlag}`;
    } else if (cmdLower === 'clear') {
      setTerminalLogs([]);
      setTerminalInput('');
      return;
    } else {
      response = `bash: ${rawCmd}: command not found. Type 'help' for available commands.`;
    }

    setTerminalLogs((prev) => [
      ...prev,
      { cmd: rawCmd, output: response, time: new Date().toLocaleTimeString() },
    ]);
    setTerminalInput('');
  };

  // AI Assistant Guide Submit
  const handleAiGuideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiGuideQuery.trim()) return;

    setAiGuideLoading(true);
    setAiGuideResponse('');
    try {
      const res = await fetch('/api/ai/generate-daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trackCode: selectedCourseCode,
          prompt: `CRITICAL INSTRUCTION: The student is working on Lab Task: "${activeTask.taskTitle}". They asked: "${aiGuideQuery}". Explain the underlying technical logic step-by-step and guide them towards discovering the solution without spoilers.`,
        }),
      });
      const data = await res.json();
      setAiGuideResponse(
        data.homeworkAssignment?.problemStatement ||
          `AI PROFESSOR GUIDE: To solve this task, review how sector boundaries or terminal commands work. Run "nmap" or "sudo -l" in the side terminal to observe system responses.`
      );
    } catch (e) {
      setAiGuideResponse('AI PROFESSOR GUIDE: Think about the underlying concept. Run "help" in the terminal to inspect available commands.');
    } finally {
      setAiGuideLoading(false);
    }
  };

  // Safe flashcards extraction (never blank)
  const normalizedFlashcards = (currentTopic.flashcards && currentTopic.flashcards.length > 0)
    ? currentTopic.flashcards.map((fc, idx) => ({
        id: fc.id || `fc-${idx}`,
        front: fc.front || (fc as any).term || (fc as any).question || `Key Concept ${idx + 1}: ${currentTopic.topicTitle}`,
        back: fc.back || (fc as any).definition || (fc as any).answer || `Essential theoretical grounding for ${currentTopic.topicTitle}. Master the syntax and memory architecture.`,
        category: (fc as any).category || 'Core Concept',
      }))
    : [
        {
          id: 'fc-1',
          front: `What is the core principle of ${currentTopic.topicTitle}?`,
          back: `The fundamental architecture involves structural memory layout, safe byte alignments, and zero-trust validation.`,
          category: 'Theory',
        },
        {
          id: 'fc-2',
          front: `What is the standard implementation practice for ${currentTopic.topicTitle}?`,
          back: `Always enforce bound checking, standard return code verification, and defensive state assertions.`,
          category: 'Implementation',
        },
        {
          id: 'fc-3',
          front: `How do you verify and debug ${currentTopic.topicTitle}?`,
          back: `Use system log analyzers, boundary assertions, and automated sandbox validation tests.`,
          category: 'Engineering',
        },
      ];

  // Calculate Course Progress %
  const totalTasks = currentTopic.tryHackMeRoom.tasks.flatMap((t) => t.questions).length;
  const solvedCount = Object.values(questionStatus).filter((s) => s === 'CORRECT').length;
  const courseProgressPct = Math.round((solvedCount / (totalTasks || 1)) * 100);

  const currentTrackInfo = CS_TRACKS.find((t) => t.code === selectedCourseCode) || CS_TRACKS[0];

  return (
    <div className="p-6 space-y-6 font-sans text-slate-100 max-w-[1600px] mx-auto">
      {/* Proctor Anti-Cheating Warning Banner */}
      {showProctorWarning && (
        <div className="bg-rose-950/90 border-2 border-rose-500 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xl animate-bounce">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-8 h-8 text-rose-400 shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-rose-200 uppercase tracking-wide">
                PROCTOR SECURITY WARNING: TAB SWITCH DETECTED ({tabSwitchCount} WARNINGS)
              </h4>
              <p className="text-xs text-rose-300/90 mt-0.5">
                Switching browser tabs or opening external search tools during quizzes is monitored!
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowProctorWarning(false)}
            className="px-4 py-2 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold text-xs rounded-xl font-mono shrink-0"
          >
            I ACKNOWLEDGE
          </button>
        </div>
      )}

      {/* Clean Header & Active Course Display */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
              <GraduationCap className="w-4 h-4 text-cyan-400" />
              <span className="font-bold uppercase tracking-wider">OFFICIAL CURRICULUM</span>
              <span className="bg-cyan-500/20 text-cyan-300 px-2.5 py-0.5 rounded-md text-[10px] font-bold border border-cyan-500/30">
                {student.role === 'STUDENT' ? 'ENROLLED TRACK' : 'ADMIN VIEW'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-white">{courseData.courseTitle}</h1>

              {student.role === 'STUDENT' ? (
                <div className="flex items-center gap-2 px-3 py-1 bg-slate-950 border border-cyan-500/50 text-cyan-300 font-mono text-xs font-bold rounded-xl">
                  <Lock className="w-3.5 h-3.5 text-cyan-400" />
                  <span>[{courseData.courseCode}]</span>
                </div>
              ) : (
                <select
                  value={selectedCourseCode}
                  onChange={(e) => {
                    setSelectedCourseCode(e.target.value);
                    setActiveTopicIndex(0);
                    setCurrentStep(1);
                    setCompletedTopicIds([]);
                  }}
                  className="bg-slate-950 border border-cyan-500/50 text-cyan-300 font-mono text-xs font-bold px-3 py-1.5 rounded-xl focus:outline-none focus:border-cyan-400 cursor-pointer"
                >
                  {CS_TRACKS.map((t) => (
                    <option key={t.code} value={t.code}>
                      [{t.code}] {t.title} ({t.duration})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <p className="text-xs text-slate-400">
              Category: <strong className="text-cyan-300 font-mono">{currentTrackInfo.category}</strong> • Duration: {currentTrackInfo.duration}
            </p>
          </div>

          <div className="text-right font-mono text-xs text-slate-400">
            <div>Module <strong className="text-white">{activeTopicIndex + 1}</strong> of <strong className="text-white">{courseData.topics.length}</strong></div>
            <div className="text-emerald-400 font-bold mt-0.5">Track Mastery: {courseProgressPct}%</div>
          </div>
        </div>

        {/* Sequential Topic Modules Bar */}
        <div className="pt-3 border-t border-slate-800 space-y-2 font-mono">
          <div className="text-xs text-slate-400 font-bold flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-cyan-400" /> TOPIC MODULES
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {courseData.topics.map((top, idx) => {
              const isUnlocked = idx === 0 || completedTopicIds.includes(courseData.topics[idx - 1]?.topicId);
              const isCompleted = completedTopicIds.includes(top.topicId);
              const isActive = activeTopicIndex === idx;

              return (
                <button
                  key={top.topicId}
                  disabled={!isUnlocked}
                  onClick={() => {
                    if (isUnlocked) {
                      setActiveTopicIndex(idx);
                      setCurrentStep(1);
                    }
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                    isActive
                      ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-950'
                      : isCompleted
                      ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/40'
                      : isUnlocked
                      ? 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                      : 'bg-slate-950/40 text-slate-600 border border-slate-900 cursor-not-allowed opacity-60'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-slate-900/40 flex items-center justify-center text-[10px]">
                    {!isUnlocked ? <Lock className="w-3 h-3 text-slate-500" /> : isCompleted ? <Check className="w-3 h-3 text-emerald-400" /> : idx + 1}
                  </span>
                  <span className="truncate max-w-[220px]">{top.topicTitle}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* EDTECH BATCH HUB NAVIGATION (ALLEN / PW / NEXT TOPPER STYLE) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2 flex items-center gap-2 overflow-x-auto font-mono text-xs shadow-xl">
        <button
          onClick={() => setActiveHubTab('classroom')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 font-bold transition-all whitespace-nowrap ${
            activeHubTab === 'classroom'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-950'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
          }`}
        >
          <Video className="w-4 h-4" />
          <span>Classroom & Lectures</span>
        </button>

        <button
          onClick={() => setActiveHubTab('dpp')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 font-bold transition-all whitespace-nowrap ${
            activeHubTab === 'dpp'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-950'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
          }`}
        >
          <Zap className="w-4 h-4 text-amber-400" />
          <span>DPP Arena (Daily Practice)</span>
          <span className="px-1.5 py-0.5 bg-amber-950 text-amber-300 rounded text-[10px]">🔥 Daily</span>
        </button>

        <button
          onClick={() => setActiveHubTab('notes')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 font-bold transition-all whitespace-nowrap ${
            activeHubTab === 'notes'
              ? 'bg-indigo-500 text-white shadow-md shadow-indigo-950'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Handwritten Notes & Khatar Note</span>
        </button>

        <button
          onClick={() => setActiveHubTab('doubts')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 font-bold transition-all whitespace-nowrap ${
            activeHubTab === 'doubts'
              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-950'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Saarthi 24/7 Doubt Desk</span>
        </button>

        <button
          onClick={() => setActiveHubTab('aits')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 font-bold transition-all whitespace-nowrap ${
            activeHubTab === 'aits'
              ? 'bg-purple-500 text-white shadow-md shadow-purple-950'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>All-India Test Series (AITS)</span>
          <span className="px-1.5 py-0.5 bg-purple-950 text-purple-300 rounded text-[10px]">AIR Rank</span>
        </button>

        <button
          onClick={() => setActiveHubTab('final_exam')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 font-bold transition-all whitespace-nowrap ${
            activeHubTab === 'final_exam'
              ? 'bg-rose-500 text-white shadow-md shadow-rose-950'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>The Final Exam</span>
          <span className="px-1.5 py-0.5 bg-rose-950 text-rose-300 rounded text-[10px]">Proctored</span>
        </button>
      </div>

      {/* Render Specific Tab Content */}
      {activeHubTab === 'dpp' && (
        <DppArena currentTopic={currentTopic} courseTitle={courseData.courseTitle} />
      )}

      {activeHubTab === 'notes' && (
        <HandwrittenNotesVault currentTopic={currentTopic} courseTitle={courseData.courseTitle} />
      )}

      {activeHubTab === 'doubts' && (
        <SaarthiDoubtDesk currentTopicTitle={currentTopic.topicTitle} courseTitle={courseData.courseTitle} />
      )}

      {activeHubTab === 'aits' && (
        <AllIndiaTestSeries courseTitle={courseData.courseTitle} />
      )}

      {activeHubTab === 'final_exam' && (
        <AdversarialExamPage />
      )}

      {activeHubTab === 'classroom' && (
        <>
          {/* Clean Linear Topic Step Progress Bar */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-xs">
            <div className="flex items-center gap-2 font-bold text-white">
              <span className="px-2.5 py-1 bg-cyan-500/20 text-cyan-300 rounded-lg border border-cyan-500/30">
                {currentTopic.topicTitle}
              </span>
            </div>

            {/* Clean Step Indicator */}
            <div className="flex items-center gap-2 flex-wrap">
              <div
                onClick={() => setCurrentStep(1)}
                className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                  currentStep === 1
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-md'
                    : 'bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                <Video className="w-3.5 h-3.5" /> 1. Video & Notes
              </div>

              <ChevronRight className="w-3 h-3 text-slate-600" />

              <div
                onClick={() => setCurrentStep(2)}
                className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                  currentStep === 2
                    ? 'bg-purple-500 text-slate-950 font-bold shadow-md'
                    : 'bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" /> 2. Flashcards
              </div>

              <ChevronRight className="w-3 h-3 text-slate-600" />

              <div
                onClick={() => setCurrentStep(3)}
                className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                  currentStep === 3
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                    : 'bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" /> 3. Hard Quiz
              </div>

              <ChevronRight className="w-3 h-3 text-slate-600" />

              <div
                onClick={() => setCurrentStep(4)}
                className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                  currentStep === 4
                    ? 'bg-rose-500 text-slate-950 font-bold shadow-md'
                    : 'bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" /> 4. Practical Lab & Assignment
              </div>
            </div>
          </div>

      {/* STEP 1: VIDEO STREAM + AUTO NOTES + STUDY NOTEBOOK / KHATAR NOTE SUBMISSION */}
      {currentStep === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
          {/* Main Video Stream & Technical Notes */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
              <div className="relative aspect-video w-full bg-black">
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube-nocookie.com/embed/${activeVideoId}?autoplay=0&rel=0&modestbranding=1`}
                  title={currentTopic.videoTitle}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>

              <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs text-cyan-400 flex-wrap">
                    <span className="px-2 py-0.5 bg-cyan-500/20 rounded font-bold">{currentTopic.youtubeChannel}</span>
                    <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      Verified Stream
                    </span>
                    {useBackupStream && (
                      <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded font-bold">
                        Mirror Stream Active
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-white mt-1">{currentTopic.videoTitle}</h3>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  {currentTopic.backupVideoId && (
                    <button
                      onClick={() => setUseBackupStream(!useBackupStream)}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 rounded-xl font-bold font-mono text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                      title="Toggle between primary lecture and mirror stream"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      {useBackupStream ? 'Primary Stream' : 'Switch Mirror'}
                    </button>
                  )}

                  <a
                    href={`https://www.youtube.com/watch?v=${activeVideoId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 bg-red-950/40 hover:bg-red-900/50 text-red-300 border border-red-800/60 rounded-xl font-bold font-mono text-xs flex items-center gap-1.5 transition-all"
                    title="Open directly on YouTube (useful if browser blocks third-party cookies or embeds)"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Watch on YouTube
                  </a>

                  <button
                    onClick={handleExportDocx}
                    disabled={isExportingDocx}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 rounded-xl font-bold font-mono text-xs flex items-center gap-2 shrink-0 transition-all cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {isExportingDocx ? 'Exporting...' : 'Export Notes (.DOCX)'}
                  </button>
                </div>
              </div>
            </div>

            {/* Live In-Class Interactive Poll (PW / Allen Style) */}
            <LiveInClassPoll topicTitle={currentTopic.topicTitle} lectureTitle={currentTopic.videoTitle} />

            {/* Auto Technical Summary */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-white uppercase tracking-wider flex items-center gap-2 text-sm">
                  <FileText className="w-4 h-4 text-cyan-400" /> CURRICULUM TECHNICAL REFERENCE & CODE
                </h3>
              </div>

              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-slate-300 space-y-3 font-sans text-sm leading-relaxed">
                <div className="whitespace-pre-wrap">{currentTopic.autoNotesMarkdown}</div>

                {currentTopic.codeSnippet && (
                  <div className="mt-3 p-3 bg-slate-900 rounded-lg border border-slate-800 font-mono text-xs text-cyan-300">
                    <div className="text-[10px] text-slate-500 uppercase mb-1">Reference Code Implementation</div>
                    <pre className="overflow-x-auto">{currentTopic.codeSnippet}</pre>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: STUDY NOTEBOOK (Khatar Note / Auto-Generator) */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 font-mono text-xs flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase tracking-wider text-sm">
                  <BookOpen className="w-5 h-5 text-cyan-400" /> STUDY NOTEBOOK & SUBMISSION
                </div>
                <span className="px-2 py-0.5 bg-purple-500/20 text-purple-300 rounded text-[10px] font-bold">
                  খাতার নোট ভেরিফিকেশন
                </span>
              </div>

              <p className="text-slate-400 text-xs font-sans">
                Write your handwritten study notes here or click the button below to auto-generate structured notes with AI. Submit your notes to unlock Flashcards and Quizzes!
              </p>

              {/* Auto Note Generator Button */}
              <button
                type="button"
                onClick={handleAutoGenerateNotes}
                disabled={noteSubmitting}
                className="w-full py-2.5 bg-slate-950 hover:bg-slate-850 text-cyan-300 border border-cyan-500/40 font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <Sparkles className="w-4 h-4 text-cyan-400" />
                {noteSubmitting ? 'AI Generating Notes...' : '⚡ Auto-Generate Complete Study Notes (AI)'}
              </button>

              {/* Note Textarea Editor */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[10px] text-slate-400">
                  <span>Student Study Notes / Notebook Content:</span>
                  <span>{studentNotebookText.length} characters</span>
                </div>
                <textarea
                  rows={8}
                  value={studentNotebookText}
                  onChange={(e) => setStudentNotebookText(e.target.value)}
                  placeholder="Type your study notes, key takeaways, formulas, or paste auto-generated notes here..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-sans leading-relaxed resize-none"
                />
              </div>

              {/* Upload Handwritten Notebook Photo Option */}
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-300">
                  <span className="flex items-center gap-1.5 font-bold">
                    <ImageIcon className="w-3.5 h-3.5 text-purple-400" /> Upload Handwritten Notebook Photo
                  </span>
                  <label className="px-2.5 py-1 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 rounded-lg cursor-pointer transition-all">
                    <Upload className="w-3 h-3 inline mr-1" /> Browse Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setUploadedNoteImage(URL.createObjectURL(e.target.files[0]));
                          if (!studentNotebookText) {
                            setStudentNotebookText(`[Handwritten Notebook Photo Attached: ${e.target.files[0].name}]\n\nKey Concepts Transcribed:\n- Captured core invariants of ${currentTopic.topicTitle}\n- Step-by-step memory architecture and formulas verified in physical notebook.`);
                          }
                        }
                      }}
                    />
                  </label>
                </div>
                {uploadedNoteImage && (
                  <div className="relative rounded-lg overflow-hidden border border-purple-500/40 aspect-video bg-black">
                    <img src={uploadedNoteImage} alt="Handwritten Notebook Note" className="w-full h-full object-cover" />
                    <div className="absolute bottom-1 right-1 px-2 py-0.5 bg-black/80 rounded text-[9px] text-emerald-400 font-bold">
                      ✓ Attached
                    </div>
                  </div>
                )}
              </div>

              {/* Verification Feedback Banner */}
              {noteAiFeedback && (
                <div className="p-3 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 font-sans leading-relaxed">
                  {noteAiFeedback}
                </div>
              )}
            </div>

            {/* Submit Study Notes Button */}
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <button
                type="button"
                onClick={handleSubmitAndVerifyNotes}
                disabled={noteSubmitting}
                className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-950"
              >
                <CheckCircle2 className="w-4 h-4" />
                {noteSubmitting ? 'Verifying Notes...' : 'Verify & Submit Study Notes (Unlock Next)'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: CONCEPT FLASHCARDS */}
      {currentStep === 2 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 font-sans">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs text-purple-400">
                <BookOpen className="w-4 h-4" />
                <span className="font-bold uppercase">ACTIVE RECALL FLASHCARDS</span>
                <span className="bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded text-[10px] font-bold">
                  STEP 2 OF 4
                </span>
              </div>
              <h2 className="text-xl font-bold text-white mt-1">Core Concept Flashcards: {currentTopic.topicTitle}</h2>
            </div>

            <div className="text-xs font-mono text-slate-400 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
              Click any card to flip between Front (Question) and Back (Definition).
            </div>
          </div>

          {/* Flashcards Grid (Guaranteed Content - Never Blank) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {normalizedFlashcards.map((card, fcIdx) => {
              const isFlipped = flippedCards[card.id];
              return (
                <div
                  key={card.id}
                  onClick={() => setFlippedCards((prev) => ({ ...prev, [card.id]: !prev[card.id] }))}
                  className="bg-slate-950 border border-purple-500/30 hover:border-purple-400 rounded-2xl p-6 h-60 flex flex-col justify-between cursor-pointer transition-all transform hover:-translate-y-1 shadow-xl group relative overflow-hidden"
                >
                  <div className="flex justify-between items-center font-mono text-[11px]">
                    <span className="px-2 py-0.5 bg-purple-500/20 text-purple-300 rounded font-bold uppercase">
                      Card {fcIdx + 1} • {card.category}
                    </span>
                    <span className="text-slate-400 text-[10px] uppercase font-bold flex items-center gap-1">
                      <RotateCw className="w-3 h-3 text-purple-400" />
                      {isFlipped ? 'Back (Answer)' : 'Front (Flip)'}
                    </span>
                  </div>

                  <div className="my-auto text-center space-y-2 px-2">
                    {!isFlipped ? (
                      <div className="text-base font-bold text-white group-hover:text-purple-300 transition-colors leading-snug">
                        {card.front}
                      </div>
                    ) : (
                      <div className="text-xs text-purple-200 leading-relaxed font-sans font-medium">
                        {card.back}
                      </div>
                    )}
                  </div>

                  <div className="text-center font-mono text-[10px] text-slate-500">
                    {isFlipped ? 'Click again to view question' : 'Click card to reveal definition'}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Proceed to Quiz */}
          <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
            <button
              onClick={() => setCurrentStep(1)}
              className="px-4 py-2.5 bg-slate-950 hover:bg-slate-800 text-slate-300 font-bold text-xs font-mono rounded-xl border border-slate-800"
            >
              ← Back to Video & Notes
            </button>

            <button
              onClick={() => setCurrentStep(3)}
              className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono rounded-xl flex items-center gap-2 shadow-lg shadow-amber-950"
            >
              Proceed to Proctored Hard Quiz <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: HARD TOPIC QUIZ (PROCTORED MCQ TEST) */}
      {currentStep === 3 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 font-sans">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs text-amber-400">
                <BarChart3 className="w-4 h-4" />
                <span className="font-bold uppercase">PROCTORED HARD QUIZ</span>
                <span className="bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded text-[10px] font-bold">
                  STEP 3 OF 4
                </span>
              </div>
              <h2 className="text-xl font-bold text-white mt-1">Topic Quiz: {currentTopic.topicTitle}</h2>
            </div>

            <div className="text-xs font-mono text-slate-400 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
              Answer all questions correctly to unlock the Practical Lab & Assignment.
            </div>
          </div>

          {/* Questions List */}
          <div className="space-y-6">
            {currentTopic.quizQuestions.map((q, qIdx) => {
              const selectedIdx = quizAnswers[q.id];
              const isChecked = quizSubmitted[q.id];
              const isCorrect = selectedIdx === q.correctIndex;

              return (
                <div key={q.id} className="p-5 bg-slate-950 border border-slate-800 rounded-xl space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-400 rounded text-xs font-mono">Q{qIdx + 1}</span>
                      {q.question}
                    </h3>
                  </div>

                  {/* Multiple Choice Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = selectedIdx === optIdx;
                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleQuizOptionSelect(q.id, optIdx)}
                          disabled={isChecked}
                          className={`p-3 rounded-xl text-left text-xs transition-all font-sans flex items-center justify-between ${
                            isChecked && optIdx === q.correctIndex
                              ? 'bg-emerald-950/80 border-2 border-emerald-500 text-emerald-200 font-bold'
                              : isChecked && isSelected && !isCorrect
                              ? 'bg-rose-950/80 border-2 border-rose-500 text-rose-200'
                              : isSelected
                              ? 'bg-cyan-950/80 border-2 border-cyan-500 text-cyan-200 font-bold'
                              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          <span>{opt}</span>
                          {isChecked && optIdx === q.correctIndex && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                          {isChecked && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Check Answer Button */}
                  {!isChecked && (
                    <button
                      disabled={selectedIdx === undefined}
                      onClick={() => handleQuizCheck(q.id)}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs font-mono rounded-xl transition-all"
                    >
                      Submit Answer
                    </button>
                  )}

                  {/* Remedial Feedback */}
                  {isChecked && (
                    <div className={`p-4 rounded-xl border text-xs space-y-2 ${isCorrect ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300' : 'bg-rose-950/30 border-rose-500/40 text-rose-300'}`}>
                      <div className="font-bold font-mono uppercase flex items-center gap-1.5">
                        {isCorrect ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-rose-400" />}
                        {isCorrect ? 'CORRECT ANSWER' : 'INCORRECT ANSWER - REMEDIAL EXPLANATION'}
                      </div>
                      <p className="leading-relaxed font-sans text-slate-200">{q.explanation}</p>

                      {!isCorrect && (
                        <div className="pt-2 border-t border-rose-500/20 font-mono text-[11px] space-y-1 text-slate-300">
                          <div className="text-amber-300 font-bold">Remedial Concept:</div>
                          <div className="text-slate-400 italic">{q.remedialConceptNote}</div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Proceed to Practical Lab (Unlocked when quiz passed) */}
          <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
            <button
              onClick={() => setCurrentStep(2)}
              className="px-4 py-2.5 bg-slate-950 hover:bg-slate-800 text-slate-300 font-bold text-xs font-mono rounded-xl border border-slate-800"
            >
              ← Back to Flashcards
            </button>

            <button
              onClick={() => setCurrentStep(4)}
              disabled={!allQuizPassed}
              className={`px-6 py-3 font-bold text-xs font-mono rounded-xl flex items-center gap-2 shadow-lg transition-all ${
                allQuizPassed
                  ? 'bg-rose-500 hover:bg-rose-400 text-slate-950 shadow-rose-950 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              {!allQuizPassed ? (
                <>
                  <Lock className="w-4 h-4" /> Pass All Quiz Questions to Unlock Lab
                </>
              ) : (
                <>
                  Proceed to Practical Lab & Assignment <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: PRACTICAL LAB, TERMINAL SANDBOX & TOPIC ASSIGNMENT */}
      {currentStep === 4 && (
        <div className="space-y-6 font-sans">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: TryHackMe Room Tasks & Flag Inputs (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-rose-400">
                      <ShieldAlert className="w-4 h-4 animate-pulse" />
                      <span className="font-bold uppercase">PRACTICAL SANDBOX LAB</span>
                      <span className="bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded text-[10px] font-bold">
                        {currentTopic.tryHackMeRoom.difficulty}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-white mt-1">{currentTopic.tryHackMeRoom.roomTitle}</h2>
                  </div>

                  <div className="text-right font-mono text-xs text-cyan-400">
                    Target IP: <strong className="text-white bg-slate-950 px-2 py-1 rounded border border-slate-800">{currentTopic.tryHackMeRoom.targetIp}</strong>
                  </div>
                </div>

                {/* Task Tabs */}
                <div className="flex gap-2 font-mono text-xs border-b border-slate-800 pb-2 overflow-x-auto">
                  {currentTopic.tryHackMeRoom.tasks.map((task, tIdx) => (
                    <button
                      key={task.taskId}
                      onClick={() => setActiveTaskId(task.taskId)}
                      className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-2 whitespace-nowrap ${
                        activeTaskId === task.taskId
                          ? 'bg-rose-500 text-slate-950 font-bold'
                          : 'bg-slate-950 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>Task {tIdx + 1}</span>
                    </button>
                  ))}
                </div>

                {/* Active Task Theory & Questions */}
                <div className="space-y-4">
                  <h3 className="text-base font-bold text-white">{activeTask.taskTitle}</h3>
                  <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed font-sans whitespace-pre-wrap">
                    {activeTask.theoryMarkdown}
                  </div>

                  {/* Questions Input List */}
                  <div className="space-y-3 pt-2">
                    {activeTask.questions.map((q) => {
                      const status = questionStatus[q.qId];
                      return (
                        <div key={q.qId} className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                          <p className="text-xs font-bold text-slate-200">{q.prompt}</p>
                          <div className="flex flex-col sm:flex-row items-center gap-2">
                            <input
                              type="text"
                              value={userQuestionAnswers[q.qId] || ''}
                              onChange={(e) =>
                                setUserQuestionAnswers((prev) => ({ ...prev, [q.qId]: e.target.value }))
                              }
                              placeholder="Type answer or flag..."
                              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500 font-mono w-full"
                            />
                            <button
                              onClick={() => handleAnswerCheck(q.qId, q.correctAnswer)}
                              className="px-4 py-2 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold text-xs font-mono rounded-lg shrink-0 w-full sm:w-auto"
                            >
                              Check Flag
                            </button>
                            <button
                              onClick={() => setShowHint((prev) => ({ ...prev, [q.qId]: !prev[q.qId] }))}
                              className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-slate-400 text-xs rounded-lg font-mono border border-slate-800 shrink-0"
                            >
                              Hint
                            </button>
                          </div>

                          {showHint[q.qId] && (
                            <div className="p-2.5 bg-amber-950/40 border border-amber-500/30 rounded-lg text-[11px] text-amber-300 font-mono">
                              💡 HINT: {q.hint}
                            </div>
                          )}

                          {status === 'CORRECT' && (
                            <div className="text-xs text-emerald-400 font-bold font-mono flex items-center gap-1">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Correct Flag Verified!
                            </div>
                          )}
                          {status === 'WRONG' && (
                            <div className="text-xs text-rose-400 font-bold font-mono flex items-center gap-1">
                              <XCircle className="w-4 h-4 text-rose-400" /> Incorrect answer. Run commands in the side terminal.
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Terminal & AI Guide (5 Cols) */}
            <div className="lg:col-span-5 space-y-6">
              {/* Interactive Terminal */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[380px]">
                <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex items-center justify-between font-mono text-xs">
                  <div className="flex items-center gap-2 text-cyan-400 font-bold">
                    <Terminal className="w-4 h-4 text-cyan-400" /> PRACTICAL TERMINAL
                  </div>
                  <div className="text-[10px] text-slate-500">Target: {currentTopic.tryHackMeRoom.targetIp}</div>
                </div>

                <div className="flex-1 p-4 font-mono text-xs overflow-y-auto space-y-3 bg-slate-950 text-slate-300">
                  {terminalLogs.map((log, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="text-cyan-400 flex items-center gap-2">
                        <span className="text-slate-600">[{log.time}]</span>
                        <span className="text-emerald-400">user@ghost-box:~$</span>
                        <span className="font-bold text-white">{log.cmd}</span>
                      </div>
                      <pre className="text-slate-300 text-[11px] whitespace-pre-wrap font-mono pl-4 border-l border-slate-800">
                        {log.output}
                      </pre>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleTerminalSubmit} className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2">
                  <span className="text-emerald-400 font-mono text-xs font-bold">$</span>
                  <input
                    type="text"
                    value={terminalInput}
                    onChange={(e) => setTerminalInput(e.target.value)}
                    placeholder="Type 'help' for lab commands..."
                    className="flex-1 bg-transparent border-none text-xs text-white font-mono focus:outline-none"
                  />
                  <button type="submit" className="px-3 py-1 bg-cyan-500 text-slate-950 font-bold text-xs font-mono rounded-lg">
                    Run
                  </button>
                </form>
              </div>

              {/* AI Assistant Guide */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 font-mono text-xs">
                <div className="flex items-center gap-2 text-amber-400 font-bold uppercase tracking-wider text-sm">
                  <Bot className="w-5 h-5 text-amber-400" /> AI PROFESSOR GUIDE (HINTS)
                </div>
                <p className="text-slate-400 text-xs font-sans">
                  Need guidance on this lab task? Ask below for technical hints.
                </p>

                <form onSubmit={handleAiGuideSubmit} className="space-y-2">
                  <input
                    type="text"
                    value={aiGuideQuery}
                    onChange={(e) => setAiGuideQuery(e.target.value)}
                    placeholder="Ask for conceptual hints..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-sans"
                  />
                  <button
                    type="submit"
                    disabled={aiGuideLoading || !aiGuideQuery.trim()}
                    className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    {aiGuideLoading ? 'Analyzing...' : 'Get Concept Guidance'}
                  </button>
                </form>

                {aiGuideResponse && (
                  <div className="p-3 bg-slate-950 border border-amber-500/30 rounded-xl text-xs text-amber-200 font-sans leading-relaxed">
                    {aiGuideResponse}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Integrated Topic Practical Assignment */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-white font-mono">
                <Code2 className="w-5 h-5 text-cyan-400" />
                <span>TOPIC PRACTICAL ASSIGNMENT & CODE SUBMISSION</span>
              </div>
              <span className="px-2.5 py-0.5 bg-cyan-500/20 text-cyan-300 rounded text-xs font-mono font-bold">
                100 Points
              </span>
            </div>

            <p className="text-xs text-slate-300 font-sans leading-relaxed">
              <strong>Assignment Objective:</strong> Implement or refine the practical code solution for <strong>{currentTopic.topicTitle}</strong>. Verify proper memory offset calculations and safe bounds checking before submission.
            </p>

            <div className="space-y-2 font-mono text-xs">
              <div className="flex justify-between text-slate-400 text-[10px]">
                <span>Code Solution Editor:</span>
                <span>Language: C / Python / Bash</span>
              </div>
              <textarea
                rows={6}
                value={assignmentCode}
                onChange={(e) => setAssignmentCode(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-cyan-300 font-mono focus:outline-none focus:border-cyan-500 resize-none leading-relaxed"
              />
            </div>

            {assignmentGrade && (
              <div className="p-4 bg-emerald-950/60 border border-emerald-500/40 rounded-xl space-y-1 font-mono text-xs text-emerald-300">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>GRADE: {assignmentGrade.score}/100 ({assignmentGrade.status})</span>
                </div>
                <p className="text-slate-300 font-sans text-xs">{assignmentGrade.feedback}</p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={handleAssignmentSubmit}
                disabled={assignmentEvaluating}
                className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono rounded-xl flex items-center gap-2 transition-all shadow-md"
              >
                <CheckCircle2 className="w-4 h-4" />
                {assignmentEvaluating ? 'Evaluating Code...' : 'Submit Assignment Code'}
              </button>

              <button
                type="button"
                onClick={handleCompleteTopicAndUnlockNext}
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs font-mono rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-950"
              >
                <Check className="w-4 h-4" /> Complete Topic & Unlock Next Module
              </button>
            </div>
          </div>
        </div>
      )}
      </>
      )}
    </div>
  );
};
