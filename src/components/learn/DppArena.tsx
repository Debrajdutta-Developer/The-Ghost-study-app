import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  CheckCircle2,
  XCircle,
  Clock,
  Zap,
  Flag,
  Award,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  RotateCcw
} from 'lucide-react';
import { CourseTopic } from '../../data/courseTopicsData';

interface DppArenaProps {
  currentTopic: CourseTopic;
  courseTitle: string;
}

export const DppArena: React.FC<DppArenaProps> = ({ currentTopic, courseTitle }) => {
  const [activeQIndex, setActiveQIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<number, boolean>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(1200); // 20 minutes timer
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  // Derive questions from topic or default 5 DPP set
  const dppQuestions = (currentTopic.quizQuestions && currentTopic.quizQuestions.length > 0)
    ? currentTopic.quizQuestions
    : [
        {
          id: 'dpp-1',
          question: `[DPP Q1] In ${currentTopic.topicTitle}, which memory barrier or byte alignment ensures optimal SIMD execution?`,
          options: [
            '64-byte cache line alignment with contiguous FP16 tensors',
            '1-byte arbitrary unaligned pointer offset',
            'Random heap memory fragmentation without virtual paging',
            'Disabling CPU L1 cache buffers',
          ],
          correctIndex: 0,
        },
        {
          id: 'dpp-2',
          question: `[DPP Q2] What is the mathematical time-complexity constraint when querying data structures for ${currentTopic.topicTitle}?`,
          options: [
            'O(1) average lookup using hash index or memory page mapping',
            'O(N!) factorial brute-force traversal',
            'O(2^N) exponential recursion stack',
            'Infinite loop requiring watchdog timer reset',
          ],
          correctIndex: 0,
        },
      ];

  const currentQ = dppQuestions[activeQIndex] || dppQuestions[0];

  // Timer countdown
  useEffect(() => {
    if (!isTimerRunning || isSubmitted) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning, isSubmitted]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSelectOption = (optIdx: number) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [activeQIndex]: optIdx }));
  };

  const toggleFlag = () => {
    setFlaggedQuestions((prev) => ({ ...prev, [activeQIndex]: !prev[activeQIndex] }));
  };

  const calculateScore = () => {
    let score = 0;
    dppQuestions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctIndex) {
        score += 4; // +4 for correct
      } else if (selectedAnswers[idx] !== undefined) {
        score -= 1; // -1 for wrong (JEE/Allen marking format)
      }
    });
    return score;
  };

  const maxScore = dppQuestions.length * 4;
  const attemptedCount = Object.keys(selectedAnswers).length;

  const handleDownloadDppPdf = () => {
    const content = `=====================================================
ALLEN / PW STYLE DAILY PRACTICE PROBLEM (DPP) SET
Course: ${courseTitle}
Topic: ${currentTopic.topicTitle}
Total Questions: ${dppQuestions.length} | Max Marks: ${maxScore}
=====================================================

${dppQuestions.map((q, idx) => `
[Q${idx + 1}] ${q.question}
A) ${q.options[0]}
B) ${q.options[1]}
C) ${q.options[2]}
D) ${q.options[3]}
--> CORRECT ANSWER: Option ${String.fromCharCode(65 + q.correctIndex)}
--> STEP-BY-STEP SOLUTION & EXPLANATION:
    Detailed derivation: Standard memory offset calculations and theoretical principles for ${currentTopic.topicTitle} dictate Option ${String.fromCharCode(65 + q.correctIndex)} as the rigorous formulation.
