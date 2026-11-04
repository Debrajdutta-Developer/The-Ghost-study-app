import React, { useState, useEffect } from 'react';
import { Radio, Clock, CheckCircle2, AlertCircle, BarChart3, Trophy, Sparkles, Send } from 'lucide-react';

interface LivePollQuizTabProps {
  courseCode?: string;
  studentId?: string;
}

export const LivePollQuizTab: React.FC<LivePollQuizTabProps> = ({
  courseCode = 'CS-01',
  studentId = 'GHOST-2026-8801',
}) => {
  const [activePoll, setActivePoll] = useState<any>(null);
  const [pollResults, setPollResults] = useState<any>(null);
  const [remainingSecs, setRemainingSecs] = useState<number>(60);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hasVoted, setHasVoted] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    fetchActivePoll();
    const interval = setInterval(fetchActivePoll, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchActivePoll = async () => {
    try {
      const res = await fetch('/api/live-poll/active');
      const data = await res.json();
      if (data.poll && data.active) {
        setActivePoll(data.poll);
        setRemainingSecs(data.remainingSeconds || 0);
        setPollResults(data.results);
      } else {
        // Fallback default sample live question if teacher hasn't launched one yet
        setActivePoll({
          id: 'poll_sample_live',
          question: 'What is the primary memory alignment benefit of KV Cache allocations in PyTorch?',
          options: [
            'Option A: Eliminates dynamic heap allocation overhead and prevents VRAM memory fragmentation',
            'Option B: Bypasses CPU cache levels to write directly to magnetic spinning disk',
            'Option C: Converts floating point math operations into integer string concatenations',
            'Option D: Automatically encrypts network packets using base64 encoding',
          ],
          durationSeconds: 60,
        });
        setPollResults(data.results || { total: 12, A: { percent: 75 }, B: { percent: 10 }, C: { percent: 8 }, D: { percent: 7 } });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleVote = async (optionKey: string) => {
    if (hasVoted) return;
    setSelectedOption(optionKey);
    setLoading(true);

    try {
      const res = await fetch('/api/live-poll/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pollId: activePoll?.id || 'poll_sample_live',
          optionKey,
          studentId,
        }),
      });
      const data = await res.json();
      setHasVoted(true);
      if (data.results) {
        setPollResults(data.results);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[750px] bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl font-sans p-6 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-950 border border-slate-800 rounded-xl p-5 gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <Radio className="w-4 h-4 animate-pulse text-rose-400" />
            <span>LIVE CLASSROOM INTERACTIVE POLL & TIMED QUIZ</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Real-Time Instructor Assessment Portal</h2>
          <p className="text-xs text-slate-400 mt-1">1-Minute Live MCQ Pop-up interface triggered during live streams</p>
        </div>

        {/* Live Timer Clock */}
        <div className="px-4 py-2 bg-slate-900 border border-amber-500/30 rounded-xl flex items-center gap-2.5 font-mono">
          <Clock className="w-4 h-4 text-amber-400 animate-spin" />
          <div>
            <div className="text-[9px] text-amber-400 uppercase">Poll Timer</div>
            <div className="text-sm font-bold text-amber-300">{remainingSecs}s Remaining</div>
          </div>
        </div>
      </div>

      {/* Main Poll Question Card */}
      {activePoll && (
        <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="px-2.5 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 rounded-md font-bold">
                QUESTION #1 • 100 POINTS
              </span>
              <span className="text-slate-400">Course Code: {courseCode}</span>
            </div>

            <h3 className="text-lg font-bold text-white leading-snug">{activePoll.question}</h3>

            {/* MCQ Options List */}
            <div className="space-y-3 pt-2">
              {['A', 'B', 'C', 'D'].map((key, idx) => {
                const optionText = activePoll.options ? activePoll.options[idx] : `Option ${key}`;
                const isSelected = selectedOption === key;
                const resultObj = pollResults ? pollResults[key] : null;
                const percent = resultObj ? resultObj.percent : 0;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleVote(key)}
                    disabled={hasVoted}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between font-sans ${
                      isSelected
                        ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-lg shadow-cyan-950'
                        : 'bg-slate-900/80 hover:bg-slate-800/80 border-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg bg-slate-950 border border-slate-700 flex items-center justify-center font-mono font-bold text-xs text-cyan-400 shrink-0">
                        {key}
                      </span>
                      <span className="text-xs font-medium">{optionText}</span>
                    </div>

                    {hasVoted && (
                      <div className="flex items-center gap-2 font-mono text-xs font-bold text-cyan-400">
                        <span>{percent}%</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submission Status & Vote Analytics */}
          {hasVoted && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2 text-emerald-300 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>ANSWER RECORDED IN CLASSROOM REGISTRY</span>
              </div>
              <span className="text-slate-400">Live Vote Analytics Updating...</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
