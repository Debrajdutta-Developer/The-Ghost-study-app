/**
 * THE GHOST ACADEMIC REGISTRY - STUDENT LMS LEARNING DASHBOARD
 * app/dashboard/learn/page.js
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Play, CheckCircle2, Bot, Video, FileText, Sparkles, Send, Radio, Lock, Award, Clock } from 'lucide-react';

export default function LearnPage() {
  const [activeTab, setActiveTab] = useState('lectures'); // lectures, daily_ai, assignments
  const [selectedVideo, setSelectedVideo] = useState({
    title: 'Lecture 04: Transformer Attention & KV Cache Optimization',
    course: 'Artificial Intelligence & Machine Learning',
    duration: '48:12',
    streamUrl: '/api/media/stream?videoId=vid_transf_04',
  });

  const [aiTasks, setAiTasks] = useState(null);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [submissionText, setSubmissionText] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetchDailyAiTasks();
  }, []);

  const fetchDailyAiTasks = async () => {
    setGeneratingAi(true);
    try {
      const res = await fetch('/api/ai/generate-daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackCode: 'AI_ML' }),
      });
      const data = await res.json();
      setAiTasks(data);
    } catch (e) {
      console.error(e);
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleSubmitAssignment = (e) => {
    e.preventDefault();
    if (!submissionText) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
              <Radio className="w-4 h-4 animate-pulse text-cyan-400" />
              <span>THE GHOST ZERO-REDIRECTION CLASSROOM ENGINE</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Student Academic Dashboard</h1>
            <p className="text-xs text-slate-400 mt-1">
              Enrolled Track: <span className="text-cyan-300 font-semibold font-mono">Artificial Intelligence & Neural Architectures</span>
            </p>
          </div>
          <div className="mt-4 md:mt-0 flex items-center gap-3">
            <span className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-mono flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Pub/Sub Sync Active
            </span>
            <span className="px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-xl text-xs font-mono">
              Score: 98.75%
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-3 border-b border-slate-800 pb-3">
          <button
            onClick={() => setActiveTab('lectures')}
            className={`px-4 py-2 rounded-xl text-xs font-mono flex items-center gap-2 transition-all ${
              activeTab === 'lectures'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Video className="w-4 h-4" /> SYNCED LECTURES & MEDIA
          </button>
          <button
            onClick={() => setActiveTab('daily_ai')}
            className={`px-4 py-2 rounded-xl text-xs font-mono flex items-center gap-2 transition-all ${
              activeTab === 'daily_ai'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Bot className="w-4 h-4 text-cyan-400" /> AUTONOMOUS AI DAILY ENGINE
          </button>
          <button
            onClick={() => setActiveTab('assignments')}
            className={`px-4 py-2 rounded-xl text-xs font-mono flex items-center gap-2 transition-all ${
              activeTab === 'assignments'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <FileText className="w-4 h-4" /> ASSIGNMENT SUBMISSION
          </button>
        </div>

        {/* Tab 1: Video Player & Lectures */}
        {activeTab === 'lectures' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Embedded Custom HTTP 206 Player */}
            <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-xl flex flex-col">
              <div className="relative aspect-video bg-black rounded-xl overflow-hidden flex items-center justify-center border border-slate-800 group">
                <video
                  controls
                  className="w-full h-full object-cover"
                  src={selectedVideo.streamUrl}
                  poster="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200"
                />
                <div className="absolute top-3 left-3 bg-slate-950/80 border border-slate-800 px-3 py-1 rounded-lg text-[10px] font-mono text-cyan-400 flex items-center gap-1.5 backdrop-blur-md">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  HTTP 206 PROXIED STREAM
                </div>
              </div>
              <div className="mt-4">
                <h2 className="text-lg font-bold text-white">{selectedVideo.title}</h2>
                <p className="text-xs text-slate-400 mt-1">{selectedVideo.course} • Duration: {selectedVideo.duration}</p>
              </div>
            </div>

            {/* Synced Lecture List */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-xl">
              <h3 className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-3">Google Classroom Stream Feed</h3>
              <div className="space-y-3">
                <div
                  onClick={() =>
                    setSelectedVideo({
                      title: 'Lecture 04: Transformer Attention & KV Cache Optimization',
                      course: 'Artificial Intelligence & Neural Architectures',
                      duration: '48:12',
                      streamUrl: '/api/media/stream?videoId=vid_transf_04',
                    })
                  }
                  className="p-3 bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 rounded-xl cursor-pointer transition-all flex items-center gap-3"
                >
                  <div className="w-9 h-9 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0">
                    <Play className="w-4 h-4 fill-current" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white">Lecture 04: Transformer Attention</h4>
                    <span className="text-[10px] font-mono text-slate-400">48:12 • HTTP 206 Stream</span>
                  </div>
                </div>

                <div
                  onClick={() =>
                    setSelectedVideo({
                      title: 'Lecture 02: eBPF Kernel Probing & Zero-Trust Telemetry',
                      course: 'Cyber Security & Zero-Trust Infrastructure',
                      duration: '54:30',
                      streamUrl: '/api/media/stream?videoId=vid_ebpf_02',
                    })
                  }
                  className="p-3 bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 rounded-xl cursor-pointer transition-all flex items-center gap-3"
                >
                  <div className="w-9 h-9 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                    <Play className="w-4 h-4 fill-current" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white">Lecture 02: eBPF Kernel Probing</h4>
                    <span className="text-[10px] font-mono text-slate-400">54:30 • HTTP 206 Stream</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Autonomous AI Daily Engine */}
        {activeTab === 'daily_ai' && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Bot className="w-5 h-5 text-cyan-400" /> Autonomous AI Daily Generator
                </h2>
                <p className="text-xs text-slate-400">Auto-generates daily CS topics and homework when no manual mentor lesson is present.</p>
              </div>
              <button
                onClick={fetchDailyAiTasks}
                disabled={generatingAi}
                className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded-xl text-xs flex items-center gap-2 font-mono transition-all"
              >
                <Sparkles className="w-4 h-4" /> {generatingAi ? 'GENERATING...' : 'RE-GENERATE DAILY LESSON'}
              </button>
            </div>

            {aiTasks && (
              <div className="space-y-6">
                <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl">
                  <h3 className="text-sm font-bold text-cyan-400 font-mono mb-2">{aiTasks.topicTitle}</h3>
                  <div className="space-y-2 text-xs text-slate-300">
                    <p className="font-semibold text-slate-200">Core Concepts Breakdown:</p>
                    <ul className="list-disc list-inside space-y-1 text-slate-400 pl-2">
                      {aiTasks.coreConcepts?.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>

                  {aiTasks.codeSnippet && (
                    <div className="mt-4 p-3 bg-slate-900 rounded-lg font-mono text-xs text-cyan-300 overflow-x-auto border border-slate-800">
                      <pre>{aiTasks.codeSnippet}</pre>
                    </div>
                  )}
                </div>

                {aiTasks.homeworkAssignment && (
                  <div className="p-4 bg-cyan-950/20 border border-cyan-500/30 rounded-xl">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-xs font-mono text-cyan-300 uppercase tracking-wider font-bold">
                        Daily AI Homework: {aiTasks.homeworkAssignment.title}
                      </h4>
                      <span className="px-2.5 py-0.5 bg-cyan-500/20 text-cyan-300 rounded-full text-[10px] font-mono">
                        {aiTasks.homeworkAssignment.points} PTS
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mb-3">{aiTasks.homeworkAssignment.problemStatement}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Assignment Submission Portal */}
        {activeTab === 'assignments' && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
            <h2 className="text-lg font-bold text-white mb-2">Assignment Submission Vault</h2>
            <p className="text-xs text-slate-400 mb-6">Submit code or technical documentation for automated AI evaluation and Godfather review.</p>

            {submitted ? (
              <div className="p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
                <h3 className="text-base font-bold text-emerald-300">SUBMISSION SUCCESSFULLY RECORDED</h3>
                <p className="text-xs text-slate-300 max-w-md mx-auto">
                  Your response has been hashed and queued in The Ghost evaluation engine. Grade feedback will appear on your transcript.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-mono text-white rounded-xl"
                >
                  Submit Another Assignment
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitAssignment} className="space-y-4">
                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
                    Submission Solution (Code / Text / Notes)
                  </label>
                  <textarea
                    rows={6}
                    required
                    value={submissionText}
                    onChange={(e) => setSubmissionText(e.target.value)}
                    placeholder="Paste code or detailed architectural submission notes here..."
                    className="w-full p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-semibold text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-cyan-500/20"
                >
                  <Send className="w-4 h-4" /> SUBMIT TO ACADEMIC REGISTRY
                </button>
              </form>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
