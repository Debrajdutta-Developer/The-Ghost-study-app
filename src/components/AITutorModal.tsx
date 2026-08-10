import React, { useState } from 'react';
import { Bot, Send, Sparkles, BookOpen, FileText, CheckCircle2, X, Terminal, Cpu, RefreshCw } from 'lucide-react';

interface AITutorModalProps {
  isOpen: boolean;
  onClose: () => void;
  trackCode: string;
}

export const AITutorModal: React.FC<AITutorModalProps> = ({ isOpen, onClose, trackCode }) => {
  const [activeMode, setActiveMode] = useState<'doubt' | 'explain' | 'cheatsheet' | 'grade'>('doubt');
  const [inputQuery, setInputQuery] = useState('');
  const [responseOutput, setResponseOutput] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputQuery.trim()) return;

    setLoading(true);
    setResponseOutput('');

    try {
      let endpoint = '/api/ai/doubt-solver';
      let bodyData: any = { question: inputQuery, trackContext: trackCode };

      if (activeMode === 'explain') {
        endpoint = '/api/ai/explain';
        bodyData = { conceptOrPaper: inputQuery };
      } else if (activeMode === 'cheatsheet') {
        endpoint = '/api/ai/cheatsheet';
        bodyData = { topic: inputQuery };
      } else if (activeMode === 'grade') {
        endpoint = '/api/ai/grade';
        bodyData = { assignmentTitle: 'Student Code Submission', studentSubmission: inputQuery };
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData),
      });

      if (!res.ok) {
        setResponseOutput('The Ghost AI server returned an error. Please try again.');
        return;
      }

      const text = await res.text();
      if (!text) {
        setResponseOutput('Empty response from AI engine.');
        return;
      }

      const data = JSON.parse(text);
      if (typeof data.result === 'string') {
        setResponseOutput(data.result);
      } else {
        setResponseOutput(JSON.stringify(data.result || data, null, 2));
      }
    } catch (err) {
      console.error(err);
      setResponseOutput('Error connecting to The Ghost AI Engine. Please check your network connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xl z-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl h-[85vh] flex flex-col shadow-2xl shadow-cyan-950/50 overflow-hidden relative">
        {/* Top Bar */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white shadow-md">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white tracking-wide">THE GHOST AI TUTOR 24/7</h2>
              <span className="text-[10px] font-mono text-cyan-400 block -mt-0.5">
                Powered by Google Gemini API (@google/genai)
              </span>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 p-2 gap-2 text-xs font-mono">
          <button
            onClick={() => setActiveMode('doubt')}
            className={`px-3 py-2 rounded-xl flex items-center gap-2 transition-all ${
              activeMode === 'doubt'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bot className="w-4 h-4" /> Doubt Solver
          </button>
          <button
            onClick={() => setActiveMode('explain')}
            className={`px-3 py-2 rounded-xl flex items-center gap-2 transition-all ${
              activeMode === 'explain'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-4 h-4" /> Explain Concept
          </button>
          <button
            onClick={() => setActiveMode('cheatsheet')}
            className={`px-3 py-2 rounded-xl flex items-center gap-2 transition-all ${
              activeMode === 'cheatsheet'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" /> Cheat-Sheet Generator
          </button>
          <button
            onClick={() => setActiveMode('grade')}
            className={`px-3 py-2 rounded-xl flex items-center gap-2 transition-all ${
              activeMode === 'grade'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" /> Auto-Grader Assistant
          </button>
        </div>

        {/* Output Output Terminal Display */}
        <div className="flex-1 p-6 overflow-y-auto bg-slate-950 font-mono text-xs text-slate-300 space-y-4">
          {!responseOutput && !loading && (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 space-y-2">
              <Cpu className="w-10 h-10 text-cyan-500/40 animate-pulse" />
              <p className="max-w-md">
                Enter your question, research paper text, or code snippet below for instant analysis from The Ghost Academic AI Engine.
              </p>
            </div>
          )}

          {loading && (
            <div className="flex items-center gap-3 text-cyan-400 py-8 justify-center">
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span>CONSULTING THE GHOST AI KNOWLEDGE BASE...</span>
            </div>
          )}

          {responseOutput && (
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl whitespace-pre-wrap leading-relaxed">
              {responseOutput}
            </div>
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="p-4 bg-slate-950 border-t border-slate-800 flex gap-3">
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder={
              activeMode === 'doubt'
                ? 'Ask any technical CS doubt...'
                : activeMode === 'explain'
                ? 'Paste paper abstract or complex concept name...'
                : activeMode === 'cheatsheet'
                ? 'Topic (e.g., Kubernetes Ingress, Transformer Attention, eBPF)...'
                : 'Paste student code to evaluate against grading rubric...'
            }
            className="flex-1 px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono rounded-xl flex items-center gap-2 transition-all disabled:opacity-50"
          >
            <Send className="w-4 h-4" /> SUBMIT
          </button>
        </form>
      </div>
    </div>
  );
};
