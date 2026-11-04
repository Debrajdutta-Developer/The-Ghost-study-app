import React, { useState, useEffect, useRef } from 'react';
import { UserCheck, FileText, Send, CheckCircle2, ArrowLeft, Shield, BrainCircuit, Award, HelpCircle, Check, AlertTriangle, Globe, Lock, EyeOff } from 'lucide-react';
import { PassportPhotoUpload } from '../components/PassportPhotoUpload';

interface FacultyApplicationPageProps {
  onBackToLogin?: () => void;
}

interface Question {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
}

interface ExamData {
  examId: string;
  ipAddress: string;
  generatedFor: string;
  streamType: string;
  streamTitle: string;
  questions: Question[];
}

export const FacultyApplicationPage: React.FC<FacultyApplicationPageProps> = ({ onBackToLogin }) => {
  // Step state: 'INFO' | 'EXAM' | 'SUBMITTED'
  const [step, setStep] = useState<'INFO' | 'EXAM' | 'SUBMITTED'>('INFO');

  // Form states
  const [candidateName, setCandidateName] = useState('');
  const [email, setEmail] = useState('');
  const [qualification, setQualification] = useState('Ph.D. / M.Tech / Senior Faculty');
  const [expertiseArea, setExpertiseArea] = useState('CUSTOM');
  const [customCourseName, setCustomCourseName] = useState('');
  const [customDepartment, setCustomDepartment] = useState('');
  const [targetBatchLevel, setTargetBatchLevel] = useState('Competitive / Advanced Track');
  const [courseDuration, setCourseDuration] = useState('12 Months (120 Lectures)');
  const [resumeLink, setResumeLink] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');

  // Exam states
  const [loadingExam, setLoadingExam] = useState(false);
  const [examData, setExamData] = useState<ExamData | null>(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  
  // Submission & Email Dispatch states
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [finalScore, setFinalScore] = useState(0);
  const [dispatchStatus, setDispatchStatus] = useState('');
  const [clientIp, setClientIp] = useState('Detecting...');
  const [wasTabSwitchAutoSubmit, setWasTabSwitchAutoSubmit] = useState(false);

  const stepRef = useRef(step);
  stepRef.current = step;

  const examDataRef = useRef(examData);
  examDataRef.current = examData;

  const userAnswersRef = useRef(userAnswers);
  userAnswersRef.current = userAnswers;

  const candidateNameRef = useRef(candidateName);
  candidateNameRef.current = candidateName;

  const emailRef = useRef(email);
  emailRef.current = email;

  const expertiseAreaRef = useRef(expertiseArea);
  expertiseAreaRef.current = expertiseArea;

  const customCourseNameRef = useRef(customCourseName);
  customCourseNameRef.current = customCourseName;

  const customDepartmentRef = useRef(customDepartment);
  customDepartmentRef.current = customDepartment;

  const clientIpRef = useRef(clientIp);
  clientIpRef.current = clientIp;

  const resumeLinkRef = useRef(resumeLink);
  resumeLinkRef.current = resumeLink;

  const photoUrlRef = useRef(photoUrl);
  photoUrlRef.current = photoUrl;

  const qualificationRef = useRef(qualification);
  qualificationRef.current = qualification;

  const isSubmittingRef = useRef(false);

  const streamTitles: Record<string, string> = {
    AI_ML: 'CS-01: Advanced AI, LLMs & Agentic Systems',
    CYBER_SEC: 'CS-02: Offensive Cyber Security & Zero-Trust Architecture',
    QUANTUM_COMP: 'CS-03: Quantum Computing & Post-Quantum Cryptography',
    CLOUD_K8S: 'CS-04: Cloud Architecture & Microservices',
    HFT_SYSTEMS: 'CS-05: High-Frequency Trading & Low-Latency Systems',
    EBPF_LINUX: 'CS-06: eBPF Kernel Probing & Linux Systems',
    COMPILERS: 'CS-10: Compiler Construction & LLVM',
    PHYSICS_ADV: 'Physics (Mechanics, Electromagnetism & Modern Physics)',
    MATHS_ADV: 'Advanced Mathematics & Calculus',
    CHEM_ADV: 'Chemistry (Organic, Inorganic & Physical)',
    BIOLOGY_NEET: 'Biological Sciences & NEET Medicine',
    DATA_SCIENCE: 'Data Science, Statistics & Analytics',
    FULL_STACK: 'Full Stack Software Architecture & Web3',
    CUSTOM: 'Other / Custom Subject & Department',
  };

  // Step 1: Start Exam for Selected Stream
  const handleStartExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName.trim() || !email.trim()) {
      setErrorMsg('Please provide candidate full name and institutional email.');
      return;
    }
    setErrorMsg('');
    setLoadingExam(true);

    try {
      const res = await fetch('/api/faculty/generate-exam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: candidateName,
          email,
          qualification,
          streamType: expertiseArea,
          customCourseName: expertiseArea === 'CUSTOM' ? customCourseName : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate faculty qualification exam');

      if (data.exam) {
        setExamData(data.exam);
        setClientIp(data.exam.ipAddress || '127.0.0.1');
        setUserAnswers({});
        setCurrentQIndex(0);
        setWasTabSwitchAutoSubmit(false);
        setStep('EXAM');
      } else {
        throw new Error('Exam payload format error');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error generating stream-specific exam');
    } finally {
      setLoadingExam(false);
    }
  };

  // Select Option in Exam
  const handleOptionSelect = (qIndex: number, optionIdx: number) => {
    setUserAnswers((prev) => ({ ...prev, [qIndex]: optionIdx }));
  };

  // Step 2: Submit Exam & Dispatch Email to Godfather Authority
  const handleSubmitExam = async (isAutoSubmitViolation = false) => {
    if (!examDataRef.current || isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setLoadingSubmit(true);
    setErrorMsg('');

    const currentData = examDataRef.current;
    const currentAnswers = userAnswersRef.current;

    // Calculate score
    let correctCount = 0;
    currentData.questions.forEach((q, idx) => {
      if (currentAnswers[idx] === q.correctIndex) {
        correctCount++;
      }
    });

    const calculatedScore = Math.round((correctCount / currentData.questions.length) * 100);
    setFinalScore(calculatedScore);

    const streamTitleName = streamTitles[expertiseAreaRef.current] || customCourseNameRef.current || expertiseAreaRef.current;
    const violationNote = isAutoSubmitViolation ? ' [⚠️ AUTO-SUBMITTED: BROWSER TAB SWITCH VIOLATION DETECTED]' : '';
    const reportText = `Stream: ${streamTitleName} | Candidate IP: ${clientIpRef.current} | Exam ID: ${currentData.examId} | Correct: ${correctCount}/${currentData.questions.length} (${calculatedScore}%)${violationNote}`;

    try {
      const res = await fetch('/api/faculty/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: candidateNameRef.current,
          email: emailRef.current,
          qualification: qualificationRef.current,
          resumeUrl: resumeLinkRef.current || 'https://arxiv.org/pdf/2401.00000',
          photoUrl: photoUrlRef.current || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
          streamType: expertiseAreaRef.current === 'CUSTOM' ? 'OTHER' : expertiseAreaRef.current,
          customCourseName: expertiseAreaRef.current === 'CUSTOM' ? customCourseNameRef.current : undefined,
          examScore: calculatedScore,
          examReport: reportText,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit faculty application');

      if (isAutoSubmitViolation) {
        setWasTabSwitchAutoSubmit(true);
        setDispatchStatus(`⚠️ EXAM AUTO-SUBMITTED & FLAGGED: Tab switch violation logged for IP ${clientIpRef.current}. Score (${calculatedScore}%) emailed to Godfather Authority (sunilsoren@gmail.com)!`);
      } else {
        setDispatchStatus(`⚡ Vetting Report & Score (${calculatedScore}%) successfully emailed to Godfather Authority (sunilsoren@gmail.com)!`);
      }
      setStep('SUBMITTED');
    } catch (err: any) {
      setErrorMsg(err.message || 'Error dispatching application email');
    } finally {
      setLoadingSubmit(false);
      isSubmittingRef.current = false;
    }
  };

  // INSTANT IP DETECTION ON MOUNT
  useEffect(() => {
    let isMounted = true;
    fetch('/api/my-ip')
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data && data.ip) {
          setClientIp(data.ip);
        }
      })
      .catch(() => {
        if (isMounted) setClientIp('127.0.0.1');
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // PROCTORING LISTENER: Detect Tab Switch / Window Blur during EXAM step
  useEffect(() => {
    const handleVisibilityOrBlurChange = () => {
      if (stepRef.current === 'EXAM' && !isSubmittingRef.current) {
        if (document.hidden || !document.hasFocus()) {
          console.warn('Proctoring alert: Browser tab switch or window unfocus detected! Auto-submitting exam.');
          handleSubmitExam(true);
        }
      }
    };

    window.addEventListener('visibilitychange', handleVisibilityOrBlurChange);
    window.addEventListener('blur', handleVisibilityOrBlurChange);

    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityOrBlurChange);
      window.removeEventListener('blur', handleVisibilityOrBlurChange);
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 relative font-sans">
      {/* Background Decorative Element */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.05)_0,transparent_100%)] pointer-events-none" />

      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative z-10 space-y-6">
        {onBackToLogin && (
          <button
            type="button"
            onClick={onBackToLogin}
            className="flex items-center gap-1.5 text-xs font-mono text-cyan-400 hover:text-cyan-300 transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Faculty Login Gateway
          </button>
        )}

        {/* Header */}
        <div className="border-b border-slate-800/80 pb-4">
          <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-full text-xs font-mono">
              <UserCheck className="w-4 h-4" /> FACULTY REGISTRATION & COMPETENCY EXAM
            </div>
            {clientIp && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-purple-500/10 border border-purple-500/30 text-purple-300 rounded-lg text-[10px] font-mono">
                <Globe className="w-3.5 h-3.5 text-purple-400" /> PROCTORED IP: <strong className="text-white">{clientIp}</strong>
              </div>
            )}
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">Faculty Qualification & Stream Vetting</h1>
          <p className="text-xs text-slate-400 mt-1">
            Mandatory IP-tracked qualification exam per selected stream. Exam score & credentials will be automatically emailed to Godfather Authority (<strong className="text-slate-200">sunilsoren@gmail.com</strong>).
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl font-mono text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1: CANDIDATE INFO & STREAM SELECTION */}
        {step === 'INFO' && (
          <form onSubmit={handleStartExam} className="space-y-4 font-sans text-xs">
            {/* Passport Photo Upload */}
            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl">
              <PassportPhotoUpload
                photoUrl={photoUrl}
                onChange={(base64) => setPhotoUrl(base64)}
                label="FACULTY PASSPORT SIZE PHOTO"
                theme="purple"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-slate-400 uppercase mb-1.5">Candidate Full Name (Sir / Madam)</label>
                <input
                  type="text"
                  required
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="Dr. Evelyn Vance"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div>
                <label className="block font-mono text-slate-400 uppercase mb-1.5">Institutional Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="evelyn.vance@ghost-academy.org"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-slate-400 uppercase mb-1.5">Highest Academic Qualification</label>
              <input
                type="text"
                required
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                placeholder="Ph.D. / M.Tech in CS & AI"
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <div>
              <label className="block font-mono text-slate-400 uppercase mb-1.5 flex items-center justify-between">
                <span>Faculty Subject Track / Specialization</span>
                <span className="text-[10px] text-cyan-400 font-normal">Choose Predefined or Enter Custom</span>
              </label>
              <select
                value={expertiseArea}
                onChange={(e) => setExpertiseArea(e.target.value)}
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-cyan-300 focus:outline-none focus:border-cyan-500 font-mono"
              >
                <option value="CUSTOM">🌟 Other / Enter Custom Subject & Department (Any Field)</option>
                <option value="AI_ML">CS-01: Advanced AI, LLMs & Agentic Systems</option>
                <option value="CYBER_SEC">CS-02: Offensive Cyber Security & Zero-Trust</option>
                <option value="QUANTUM_COMP">CS-03: Quantum Computing & Cryptography</option>
                <option value="CLOUD_K8S">CS-04: Cloud Architecture & Microservices</option>
                <option value="HFT_SYSTEMS">CS-05: High-Frequency Trading Systems</option>
                <option value="EBPF_LINUX">CS-06: eBPF Kernel Probing & Linux Systems</option>
                <option value="COMPILERS">CS-10: Compiler Construction & LLVM</option>
                <option value="PHYSICS_ADV">Physics (Mechanics, Electromagnetism & Quantum)</option>
                <option value="MATHS_ADV">Advanced Mathematics, Calculus & Linear Algebra</option>
                <option value="CHEM_ADV">Chemistry (Organic, Inorganic & Physical)</option>
                <option value="BIOLOGY_NEET">Biological Sciences & Medical NEET</option>
                <option value="DATA_SCIENCE">Data Science, Analytics & Big Data</option>
                <option value="FULL_STACK">Full Stack Software Engineering & Web3</option>
              </select>
            </div>

            {expertiseArea === 'CUSTOM' && (
              <div className="p-4 bg-cyan-950/20 border border-cyan-500/30 rounded-2xl space-y-3 font-sans">
                <div className="flex items-center gap-1.5 text-cyan-300 font-mono font-semibold text-xs">
                  <BrainCircuit className="w-4 h-4 text-cyan-400" />
                  <span>Custom Faculty Track Configuration</span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-slate-400 uppercase text-[10px] mb-1">
                      Custom Subject / Course Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customCourseName}
                      onChange={(e) => setCustomCourseName(e.target.value)}
                      placeholder="e.g. Organic Reaction Mechanisms or Distributed Systems"
                      className="w-full p-2.5 bg-slate-950 border border-cyan-500/40 rounded-xl text-xs text-cyan-200 focus:outline-none focus:border-cyan-400 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-slate-400 uppercase text-[10px] mb-1">
                      Department / Faculty School
                    </label>
                    <input
                      type="text"
                      value={customDepartment}
                      onChange={(e) => setCustomDepartment(e.target.value)}
                      placeholder="e.g. School of Chemical Sciences or Dept of CS"
                      className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-slate-400 uppercase text-[10px] mb-1">
                      Target Curriculum / Student Batch Level
                    </label>
                    <input
                      type="text"
                      value={targetBatchLevel}
                      onChange={(e) => setTargetBatchLevel(e.target.value)}
                      placeholder="e.g. JEE Advanced, NEET-UG, College Degree, Olympiad"
                      className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-slate-400 uppercase text-[10px] mb-1">
                      Course Duration / Total Lectures
                    </label>
                    <input
                      type="text"
                      value={courseDuration}
                      onChange={(e) => setCourseDuration(e.target.value)}
                      placeholder="e.g. 6 Months (90 Lectures)"
                      className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block font-mono text-slate-400 uppercase mb-1.5">External Portfolio / Resume Link</label>
              <input
                type="url"
                required
                value={resumeLink}
                onChange={(e) => setResumeLink(e.target.value)}
                placeholder="https://arxiv.org/pdf/... or https://linkedin.com/in/..."
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 font-mono text-[11px] flex items-start gap-2">
              <Shield className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong>IP PROCTORED MANDATORY EXAM:</strong> Upon clicking below, a stream-specific 10-question technical competency exam will be synthesized for your session. Your score and exam log will be directly emailed to Godfather Authority (<strong className="text-white">sunilsoren@gmail.com</strong>).
              </div>
            </div>

            <button
              type="submit"
              disabled={loadingExam}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 hover:from-cyan-400 hover:to-purple-500 disabled:opacity-50 font-bold text-xs font-mono rounded-xl text-slate-950 shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <BrainCircuit className="w-4 h-4" />
              {loadingExam ? 'SYNTHESIZING STREAM QUALIFICATION EXAM...' : `START ${streamTitles[expertiseArea] || 'QUALIFICATION'} EXAM ➔`}
            </button>
          </form>
        )}

        {/* STEP 2: INTERACTIVE STREAM EXAM */}
        {step === 'EXAM' && examData && (
          <div className="space-y-6">
            {/* Proctoring Warning Banner */}
            <div className="p-3 bg-rose-500/10 border border-rose-500/40 rounded-xl text-rose-300 font-mono text-[11px] flex items-start gap-2.5 shadow-inner">
              <Lock className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-rose-200 uppercase tracking-wide">STRICT PROCTORING & TAB-LOCK ACTIVE:</strong>
                <p className="text-slate-300 font-sans text-[11px] mt-0.5">
                  Do NOT switch browser tabs, minimize the window, or open external tools. Tab switching will trigger an <strong>IMMEDIATE AUTO-SUBMISSION</strong> and report a proctoring flag for IP <strong className="text-purple-300">{examData.ipAddress}</strong>!
                </p>
              </div>
            </div>

            {/* Exam Progress Header */}
            <div className="p-4 bg-slate-950/90 border border-cyan-800/60 rounded-2xl space-y-3 font-mono">
              <div className="flex items-center justify-between text-xs text-cyan-300 border-b border-slate-800 pb-2 flex-wrap gap-2">
                <span className="font-bold flex items-center gap-1.5">
                  <BrainCircuit className="w-4 h-4 text-cyan-400" />
                  {examData.streamTitle}
                </span>
                <span className="text-[11px] text-slate-400">
                  EXAM REF: <strong className="text-white">{examData.examId}</strong> | IP: <strong className="text-purple-300">{examData.ipAddress}</strong>
                </span>
              </div>

              {/* Progress bar */}
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Question {currentQIndex + 1} of {examData.questions.length}</span>
                  <span>{Math.round(((currentQIndex + 1) / examData.questions.length) * 100)}% Completed</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all duration-300"
                    style={{ width: `${((currentQIndex + 1) / examData.questions.length) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Current Question */}
            {(() => {
              const q = examData.questions[currentQIndex];
              const selectedOpt = userAnswers[currentQIndex];

              return (
                <div className="space-y-4">
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl">
                    <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider block mb-1">
                      QUESTION #{currentQIndex + 1}
                    </span>
                    <p className="text-sm font-semibold text-white leading-relaxed">{q.question}</p>
                  </div>

                  {/* Options */}
                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = selectedOpt === optIdx;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => handleOptionSelect(currentQIndex, optIdx)}
                          className={`w-full p-3.5 rounded-xl text-left text-xs transition-all flex items-start gap-3 border cursor-pointer ${
                            isSelected
                              ? 'bg-cyan-950/80 border-cyan-400 text-white shadow-md'
                              : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                          }`}
                        >
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center font-mono font-bold text-[10px] shrink-0 ${
                            isSelected ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="leading-snug">{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-800">
              <button
                type="button"
                disabled={currentQIndex === 0}
                onClick={() => setCurrentQIndex((prev) => Math.max(0, prev - 1))}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 rounded-xl text-xs font-mono text-slate-300 cursor-pointer"
              >
                ◀ Previous Question
              </button>

              {currentQIndex < examData.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentQIndex((prev) => prev + 1)}
                  className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 font-bold rounded-xl text-xs font-mono text-slate-950 shadow-md cursor-pointer"
                >
                  Next Question ➔
                </button>
              ) : (
                <button
                  type="button"
                  disabled={loadingSubmit}
                  onClick={handleSubmitExam}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-50 font-bold rounded-xl text-xs font-mono text-slate-950 shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {loadingSubmit ? 'DISPATCHING EMAIL & SCORE...' : 'FINISH EXAM & DISPATCH RESULTS ➔'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* STEP 3: EXAM RESULT & EMAIL DISPATCH CONFIRMATION */}
        {step === 'SUBMITTED' && (
          <div className="p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-center space-y-4 font-mono">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <h2 className="text-lg font-bold text-emerald-300 tracking-tight">
              EXAM COMPLETED & VETTING REPORT DISPATCHED
            </h2>

            {wasTabSwitchAutoSubmit && (
              <div className="p-4 bg-rose-950/80 border border-rose-500 text-rose-200 rounded-xl text-xs font-mono text-left space-y-1">
                <div className="flex items-center gap-2 font-bold text-rose-400 text-sm">
                  <EyeOff className="w-5 h-5 text-rose-400" /> EXAM AUTO-SUBMITTED (PROCTORING VIOLATION)
                </div>
                <p className="text-rose-300 font-sans text-[11px]">
                  A browser tab-switch or window focus loss was detected during the active exam session. The exam paper was immediately sealed, scored, and logged with a proctoring flag for IP <strong className="text-white">{clientIp}</strong>.
                </p>
              </div>
            )}

            <div className="p-4 bg-slate-950/90 border border-slate-800 rounded-xl space-y-2 text-left text-xs font-sans">
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400 font-mono">CANDIDATE:</span>
                <span className="font-bold text-white">{candidateName} ({email})</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400 font-mono">FACULTY STREAM:</span>
                <span className="font-bold text-cyan-300">{streamTitles[expertiseArea] || customCourseName}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400 font-mono">PROCTORED SESSION IP:</span>
                <span className="font-bold text-purple-300">{clientIp}</span>
              </div>
              <div className="flex justify-between items-center pt-1">
                <span className="text-slate-400 font-mono">COMPETENCY EXAM SCORE:</span>
                <span className="font-extrabold text-base text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-lg border border-emerald-500/40">
                  {finalScore} / 100
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-300 font-sans leading-relaxed">
              An encrypted vetting notification including candidate credentials, passport photo, resume, client IP address (<strong className="text-purple-300">{clientIp}</strong>), and exam report has been dispatched to Godfather Authority (<strong className="text-white">sunilsoren@gmail.com</strong>).
            </p>

            {dispatchStatus && (
              <div className="p-3.5 bg-cyan-950/80 border border-cyan-800 text-cyan-300 rounded-xl text-xs font-mono">
                {dispatchStatus}
              </div>
            )}

            {onBackToLogin && (
              <button
                type="button"
                onClick={onBackToLogin}
                className="mt-4 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-cyan-300 font-mono text-xs font-bold rounded-xl transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" /> RETURN TO FACULTY LOGIN GATEWAY
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

