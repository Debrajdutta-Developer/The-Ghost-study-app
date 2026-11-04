import React, { useState } from 'react';
import { Radio, BarChart2, CheckCircle2, Sparkles, Trophy, Users, RefreshCw } from 'lucide-react';

interface PollOption {
  text: string;
  votes: number;
}

interface LiveInClassPollProps {
  topicTitle: string;
  lectureTitle: string;
}

export const LiveInClassPoll: React.FC<LiveInClassPollProps> = ({ topicTitle, lectureTitle }) => {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [pollData, setPollData] = useState<{
    question: string;
    options: PollOption[];
    correctIndex: number;
    explanation: string;
    totalParticipants: number;
  }>({
    question: `[Live In-Class Concept Check] For ${topicTitle}: What is the time complexity of generating 1 token when utilizing a pre-computed Key-Value (KV) Cache?`,
    options: [
      { text: 'O(1) attention lookup against cached token states', votes: 142 },
      { text: 'O(N) single-step query multiplication with cached keys/values', votes: 684 },
      { text: 'O(N²) full re-computation of all past sequence context', votes: 41 },
      { text: 'O(log N) binary tree search through weight matrices', votes: 19 },
    ],
    correctIndex: 1,
    explanation: 'With KV Cache, previous Key and Value projections are preserved in VRAM. Generating 1 new token only computes Q for the current token and multiplies against the cached N states, reducing per-token computation from O(N²) to O(N).',
    totalParticipants: 886,
  });

  const handleVote = (index: number) => {
    if (hasVoted) return;
    setSelectedOption(index);
    setHasVoted(true);
    setPollData((prev) => {
      const updated = [...prev.options];
      updated[index] = { ...updated[index], votes: updated[index].votes + 1 };
      return {
        ...prev,
        options: updated,
        totalParticipants: prev.totalParticipants + 1,
      };
    });
  };

  const totalVotes = pollData.options.reduce((acc, curr) => acc + curr.votes, 0);

  return (
    <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-5 shadow-2xl relative overflow-hidden font-sans">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
          </div>
          <span className="text-xs font-mono font-bold text-rose-400 tracking-wider uppercase">
            LIVE CLASSROOM INTERACTIVE POLL (PW / ALLEN STYLE)
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 bg-slate-950 px-2.5 py-1 rounded-full border border-slate-800">
          <Users className="w-3.5 h-3.5 text-cyan-400" />
          <span>{pollData.totalParticipants} Live Students Voted</span>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-white leading-relaxed">
          {pollData.question}
        </h3>

        <div className="space-y-2.5">
          {pollData.options.map((opt, idx) => {
            const pct = Math.round((opt.votes / (totalVotes || 1)) * 100);
            const isSelected = selectedOption === idx;
            const isCorrect = idx === pollData.correctIndex;

            return (
              <button
                key={idx}
                disabled={hasVoted}
                onClick={() => handleVote(idx)}
                className={`w-full text-left p-3 rounded-xl border transition-all relative overflow-hidden group ${
                  hasVoted
                    ? isCorrect
                      ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-200'
                      : isSelected
                      ? 'bg-rose-950/40 border-rose-500/60 text-rose-200'
                      : 'bg-slate-950 border-slate-800/80 text-slate-400'
                    : isSelected
                    ? 'bg-cyan-950/40 border-cyan-400 text-cyan-200'
                    : 'bg-slate-950 hover:bg-slate-800 border-slate-800 hover:border-cyan-500/40 text-slate-200'
                }`}
              >
                {/* Background vote distribution bar */}
                {hasVoted && (
                  <div
                    className={`absolute inset-y-0 left-0 transition-all duration-700 opacity-20 ${
                      isCorrect ? 'bg-emerald-500' : isSelected ? 'bg-rose-500' : 'bg-cyan-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                )}

                <div className="relative z-10 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5 pr-2">
                    <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-mono font-bold text-[11px] shrink-0 ${
                      hasVoted
                        ? isCorrect
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : isSelected
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : 'bg-slate-900 text-slate-500'
                        : 'bg-slate-900 text-slate-400 group-hover:text-cyan-300'
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="font-medium">{opt.text}</span>
                  </div>

                  {hasVoted && (
                    <div className="flex items-center gap-2 shrink-0 font-mono text-[11px] font-bold">
                      {isCorrect && <span className="text-emerald-400">✓ Correct</span>}
                      <span className="text-slate-400">{pct}% ({opt.votes})</span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {hasVoted && (
          <div className="p-3.5 bg-cyan-950/30 border border-cyan-500/30 rounded-xl space-y-1 text-xs">
            <div className="flex items-center gap-1.5 text-cyan-300 font-mono font-bold">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Teacher Explanation & Live Insight:</span>
            </div>
            <p className="text-slate-300 leading-relaxed font-sans">
              {pollData.explanation}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
