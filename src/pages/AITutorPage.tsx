import React, { useState } from 'react';
import { Bot, BookOpen, FileText, CheckCircle2, Send, RefreshCw, Cpu, Sparkles } from 'lucide-react';

interface AITutorPageProps {
  trackCode: string;
}

export const AITutorPage: React.FC<AITutorPageProps> = ({ trackCode }) => {
  const [activeTab, setActiveTab] = useState<'doubt' | 'explain' | 'cheatsheet' | 'grade'>('doubt');
  const [inputQuery, setInputQuery] = useState('');
  const [outputResult, setOutputResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputQuery.trim()) return;

    setLoading(true);
    setOutputResult('');

    try {
      let endpoint = '/api/ai/doubt-solver';
      let bodyData: any = { question: inputQuery, trackContext: trackCode };

      if (activeTab === 'explain') {
        endpoint = '/api/ai/explain';
        bodyData = { conceptOrPaper: inputQuery };
      } else if (activeTab === 'cheatsheet') {
        endpoint = '/api/ai/cheatsheet';
        bodyData = { topic: inputQuery };
      } else if (activeTab === 'grade') {
        endpoint = '/api/ai/grade';
        bodyData = { assignmentTitle: 'Student Assignment Code', studentSubmission: inputQuery };
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData),
      });

      if (!res.ok) {
        setOutputResult('The Ghost AI server returned an error. Please try again.');
        return;
      }

      const text = await res.text();
      if (!text) {
        setOutputResult('Empty response from AI engine.');
        return;
      }

      const data = JSON.parse(text);
      if (typeof data.result === 'string') {
        setOutputResult(data.result);
      } else {
        setOutputResult(JSON.stringify(data.result || data, null, 2));
      }
    } catch (err) {
      console.error(err);
      setOutputResult('An error occurred while reaching The Ghost AI service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6 font-sans">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <Bot className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span>THE GHOST AUTONOMOUS AI ACADEMIC ASSISTANT</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">24/7 Ghost AI Workstation</h1>
          <p className="text-xs text-slate-400 mt-1">
            Powered by Google Gemini API (@google/genai) for doubt solving, paper summarization, cheat-sheets, and auto-grading.
          </p>
        </div>
      </div>

      {/* Control Modes */}
      <div className="flex gap-2 border-b border-slate-800 pb-3 font-mono text-xs">
        <button
          onClick={() => setActiveTab('doubt')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all ${
            activeTab === 'doubt'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Bot className="w-4 h-4" /> Doubt Solver Chat
        </button>
        <button
          onClick={() => setActiveTab('explain')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all ${
            activeTab === 'explain'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <BookOpen className="w-4 h-4" /> "Explain Concept" Paper Notes
        </button>
        <button
          onClick={() => setActiveTab('cheatsheet')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all ${
            activeTab === 'cheatsheet'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <FileText className="w-4 h-4" /> Cheat-Sheet & Guide Generator
        </button>
        <button
          onClick={() => setActiveTab('grade')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all ${
            activeTab === 'grade'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" /> Auto-Grader Assistant
        </button>
      </div>

      {/* Main Terminal Output & Form */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden flex flex-col min-h-[500px]">
        {/* Terminal Screen */}
        <div className="flex-1 p-6 bg-slate-950 font-mono text-xs text-slate-300 overflow-y-auto space-y-4">
          {!outputResult && !loading && (
            <div className="h-full py-20 flex flex-col items-center justify-center text-center text-slate-500 space-y-3">
              <Cpu className="w-12 h-12 text-cyan-500/40 animate-pulse" />
              <h3 className="text-sm font-bold text-slate-400">AI WORKSTATION READY</h3>
              <p className="max-w-md text-xs">
                {activeTab === 'doubt' && 'Ask any technical query regarding your computer science track.'}
                {activeTab === 'explain' && 'Paste a complex research paper abstract or technical concept.'}
                {activeTab === 'cheatsheet' && 'Enter a topic (e.g. Transformer Attention, eBPF, Kyber, Kubernetes).'}
                {activeTab === 'grade' && 'Paste student code or submission text for automated rubric evaluation.'}
              </p>
            </div>
          )}

          {loading && (
            <div className="py-20 flex items-center justify-center gap-3 text-cyan-400">
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span>CONSULTING GEMINI API MODELS...</span>
            </div>
          )}

          {outputResult && (
            <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-xl whitespace-pre-wrap leading-relaxed text-slate-200">
              {outputResult}
            </div>
          )}
        </div>

        {/* Input Control */}
        <form onSubmit={handleSubmit} className="p-4 bg-slate-950 border-t border-slate-800 flex gap-3">
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder={
              activeTab === 'doubt'
                ? 'Ask a technical question...'
                : activeTab === 'explain'
                ? 'Enter topic or paper name to simplify...'
                : activeTab === 'cheatsheet'
                ? 'Topic for cheat sheet...'
                : 'Paste student code to grade...'
            }
            className="flex-1 px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-bold text-xs font-mono rounded-xl flex items-center gap-2 transition-all disabled:opacity-50"
          >
            <Send className="w-4 h-4" /> RUN QUERY
          </button>
        </form>
      </div>
    </div>
  );
};