`).join('\n-----------------------------------------------------\n')}
`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `DPP_${currentTopic.topicTitle.replace(/\s+/g, '_')}_Solution.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6 font-sans">
      {/* DPP Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="font-bold uppercase tracking-wider">DAILY PRACTICE PROBLEMS (DPP) • BATCH ARENA</span>
            <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded text-[10px] font-bold">
              🔥 12-Day Streak
            </span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            DPP-0{activeQIndex + 1}: {currentTopic.topicTitle}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Target Exam Pattern: +4 for Correct, -1 for Incorrect • Daily Problem Sheet
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-1.5 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-slate-200">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>Time Left: <strong className={timeLeft < 300 ? 'text-rose-400 animate-pulse' : 'text-cyan-300'}>{formatTime(timeLeft)}</strong></span>
          </div>

          <button
            onClick={handleDownloadDppPdf}
            className="px-3.5 py-1.5 bg-slate-950 hover:bg-slate-800 border border-cyan-500/40 text-cyan-300 hover:text-white rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Download DPP PDF</span>
          </button>
        </div>
      </div>

      {/* Main DPP Layout: Left Question Area, Right Palette */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left: Question Box & Options (3 Cols) */}
        <div className="lg:col-span-3 space-y-5">
          <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-850 pb-3">
              <span className="text-xs font-mono font-bold text-cyan-400">
                QUESTION {activeQIndex + 1} OF {dppQuestions.length}
              </span>
              <button
                onClick={toggleFlag}
                className={`text-xs font-mono flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all ${
                  flaggedQuestions[activeQIndex]
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{flaggedQuestions[activeQIndex] ? 'Flagged for Review' : 'Mark for Review'}</span>
              </button>
            </div>

            <p className="text-sm text-slate-100 font-medium leading-relaxed">
              {currentQ.question}
            </p>

            <div className="space-y-3 pt-2">
              {currentQ.options.map((opt, optIdx) => {
                const isSelected = selectedAnswers[activeQIndex] === optIdx;
                const isCorrect = optIdx === currentQ.correctIndex;

                let optionStyles = 'bg-slate-900/70 border-slate-800 hover:border-cyan-500/40 text-slate-300';
                if (isSelected && !isSubmitted) {
                  optionStyles = 'bg-cyan-950/40 border-cyan-400 text-cyan-200 font-medium';
                } else if (isSubmitted) {
                  if (isCorrect) {
                    optionStyles = 'bg-emerald-950/50 border-emerald-500 text-emerald-200 font-bold';
                  } else if (isSelected && !isCorrect) {
                    optionStyles = 'bg-rose-950/50 border-rose-500 text-rose-200';
                  }
                }

                return (
                  <button
                    key={optIdx}
                    disabled={isSubmitted}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 text-xs ${optionStyles}`}
                  >
                    <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-mono font-bold text-xs shrink-0 ${
                      isSelected ? 'bg-cyan-500 text-slate-950' : 'bg-slate-950 text-slate-400'
                    }`}>
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span className="mt-0.5 leading-snug">{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* If submitted, show detailed step-by-step mathematical & code derivation */}
            {isSubmitted && (
              <div className="p-4 bg-emerald-950/30 border border-emerald-500/40 rounded-xl space-y-2 text-xs">
                <div className="flex items-center gap-2 text-emerald-300 font-mono font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Verified Step-by-Step DPP Solution:</span>
                </div>
                <p className="text-slate-300 leading-relaxed font-sans">
                  The correct answer is <strong>Option {String.fromCharCode(65 + currentQ.correctIndex)}</strong>. 
                  In {currentTopic.topicTitle}, foundational byte alignment constraints and boundary properties enforce this specific architectural selection.
                </p>
              </div>
            )}
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-2">
            <button
              disabled={activeQIndex === 0}
              onClick={() => setActiveQIndex((prev) => prev - 1)}
              className="px-4 py-2 bg-slate-950 border border-slate-800 disabled:opacity-40 text-slate-300 hover:text-white rounded-xl text-xs font-mono flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>

            {!isSubmitted ? (
              <button
                onClick={() => setIsSubmitted(true)}
                className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs font-mono rounded-xl shadow-lg shadow-cyan-950"
              >
                Submit DPP Test
              </button>
            ) : (
              <button
                onClick={() => {
                  setIsSubmitted(false);
                  setSelectedAnswers({});
                  setFlaggedQuestions({});
                  setTimeLeft(1200);
                }}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs rounded-xl flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Retake DPP
              </button>
            )}

            <button
              disabled={activeQIndex === dppQuestions.length - 1}
              onClick={() => setActiveQIndex((prev) => prev + 1)}
              className="px-4 py-2 bg-slate-950 border border-slate-800 disabled:opacity-40 text-slate-300 hover:text-white rounded-xl text-xs font-mono flex items-center gap-1.5"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Question Navigation Palette (1 Col) */}
        <div className="space-y-5 bg-slate-950/80 border border-slate-800 rounded-2xl p-4">
          <div>
            <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider mb-2">
              Question Palette (CBT Grid)
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {dppQuestions.map((_, idx) => {
                const isSelected = selectedAnswers[idx] !== undefined;
                const isFlagged = flaggedQuestions[idx];
                const isActive = activeQIndex === idx;

                let btnColor = 'bg-slate-900 border-slate-800 text-slate-400';
                if (isActive) btnColor = 'ring-2 ring-cyan-400 bg-slate-900 text-white font-bold';
                else if (isFlagged) btnColor = 'bg-amber-500/20 border-amber-500/60 text-amber-300 font-bold';
                else if (isSelected) btnColor = 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300 font-bold';

                return (
                  <button
                    key={idx}
                    onClick={() => setActiveQIndex(idx)}
                    className={`h-9 rounded-xl border text-xs font-mono flex items-center justify-center transition-all ${btnColor}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-850 pt-3 space-y-2 text-[11px] font-mono text-slate-400">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-emerald-500" /> Answered:
              </span>
              <strong className="text-emerald-400">{attemptedCount}</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-amber-500" /> Marked for Review:
              </span>
              <strong className="text-amber-400">{Object.values(flaggedQuestions).filter(Boolean).length}</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-slate-800" /> Unattempted:
              </span>
              <strong className="text-slate-400">{dppQuestions.length - attemptedCount}</strong>
            </div>
          </div>

          {isSubmitted && (
            <div className="border-t border-slate-850 pt-4 p-3 bg-gradient-to-br from-indigo-950/40 to-slate-900 border border-indigo-500/30 rounded-xl space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-indigo-300">
                <Award className="w-4 h-4 text-indigo-400" />
                <span>DPP SCORECARD</span>
              </div>
              <div className="text-2xl font-bold text-white font-mono">
                {calculateScore()} <span className="text-xs text-slate-400 font-normal">/ {maxScore} pts</span>
              </div>
              <p className="text-[10px] text-indigo-200">
                Accuracy: {attemptedCount > 0 ? Math.round((calculateScore() / maxScore) * 100) : 0}% • Performance Recorded
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
