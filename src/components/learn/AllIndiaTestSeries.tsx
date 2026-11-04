import React, { useState } from 'react';
import {
  Trophy,
  Award,
  Radio,
  Clock,
  CheckCircle2,
  BarChart2,
  TrendingUp,
  Target,
  ArrowRight,
  Flame,
  ShieldCheck
} from 'lucide-react';

interface MockTest {
  id: string;
  title: string;
  type: 'CHAPTER_MOCK' | 'PART_TEST' | 'FULL_AITS';
  totalQuestions: number;
  durationMins: number;
  totalMarks: number;
  status: 'AVAILABLE' | 'COMPLETED' | 'UPCOMING';
  userScore?: number;
  airRank?: number;
  percentile?: number;
  date: string;
}

interface AllIndiaTestSeriesProps {
  courseTitle: string;
}

export const AllIndiaTestSeries: React.FC<AllIndiaTestSeriesProps> = ({ courseTitle }) => {
  const [activeTestType, setActiveTestType] = useState<'ALL' | 'CHAPTER_MOCK' | 'FULL_AITS'>('ALL');
  const [tests, setTests] = useState<MockTest[]>([
    {
      id: 'aits-1',
      title: 'AITS Major Test 01: Complete First-Semester Core Curriculum',
      type: 'FULL_AITS',
      totalQuestions: 50,
      durationMins: 180,
      totalMarks: 200,
      status: 'COMPLETED',
      userScore: 184,
      airRank: 14,
      percentile: 99.4,
      date: 'Completed Yesterday',
    },
    {
      id: 'aits-2',
      title: 'Chapter Test 04: Advanced Neural Memory & Transformer Attention',
      type: 'CHAPTER_MOCK',
      totalQuestions: 25,
      durationMins: 60,
      totalMarks: 100,
      status: 'COMPLETED',
      userScore: 92,
      airRank: 6,
      percentile: 99.8,
      date: '3 Days Ago',
    },
    {
      id: 'aits-3',
      title: 'AITS All-India Grand Mock Test 02 (Full Syllabus Simulation)',
      type: 'FULL_AITS',
      totalQuestions: 75,
      durationMins: 180,
      totalMarks: 300,
      status: 'AVAILABLE',
      date: 'Live Now • Ends in 48 Hours',
    },
    {
      id: 'aits-4',
      title: 'Part Test 03: Zero-Trust Network Protocols & Hardware Cryptography',
      type: 'CHAPTER_MOCK',
      totalQuestions: 30,
      durationMins: 60,
      totalMarks: 120,
      status: 'AVAILABLE',
      date: 'Live Now',
    },
  ]);

  const [simulatingTestId, setSimulatingTestId] = useState<string | null>(null);

  const handleStartTest = (testId: string) => {
    setSimulatingTestId(testId);
    setTimeout(() => {
      setTests((prev) =>
        prev.map((t) => {
          if (t.id === testId) {
            return {
              ...t,
              status: 'COMPLETED',
              userScore: Math.floor(t.totalMarks * 0.92),
              airRank: Math.floor(1 + Math.random() * 25),
              percentile: 99.2,
            };
          }
          return t;
        })
      );
      setSimulatingTestId(null);
    }, 1500);
  };

  const filteredTests = tests.filter((t) => {
    if (activeTestType === 'ALL') return true;
    return t.type === activeTestType;
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span className="font-bold uppercase tracking-wider">ALL-INDIA TEST SERIES (AITS • ALLEN & PW LEADERBOARD)</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Competitive Mock Tests & All-India Rank (AIR) Predictor
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real exam simulation CBT with percentile scoring, negative marking (-1), and nationwide rank comparison.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs">
          <button
            onClick={() => setActiveTestType('ALL')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTestType === 'ALL' ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'text-slate-400'
            }`}
          >
            All Tests
          </button>
          <button
            onClick={() => setActiveTestType('FULL_AITS')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTestType === 'FULL_AITS' ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'text-slate-400'
            }`}
          >
            Major AITS
          </button>
          <button
            onClick={() => setActiveTestType('CHAPTER_MOCK')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTestType === 'CHAPTER_MOCK' ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'text-slate-400'
            }`}
          >
            Chapter Tests
          </button>
        </div>
      </div>

      {/* National Ranking Stats Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
          <span className="text-[11px] font-mono text-slate-400 uppercase">National All-India Rank</span>
          <div className="text-2xl font-bold text-amber-400 font-mono flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" /> AIR 14
          </div>
          <p className="text-[10px] text-emerald-400 font-mono">Top 0.1% among 42,000 enrolled candidates</p>
        </div>

        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
          <span className="text-[11px] font-mono text-slate-400 uppercase">Average AITS Percentile</span>
          <div className="text-2xl font-bold text-cyan-400 font-mono flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-cyan-400" /> 99.42 %ile
          </div>
          <p className="text-[10px] text-cyan-300 font-mono">Consistency index: Exceptional (Tier 1)</p>
        </div>

        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
          <span className="text-[11px] font-mono text-slate-400 uppercase">Accuracy & Problem Velocity</span>
          <div className="text-2xl font-bold text-emerald-400 font-mono flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-400" /> 94.8%
          </div>
          <p className="text-[10px] text-slate-400 font-mono">Average time per problem: 1.4 mins</p>
        </div>
      </div>

      {/* Tests List */}
      <div className="space-y-4">
        {filteredTests.map((test) => {
          const isCompleted = test.status === 'COMPLETED';

          return (
            <div
              key={test.id}
              className={`p-5 rounded-2xl border transition-all ${
                isCompleted
                  ? 'bg-slate-950/90 border-slate-800'
                  : 'bg-slate-950 border-cyan-500/30 hover:border-cyan-400 shadow-lg'
              }`}
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      test.type === 'FULL_AITS'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    }`}>
                      {test.type === 'FULL_AITS' ? 'MAJOR FULL-LENGTH AITS' : 'CHAPTER TEST'}
                    </span>
                    <span className="text-xs font-mono text-slate-400">{test.date}</span>
                  </div>

                  <h3 className="text-sm font-bold text-white leading-snug">
                    {test.title}
                  </h3>

                  <div className="flex items-center gap-4 text-xs font-mono text-slate-400 pt-1">
                    <span>{test.totalQuestions} Questions</span>
                    <span>•</span>
                    <span>{test.durationMins} Mins</span>
                    <span>•</span>
                    <span>Max Marks: {test.totalMarks}</span>
                  </div>
                </div>

                {isCompleted ? (
                  <div className="flex items-center gap-4 bg-slate-900/90 border border-emerald-500/30 p-3 rounded-xl">
                    <div className="text-right font-mono">
                      <div className="text-xs text-slate-400">SCORE / PERCENTILE</div>
                      <div className="text-sm font-bold text-emerald-300">
                        {test.userScore}/{test.totalMarks} ({test.percentile}%ile)
                      </div>
                    </div>
                    <div className="px-3 py-1.5 bg-amber-500/20 border border-amber-500/40 rounded-lg text-amber-300 font-mono font-bold text-xs flex items-center gap-1">
                      <Trophy className="w-3.5 h-3.5" /> AIR {test.airRank}
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => handleStartTest(test.id)}
                    disabled={simulatingTestId === test.id}
                    className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs font-mono rounded-xl flex items-center gap-2 shadow-lg shadow-cyan-950 transition-all shrink-0"
                  >
                    <Radio className="w-4 h-4 text-white animate-pulse" />
                    <span>{simulatingTestId === test.id ? 'Evaluating Submission...' : 'Attempt Live Test'}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
