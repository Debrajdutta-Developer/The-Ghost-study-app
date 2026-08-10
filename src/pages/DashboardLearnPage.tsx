import React, { useState, useEffect } from 'react';
import { Play, CheckCircle2, Bot, Video, FileText, Sparkles, Send, Radio, Lock, Clock, Calendar, Shield, BookOpen } from 'lucide-react';
import { Student, SyncedCoursework, AIDailyTask } from '../types';
import { MOCK_COURSEWORK } from '../mockData';
import { CS_TRACKS } from '../data/tracksData';
import { VideoPlayer } from '../components/VideoPlayer';

interface DashboardLearnPageProps {
  student: Student;
  onOpenSubmissionModal: (title: string) => void;
}

export const DashboardLearnPage: React.FC<DashboardLearnPageProps> = ({
  student,
  onOpenSubmissionModal,
}) => {
  const [activeTab, setActiveTab] = useState<'lectures' | 'daily_ai' | 'assignments' | 'tracks'>('lectures');
  const [selectedVideo, setSelectedVideo] = useState<SyncedCoursework>(MOCK_COURSEWORK[0]);
  const [dailyAiTask, setDailyAiTask] = useState<AIDailyTask | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  // Live Countdown Timer State (e.g. 240 days remaining countdown)
  const [remainingDays, setRemainingDays] = useState(238);
  const [remainingHours, setRemainingHours] = useState(14);
  const [remainingMins, setRemainingMins] = useState(22);
  const [remainingSecs, setRemainingSecs] = useState(45);

  useEffect(() => {
    const timer = setInterval(() => {
      setRemainingSecs((prev) => {
        if (prev <= 0) {
          setRemainingMins((m) => (m <= 0 ? 59 : m - 1));
          return 59;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchDailyAiTask();
  }, [student.trackCode]);

  const fetchDailyAiTask = async () => {
    setLoadingAi(true);
    try {
      const res = await fetch('/api/ai/generate-daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackCode: student.trackCode, studentName: student.fullName }),
      });
      if (!res.ok) return;
      const text = await res.text();
      if (!text) return;
      const data = JSON.parse(text);
      setDailyAiTask(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAi(false);
    }
  };

  const currentTrackInfo = CS_TRACKS.find((t) => t.code === student.trackCode) || CS_TRACKS[0];

  return (
    <div className="p-6 space-y-6 font-sans text-slate-100">
      {/* Decoupled Header Banner with 24-Hour Drip Schedule & Countdown */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <Radio className="w-4 h-4 animate-pulse text-cyan-400" />
            <span>THE GHOST DECOUPLED LEARNING DASHBOARD</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">{currentTrackInfo.title}</h1>
          <p className="text-xs text-slate-400 mt-1">
            Track Code: <span className="text-cyan-300 font-bold font-mono">{currentTrackInfo.code}</span> • Duration: {currentTrackInfo.duration} ({currentTrackInfo.streamsCount} Video Streams, {currentTrackInfo.articlesCount} Articles, {currentTrackInfo.assignmentsCount} Tasks)
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto font-mono text-xs">
          {/* 24-Hour Drip Schedule Badge */}
          <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-left">
            <div className="text-[9px] text-slate-400 uppercase tracking-wider">24-Hour Drip Unlock</div>
            <div className="text-cyan-400 font-bold flex items-center gap-1.5 mt-0.5 text-[11px]">
              <Clock className="w-3.5 h-3.5 text-cyan-400" /> Unlocks Daily at 00:00 UTC
            </div>
          </div>

          {/* Duration Countdown Timer */}
          <div className="p-2.5 bg-slate-950 border border-cyan-500/30 rounded-xl text-left">
            <div className="text-[9px] text-amber-400 uppercase tracking-wider">Remaining Enrollment Time</div>
            <div className="text-amber-300 font-bold font-mono mt-0.5 text-[11px]">
              {remainingDays}d {remainingHours}h {remainingMins}m {remainingSecs}s
            </div>
          </div>
        </div>
      </div>

      {/* Sub Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3 font-mono text-xs">
        <button
          onClick={() => setActiveTab('lectures')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all ${
            activeTab === 'lectures'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-md font-bold'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Video className="w-4 h-4" /> COURSE STREAMS (HTTP 206)
        </button>

        <button
          onClick={() => setActiveTab('daily_ai')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all ${
            activeTab === 'daily_ai'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-md font-bold'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Bot className="w-4 h-4 text-cyan-400" /> DAILY MODULE & QUIZ GATE
        </button>

        <button
          onClick={() => setActiveTab('assignments')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all ${
            activeTab === 'assignments'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-md font-bold'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <FileText className="w-4 h-4" /> DAILY CODE ASSIGNMENT
        </button>

        <button
          onClick={() => setActiveTab('tracks')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all ${
            activeTab === 'tracks'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-md font-bold'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <BookOpen className="w-4 h-4 text-amber-400" /> 20 CS TRACK CATALOG
        </button>
      </div>

      {/* Tab 1: Synced Lectures & Media Player */}
      {activeTab === 'lectures' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <VideoPlayer
              title={selectedVideo.title}
              courseTitle={selectedVideo.courseTitle}
              duration={selectedVideo.videoDuration}
              streamUrl={selectedVideo.mediaStreamUrl}
              quizOverlays={selectedVideo.quizOverlays}
            />
          </div>

          {/* Video Playlist Feed */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 h-fit font-sans">
            <h3 className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-3">
              Daily Module Video Stream
            </h3>
            <div className="space-y-3">
              {MOCK_COURSEWORK.map((cw) => (
                <div
                  key={cw.id}
                  onClick={() => setSelectedVideo(cw)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center gap-3 ${
                    selectedVideo.id === cw.id
                      ? 'bg-cyan-500/10 border-cyan-500/50 text-white'
                      : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="w-9 h-9 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0">
                    <Play className="w-4 h-4 fill-current" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold">{cw.title}</h4>
                    <span className="text-[10px] font-mono text-slate-400">
                      {cw.videoDuration} • HTTP 206 Zero-Redirection Stream
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Autonomous AI Daily Module & Gate */}
      {activeTab === 'daily_ai' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Bot className="w-5 h-5 text-cyan-400" /> Daily Instructional Module & Quiz Gate
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Unlocked at 00:00 UTC daily. Complete daily 10-question quiz & code assignment to unlock next module.
              </p>
            </div>
            <button
              onClick={fetchDailyAiTask}
              disabled={loadingAi}
              className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 font-mono transition-all"
            >
              <Sparkles className="w-4 h-4" /> {loadingAi ? 'GENERATING...' : 'REFRESH DAILY LESSON'}
            </button>
          </div>

          {dailyAiTask && (
            <div className="space-y-6 font-sans">
              <div className="p-5 bg-slate-950 border border-slate-800 rounded-xl space-y-4">
                <h3 className="text-sm font-bold text-cyan-400 font-mono">{dailyAiTask.topicTitle}</h3>

                <div>
                  <h4 className="text-xs font-semibold text-slate-200 mb-2">Technical Reading Article Concepts:</h4>
                  <ul className="list-disc list-inside text-xs text-slate-300 space-y-1 pl-2">
                    {dailyAiTask.coreConcepts?.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>

                {dailyAiTask.codeSnippet && (
                  <div>
                    <h4 className="text-xs font-semibold text-slate-200 mb-2 font-mono">Daily Code Snippet Implementation:</h4>
                    <pre className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-xs text-cyan-300 font-mono overflow-x-auto">
                      <code>{dailyAiTask.codeSnippet}</code>
                    </pre>
                  </div>
                )}
              </div>

              {dailyAiTask.homeworkAssignment && (
                <div className="p-5 bg-cyan-950/20 border border-cyan-500/30 rounded-xl space-y-3">
                  <div className="flex justify-between items-start">
                    <h4 className="text-xs font-mono text-cyan-300 font-bold uppercase tracking-wider">
                      Daily Code Task: {dailyAiTask.homeworkAssignment.title}
                    </h4>
                    <span className="px-2.5 py-0.5 bg-cyan-500/20 text-cyan-300 rounded-full text-[10px] font-mono font-bold">
                      {dailyAiTask.homeworkAssignment.points} PTS
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {dailyAiTask.homeworkAssignment.problemStatement}
                  </p>

                  <button
                    onClick={() => onOpenSubmissionModal(dailyAiTask.homeworkAssignment.title)}
                    className="mt-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 text-xs font-mono font-bold rounded-xl flex items-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" /> SUBMIT DAILY CODE SOLUTION
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Assignments */}
      {activeTab === 'assignments' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Daily Assignments & Workouts</h2>
          <p className="text-xs text-slate-400">Complete assignments to meet graduation thresholds.</p>

          <div className="space-y-3 font-sans">
            {MOCK_COURSEWORK.map((cw) => (
              <div key={cw.id} className="p-4 bg-slate-950 border border-slate-800 rounded-xl flex justify-between items-center">
                <div>
                  <h3 className="text-xs font-bold text-white">{cw.title}</h3>
                  <p className="text-[11px] text-slate-400 mt-1">{cw.description}</p>
                  <span className="text-[10px] font-mono text-cyan-400 mt-2 block">
                    Due: {new Date(cw.dueDate).toLocaleDateString()} • {cw.maxPoints} Points
                  </span>
                </div>
                <button
                  onClick={() => onOpenSubmissionModal(cw.title)}
                  className="px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 rounded-xl text-xs font-mono flex items-center gap-2 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" /> Submit Code
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: 20 CS Track Catalog */}
      {activeTab === 'tracks' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 font-mono text-xs">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-400" />
              <span>Pre-Engineered 20 Computer Science Tracks</span>
            </h2>
            <p className="text-xs text-slate-400">
              Standardized timelines across 3M (Accelerated), 6M (Professional), 8M (Advanced), and 12M (Mastery).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {CS_TRACKS.map((t) => (
              <div
                key={t.code}
                className={`p-4 rounded-xl border transition-all ${
                  t.code === currentTrackInfo.code
                    ? 'bg-cyan-500/10 border-cyan-500 text-cyan-300'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex justify-between items-center font-bold">
                  <span>{t.code}</span>
                  <span className="text-[10px] text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                    {t.duration}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-white mt-1 line-clamp-1">{t.title}</h4>
                <p className="text-[10px] text-slate-400 font-sans mt-1 line-clamp-2">{t.description}</p>
                <div className="mt-3 pt-2 border-t border-slate-800/80 flex justify-between text-[9px] text-slate-400">
                  <span>{t.streamsCount} Streams</span>
                  <span>{t.assignmentsCount} Tasks</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
