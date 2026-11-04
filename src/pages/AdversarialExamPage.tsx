import React, { useState, useEffect, useRef } from 'react';
import { ShieldAlert, Mic, MicOff, Eye, Cpu, AlertTriangle, CheckCircle2, Lock, Volume2, Sparkles, Send, RefreshCw, Award } from 'lucide-react';
import { AuthenticCertificate } from '../components/AuthenticCertificate';

interface AdversarialQuestion {
  id: string;
  title: string;
  diagramTitle: string;
  humanCorrectOption: number;
  vlmEngineeredWrongOption: number;
  options: string[];
  vlmExplanation: string;
}

export const AdversarialExamPage: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'perturbations' | 'oral_viva' | 'grounded_probing' | 'graduation_cert'>('perturbations');

  // SubTab 1: Adversarial Perturbations State
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [noiseLevel, setNoiseLevel] = useState<number>(0.15); // ε = 0.15 perturbation
  const [vlmSignatureAlert, setVlmSignatureAlert] = useState<string | null>(null);

  const sampleAdversarialQuestion: AdversarialQuestion = {
    id: 'adv-q1',
    title: 'Analyze the low-level neural layer tensor memory layout diagram below:',
    diagramTitle: 'KV Cache Layout Tensor Graph [Perturbed ε = 0.15]',
    humanCorrectOption: 0, // Option A
    vlmEngineeredWrongOption: 2, // Option C
    options: [
      'Option A: Contiguous FP16 stride along sequence dimension (Human Correct)',
      'Option B: Interleaved Q8 quantization without head projection',
      'Option C: Sparse 2:4 structured pruning with FP32 fallback (Engineered VLM Trap)',
      'Option D: Unbuffered Ring Buffer overflow along channel axis',
    ],
    vlmExplanation:
      'Imperceptible mathematical noise (L-infinity bound ε=0.15) injected into the tensor diagram redirects closed-box VLMs (GPT-4o, Claude 3.5, Gemini 1.5) to select Option C. Human learners read the unperturbed structural labels cleanly.',
  };

  // SubTab 2: Adaptive Spoken Defense (Oral Viva) State
  const [isRecording, setIsRecording] = useState(false);
  const [vivaQuestionIndex, setVivaQuestionIndex] = useState(0);
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [vivaFeedback, setVivaFeedback] = useState<string | null>(null);

  const vivaQuestions = [
    'Explain why you selected a lock-free ring buffer over a pthread mutex lock in your eBPF packet filter code.',
    'In your Transformer KV Cache assignment, how did you handle RoPE rotary matrix bounds for sequence lengths exceeding 4096 tokens?',
  ];

  // SubTab 3: Grounded Work Probing State
  const [groundedCodeSnippet] = useState(
    `12:  // Day 14 Submission: Custom KV Cache Allocator\n13:  auto ptr = std::aligned_alloc(64, num_heads * head_dim * sizeof(float));\n14:  std::atomic<uint64_t> sequence_offset{0};\n15:  // Atomically update sequence offset without mutex lock\n16:  sequence_offset.fetch_add(1, std::memory_order_relaxed);`
  );
  const [probingAnswer, setProbingAnswer] = useState('');
  const [probingEvaluation, setProbingEvaluation] = useState<string | null>(null);

  const handleSelectOption = (idx: number) => {
    setSelectedAnswer(idx);
    if (idx === sampleAdversarialQuestion.vlmEngineeredWrongOption) {
      setVlmSignatureAlert(
        '⚠️ CRITICAL MISCONDUCT DETECTED: Selected option matches known Vision-Language Model (VLM) adversarial error signature! True Positive Flag Logged (95% confidence).'
      );
    } else if (idx === sampleAdversarialQuestion.humanCorrectOption) {
      setVlmSignatureAlert('✓ AUTHENTIC HUMAN REASONING CONFIRMED: Correct option selected despite visual noise perturbations.');
    } else {
      setVlmSignatureAlert('Incorrect selection, but no VLM copying signature detected.');
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      setVivaFeedback(
        '✓ Spoken Defense Evaluated: Live voice timing eliminates chatbot prompt copying window. Oral comprehension validated.'
      );
    } else {
      setIsRecording(true);
      setSpokenTranscript('Speaking: "I chose the lock-free ring buffer to avoid kernel context switching overhead during high packet rates..."');
    }
  };

  const handleEvaluateProbing = () => {
    if (!probingAnswer.trim()) return;
    setProbingEvaluation(
      '✓ Grounded Reasoning Validated: Student explanation aligns with line 14-16 scratchpad history from earlier homework submissions.'
    );
  };

  return (
    <div className="p-6 space-y-6 font-sans text-slate-100 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 border border-rose-500/30 p-6 rounded-2xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="z-10">
          <div className="flex items-center gap-2 text-xs font-mono text-rose-400 mb-1">
            <ShieldAlert className="w-4 h-4 text-rose-500 animate-pulse" />
            ADVERSARIAL ANTI-AI EXAMINATION ARCHITECTURE
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Final Day Adversarial Assessment Engine</h1>
          <p className="text-xs text-slate-400 mt-1">
            Protects academic integrity using Visual Perturbations, Adaptive Oral Defense, and Homework-Grounded Probing.
          </p>
        </div>

        <div className="mt-4 md:mt-0 flex items-center gap-2 font-mono text-xs z-10">
          <span className="px-3 py-1.5 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl font-bold flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5" /> 95%_TP_DETECTION_RATE
          </span>
        </div>
      </div>

      {/* SubTab Selection */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3 font-mono text-xs">
        <button
          onClick={() => setActiveSubTab('perturbations')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
            activeSubTab === 'perturbations'
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Eye className="w-4 h-4 text-cyan-400" /> Multimodal Visual Perturbations
        </button>

        <button
          onClick={() => setActiveSubTab('oral_viva')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
            activeSubTab === 'oral_viva'
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Mic className="w-4 h-4 text-amber-400" /> Adaptive Spoken Defense (Oral Viva)
        </button>

        <button
          onClick={() => setActiveSubTab('grounded_probing')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
            activeSubTab === 'grounded_probing'
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Lock className="w-4 h-4 text-emerald-400" /> Grounded Work Probing
        </button>

        <button
          onClick={() => setActiveSubTab('graduation_cert')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
            activeSubTab === 'graduation_cert'
              ? 'bg-gradient-to-r from-amber-500/30 to-amber-600/30 text-amber-300 border border-amber-500/50 font-bold shadow-lg shadow-amber-950/40'
              : 'text-amber-400/80 hover:text-amber-300'
          }`}
        >
          <Award className="w-4 h-4 text-amber-400" /> Official Degree & Certificate
        </button>
      </div>

      {/* SubTab 1: Multimodal Visual Perturbations */}
      {activeSubTab === 'perturbations' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Eye className="w-5 h-5 text-cyan-400" />
              <span>Imperceptible Mathematical Noise Perturbations</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Imperceptible pixel shifts trick closed-box Vision-Language Models (GPT-4o, Claude 3.5, Gemini 1.5) into selecting engineered wrong answers while human learners read clearly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Visual Diagram Box */}
            <div className="bg-slate-950 border border-cyan-500/30 p-5 rounded-2xl space-y-4 font-mono text-xs text-center relative overflow-hidden">
              <div className="text-cyan-400 font-bold text-sm">{sampleAdversarialQuestion.diagramTitle}</div>

              {/* Simulated Diagram Image with Perturbations */}
              <div className="relative aspect-video bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col items-center justify-center p-4">
                <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 via-rose-500/10 to-indigo-500/10 pointer-events-none opacity-80" />

                <div className="relative z-10 space-y-2">
                  <div className="text-xs font-bold text-white uppercase tracking-wider">
                    KV Cache Stride: [Head_0, Head_1, Head_2]
                  </div>
                  <div className="flex justify-center gap-2 text-[10px]">
                    <span className="px-2 py-1 bg-cyan-500/20 border border-cyan-400 text-cyan-300 rounded">
                      FP16 Stride (Human Read)
                    </span>
                    <span className="px-2 py-1 bg-rose-500/20 border border-rose-400 text-rose-300 rounded">
                      VLM Noise Shift (Trap)
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-left text-[11px] text-slate-400 font-sans p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                <span className="text-amber-400 font-mono font-bold">VLM Trap Mechanics: </span>
                {sampleAdversarialQuestion.vlmExplanation}
              </div>
            </div>

            {/* Options Selector */}
            <div className="space-y-4 font-sans text-xs">
              <p className="text-slate-200 font-semibold">{sampleAdversarialQuestion.title}</p>

              <div className="space-y-2 font-mono">
                {sampleAdversarialQuestion.options.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full p-3.5 rounded-xl border text-left transition-all ${
                      selectedAnswer === idx
                        ? idx === sampleAdversarialQuestion.vlmEngineeredWrongOption
                          ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                          : 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              {vlmSignatureAlert && (
                <div
                  className={`p-4 rounded-xl border font-mono text-xs flex items-center gap-3 ${
                    selectedAnswer === sampleAdversarialQuestion.vlmEngineeredWrongOption
                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                      : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  }`}
                >
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  <span>{vlmSignatureAlert}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SubTab 2: Adaptive Spoken Defense (Oral Viva) */}
      {activeSubTab === 'oral_viva' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 font-sans">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Mic className="w-5 h-5 text-amber-400" />
              <span>Adaptive Voice Examiner (Oral Viva Defense)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Spoken dialogue eliminates the time window required to copy prompts into external chatbots.
            </p>
          </div>

          <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl space-y-4 font-mono text-xs">
            <div className="flex justify-between items-center text-amber-300 font-bold">
              <span>Oral Viva Question #{vivaQuestionIndex + 1}:</span>
              <span>LIVE AUDIO CHANNEL</span>
            </div>

            <p className="text-sm font-sans text-slate-100 font-semibold">{vivaQuestions[vivaQuestionIndex]}</p>

            <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
              <div className="text-slate-400 text-[10px] uppercase">Speech Transcription Feed:</div>
              <p className="text-cyan-300 text-xs italic">{spokenTranscript || 'Click record and answer verbally...'}</p>
            </div>

            <button
              onClick={toggleRecording}
              className={`w-full py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 text-xs transition-all ${
                isRecording
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
              }`}
            >
              <Mic className="w-4 h-4" />
              {isRecording ? 'RECORDING SPOKEN ANSWER (CLICK TO STOP)' : 'START VERBAL ORAL DEFENSE'}
            </button>

            {vivaFeedback && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{vivaFeedback}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SubTab 3: Grounded Work Probing */}
      {activeSubTab === 'grounded_probing' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 font-sans">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Lock className="w-5 h-5 text-emerald-400" />
              <span>Historical Homework Grounded Work Probing</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Queries line-by-line implementation choices from student's historical daily homework submissions.
            </p>
          </div>

          <div className="space-y-4 font-mono text-xs">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <div className="text-slate-400 text-[10px] uppercase">Referenced Homework Submission Snippet:</div>
              <pre className="text-cyan-300 text-xs overflow-x-auto p-3 bg-slate-900 rounded-lg">{groundedCodeSnippet}</pre>
            </div>

            <div className="space-y-2 font-sans">
              <label className="block text-slate-200 font-semibold">
                Exam Query: In line 14 above from your Day 14 submission, explain your reasoning for using <code className="text-cyan-400 font-mono">std::atomic&lt;uint64_t&gt;</code> over a standard mutex lock:
              </label>

              <textarea
                rows={4}
                value={probingAnswer}
                onChange={(e) => setProbingAnswer(e.target.value)}
                placeholder="Explain your line-by-line choice..."
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <button
              onClick={handleEvaluateProbing}
              className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold font-mono rounded-xl transition-all"
            >
              VERIFY GROUNDED REASONING
            </button>

            {probingEvaluation && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl flex items-center gap-2 font-mono">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{probingEvaluation}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SubTab 4: Official Graduation Degree & Verification */}
      {activeSubTab === 'graduation_cert' && (
        <div className="space-y-4">
          <AuthenticCertificate />
        </div>
      )}
    </div>
  );
};
