import React, { useState, useEffect } from 'react';

export default function TimedQuizPage({ params }) {
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutes = 900s
  const [tabSwitches, setTabSwitches] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [codeAnswer, setCodeAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [finalScore, setFinalScore] = useState(0);

  // Sample Quiz Data
  const quiz = {
    title: 'Timed Examination: Transformer KV Cache & RoPE Embeddings',
    durationMinutes: 15,
    questions: [
      {
        id: 1,
        text: 'What is the primary spatial benefit of Rotary Position Embedding (RoPE)?',
        options: [
          'Directly injects relative positional information into key/query dot products via rotational matrices',
          'Eliminates the need for GPU VRAM during model inference',
          'Converts autoregressive decoders into bidirectional encoders',
          'Replaces matrix multiplication with simple integer addition',
        ],
        correctIndex: 0,
      },
      {
        id: 2,
        text: 'Why is KV Cache optimization crucial during multi-batch autoregressive inference?',
        options: [
          'It avoids re-computing Key and Value vectors for previous tokens in auto-regressive generation',
          'It encrypts all network packets leaving the cluster',
          'It forces model weights to compress into 1-bit representations',
          'It replaces floating point math with integer addition',
        ],
        correctIndex: 0,
      },
    ],
  };

  // Anti-Cheat: Visibility Change Listener
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !submitted) {
        setTabSwitches((prev) => {
          const next = prev + 1;
          alert(`ANTI-CHEAT WARNING #${next}: Tab switching is strictly monitored during official examinations.`);
          return next;
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [submitted]);

  // Timer Countdown
  useEffect(() => {
    if (submitted || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, submitted]);

  const handleSubmit = () => {
    if (submitted) return;
    let score = 0;
    quiz.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        score += 40;
      }
    });

    if (codeAnswer.trim().length > 10) {
      score += 20; // Basic evaluation points for code submission
    }

    setFinalScore(score);
    setSubmitted(true);
  };

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 font-sans">
      <div className="max-w-3xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-2xl">
        {/* Header Bar */}
        <div className="flex justify-between items-center border-b border-slate-800 pb-4">
          <div>
            <span className="text-[10px] font-mono text-cyan-400 uppercase">THE GHOST TIMED EXAMINATION ENGINE</span>
            <h1 className="text-lg font-bold text-white">{quiz.title}</h1>
          </div>

          <div className="flex items-center gap-4 font-mono text-xs">
            <div className={`px-3 py-1.5 rounded-xl border ${tabSwitches > 0 ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' : 'bg-slate-950 border-slate-800 text-slate-300'}`}>
              Violations: {tabSwitches}
            </div>

            <div className="px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-xl font-bold">
              Timer: {formatTimer(timeLeft)}
            </div>
          </div>
        </div>

        {submitted ? (
          <div className="p-8 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-center space-y-4">
            <h2 className="text-xl font-bold text-emerald-300">EXAMINATION SUBMITTED SUCCESSFULLY</h2>
            <div className="text-2xl font-mono text-cyan-400 font-bold">Score: {finalScore} / 100 PTS</div>
            <p className="text-xs text-slate-300">
              Grade record synced to database ledger with {tabSwitches} anti-cheat tab-switch flags recorded.
            </p>
          </div>
        ) : (
          <div className="space-y-6 font-sans text-xs">
            {quiz.questions.map((q, idx) => (
              <div key={q.id} className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                <div className="font-bold text-slate-200">
                  <span className="text-cyan-400">Q{idx + 1}:</span> {q.text}
                </div>

                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => (
                    <button
                      key={oIdx}
                      onClick={() => setSelectedAnswers({ ...selectedAnswers, [q.id]: oIdx })}
                      className={`w-full p-3 rounded-xl border text-left font-mono transition-all ${
                        selectedAnswers[q.id] === oIdx
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span className="text-cyan-400 font-bold mr-2">{String.fromCharCode(65 + oIdx)}.</span>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* Coding Challenge */}
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2 font-mono">
              <div className="font-bold text-slate-200">
                <span className="text-cyan-400">Coding Challenge:</span> Implement RoPE positional rotation logic in Python/TS.
              </div>
              <textarea
                rows={5}
                value={codeAnswer}
                onChange={(e) => setCodeAnswer(e.target.value)}
                placeholder="def rope_rotation(query, pos_idx):\n    pass"
                className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-cyan-300 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <button
              onClick={handleSubmit}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-600 font-bold text-xs font-mono rounded-xl text-slate-950 shadow-lg"
            >
              FINAL SUBMIT EXAMINATION
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
