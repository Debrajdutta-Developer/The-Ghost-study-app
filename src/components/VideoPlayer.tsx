import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Activity, AlertCircle, CheckCircle2, Radio, Sparkles, RefreshCw, ShieldCheck } from 'lucide-react';
import Hls from 'hls.js';
import { QuizOverlay } from '../types';

interface VideoPlayerProps {
  title: string;
  courseTitle: string;
  duration: string;
  streamUrl: string;
  quizOverlays?: QuizOverlay[];
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  title,
  courseTitle,
  duration,
  streamUrl,
  quizOverlays = [],
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(300);
  const [isMuted, setIsMuted] = useState(false);
  const [hasVideoError, setHasVideoError] = useState(false);
  const [recoveryCount, setRecoveryCount] = useState(0);
  const [activeQuiz, setActiveQuiz] = useState<QuizOverlay | null>(null);
  const [answeredQuizzes, setAnsweredQuizzes] = useState<Set<number>>(new Set());
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);

  // Live Poll State for Student Video Player
  const [activeLivePoll, setActiveLivePoll] = useState<any>(null);
  const [pollCountdown, setPollCountdown] = useState<number>(60);
  const [hasVotedPoll, setHasVotedPoll] = useState<boolean>(false);
  const [selectedPollOptionKey, setSelectedPollOptionKey] = useState<string | null>(null);
  const [pollResults, setPollResults] = useState<any>(null);

  // Telemetry stats
  const [bufferPercent, setBufferPercent] = useState(38);
  const [bitrate] = useState('8.4 Mbps (1080p60)');

  // Poll for Active Live Class Poll every 1.5 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/live-poll/active');
        const data = await res.json();
        if (data.active && data.poll) {
          setActiveLivePoll(data.poll);
          setPollCountdown(data.remainingSeconds);
          if (data.results) setPollResults(data.results);
        } else {
          setActiveLivePoll(null);
          setHasVotedPoll(false);
          setSelectedPollOptionKey(null);
        }
      } catch (err) {
        // silent
      }
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const handleVoteLivePoll = async (optionKey: string) => {
    if (!activeLivePoll) return;
    setSelectedPollOptionKey(optionKey);
    setHasVotedPoll(true);
    try {
      const res = await fetch('/api/live-poll/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pollId: activeLivePoll.id,
          optionKey,
          studentId: 'student_' + Math.floor(Math.random() * 9000 + 1000),
        }),
      });
      const data = await res.json();
      if (data.results) setPollResults(data.results);
    } catch (err) {
      console.error(err);
    }
  };

  // Configure HLS.js with automatic software fallback error handlers (hls.recoverMediaError())
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (streamUrl && (streamUrl.includes('.m3u8') || Hls.isSupported())) {
      if (Hls.isSupported()) {
        if (hlsRef.current) {
          hlsRef.current.destroy();
        }
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
          backBufferLength: 90,
        });
        hlsRef.current = hls;
        hls.loadSource(streamUrl);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          setHasVideoError(false);
        });

        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) {
            switch (data.type) {
              case Hls.ErrorTypes.NETWORK_ERROR:
                console.log('HLS Network error encountered, executing hls.startLoad().');
                hls.startLoad();
                break;
              case Hls.ErrorTypes.MEDIA_ERROR:
                console.warn('Video stream hardware decoding failed or ended, calling hls.recoverMediaError() software fallback.');
                setRecoveryCount((prev) => {
                  if (prev < 2) {
                    hls.recoverMediaError();
                  } else {
                    hls.swapAudioCodec();
                    hls.recoverMediaError();
                  }
                  return prev + 1;
                });
                break;
              default:
                console.warn('Fatal HLS error encountered, switching to HTTP 206 Partial Content Proxy.');
                hls.destroy();
                hlsRef.current = null;
                setHasVideoError(true);
                break;
            }
          }
        });

        return () => {
          if (hlsRef.current) {
            hlsRef.current.destroy();
            hlsRef.current = null;
          }
        };
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = streamUrl;
      }
    }
  }, [streamUrl]);

  const playPromiseRef = useRef<Promise<void> | null>(null);

  // Helper to safely play video and catch AbortError interruptions
  const safePlay = async (video: HTMLVideoElement) => {
    try {
      const promise = video.play();
      if (promise !== undefined) {
        playPromiseRef.current = promise;
        await promise;
        setIsPlaying(true);
      }
    } catch (err: any) {
      if (err.name === 'AbortError' || err.name === 'NotAllowedError') {
        // Interrupted by new load or pause, safely ignore
        return;
      }
      console.warn('Playback error caught:', err);
    } finally {
      playPromiseRef.current = null;
    }
  };

  // Helper to safely pause video after pending play resolves
  const safePause = async (video: HTMLVideoElement) => {
    if (playPromiseRef.current) {
      try {
        await playPromiseRef.current;
      } catch {
        // ignore
      }
    }
    video.pause();
    setIsPlaying(false);
  };

  // Helper to safely change src/load after pending play resolves
  const safeLoad = async (video: HTMLVideoElement, newSrc?: string) => {
    if (playPromiseRef.current) {
      try {
        await playPromiseRef.current;
      } catch {
        // ignore
      }
    }
    if (newSrc) {
      video.src = newSrc;
    }
    video.load();
  };

  // Handle video element error or hardware decoding issue
  const handleVideoError = async () => {
    console.warn('Video stream hardware decoding failed or ended, switching to interactive proxy mode.');
    if (hlsRef.current) {
      try {
        console.log('Calling hls.recoverMediaError() software fallback...');
        hlsRef.current.recoverMediaError();
        return;
      } catch (err) {
        console.error('HLS recovery attempt failed:', err);
      }
    }
    // Auto-fallback to HTTP 206 streaming proxy
    if (videoRef.current && !videoRef.current.src.includes('/api/media/stream')) {
      const video = videoRef.current;
      await safeLoad(video, '/api/media/stream');
      await safePlay(video);
      setHasVideoError(false);
    } else {
      setHasVideoError(true);
    }
  };

  const handleManualRecoverStream = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setHasVideoError(false);
    setRecoveryCount(0);
    if (hlsRef.current) {
      try {
        hlsRef.current.recoverMediaError();
      } catch (err) {
        // silent
      }
    }
    if (videoRef.current) {
      const video = videoRef.current;
      await safeLoad(video, '/api/media/stream?ts=' + Date.now());
      await safePlay(video);
    }
  };

  // Simulation timer if video has playback error or falls back
  useEffect(() => {
    let interval: any;
    if (isPlaying && hasVideoError) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          const next = prev + 1;
          for (const quiz of quizOverlays) {
            if (
              Math.floor(next) === quiz.timestamp &&
              !answeredQuizzes.has(quiz.timestamp) &&
              !activeQuiz
            ) {
              setIsPlaying(false);
              setActiveQuiz(quiz);
              setSelectedOption(null);
              setQuizFeedback(null);
              break;
            }
          }
          return next > videoDuration ? 0 : next;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, hasVideoError, quizOverlays, answeredQuizzes, activeQuiz, videoDuration]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      const time = video.currentTime;
      setCurrentTime(time);

      // Check if current time triggers a quiz overlay
      for (const quiz of quizOverlays) {
        if (
          Math.floor(time) === quiz.timestamp &&
          !answeredQuizzes.has(quiz.timestamp) &&
          !activeQuiz
        ) {
          video.pause();
          setIsPlaying(false);
          setActiveQuiz(quiz);
          setSelectedOption(null);
          setQuizFeedback(null);
          break;
        }
      }
    };

    const handleLoadedMetadata = () => {
      if (video.duration && !isNaN(video.duration)) {
        setVideoDuration(video.duration);
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
    };
  }, [quizOverlays, answeredQuizzes, activeQuiz]);

  const togglePlay = () => {
    if (activeQuiz) return;
    if (videoRef.current) {
      if (isPlaying) {
        safePause(videoRef.current);
      } else {
        safePlay(videoRef.current);
      }
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleQuizSubmit = (optionIndex: number) => {
    if (!activeQuiz) return;
    setSelectedOption(optionIndex);

    if (optionIndex === activeQuiz.correctIndex) {
      setQuizFeedback('CORRECT ANSWER! +25 Academic Points awarded.');
      setAnsweredQuizzes(new Set(answeredQuizzes).add(activeQuiz.timestamp));

      setTimeout(() => {
        setActiveQuiz(null);
        if (videoRef.current) {
          safePlay(videoRef.current);
        }
      }, 1500);
    } else {
      setQuizFeedback('Incorrect option. Please review the lecture materials and try again.');
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 backdrop-blur-xl flex flex-col space-y-4">
      {/* Video Container */}
      <div className="relative aspect-video bg-black rounded-xl overflow-hidden border border-slate-800 group shadow-2xl shadow-cyan-950/30">
        <video
          ref={videoRef}
          src={streamUrl}
          className={`w-full h-full object-cover ${hasVideoError ? 'hidden' : 'block'}`}
          poster="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200"
          onClick={togglePlay}
          onError={handleVideoError}
        />

        {hasVideoError && (
          <div
            onClick={togglePlay}
            className="w-full h-full relative cursor-pointer bg-slate-950 flex flex-col items-center justify-center p-6 text-center group"
          >
            <img
              src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200"
              alt="Lecture Stream Poster"
              className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-40 transition-opacity"
            />
            <div className="relative z-10 space-y-3">
              <div className="w-14 h-14 rounded-full bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center mx-auto text-cyan-300 shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 fill-current ml-0.5" />}
              </div>
              <div className="text-sm font-bold text-white font-mono">{title}</div>
              <div className="text-xs text-cyan-400 font-mono flex items-center justify-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>INTERACTIVE LECTURE STREAM • {duration}</span>
              </div>

              <button
                type="button"
                onClick={handleManualRecoverStream}
                className="mt-2 px-3.5 py-1.5 bg-cyan-500/20 border border-cyan-400/50 hover:bg-cyan-500/40 text-cyan-300 text-[11px] font-mono font-bold rounded-lg transition-all flex items-center gap-1.5 mx-auto"
              >
                <RefreshCw className="w-3.5 h-3.5" /> RECONNECT HARDWARE DECODER / HTTP 206 RECOVER
              </button>
            </div>
          </div>
        )}

        {/* HTTP 206 Proxy Badge */}
        <div className="absolute top-3 left-3 bg-slate-950/80 border border-slate-800 px-3 py-1 rounded-lg text-[10px] font-mono text-cyan-400 flex items-center gap-1.5 backdrop-blur-md z-10">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          HTTP 206 PARTIAL CONTENT PROXY
        </div>

        {/* Google Meet Style Live Class Interactive Poll Overlay */}
        {activeLivePoll && (
          <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-40 p-6 flex flex-col justify-center items-center text-center space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-2 px-3.5 py-1 bg-amber-500/20 border border-amber-500/50 text-amber-300 rounded-full text-xs font-mono font-bold animate-pulse">
              <Radio className="w-3.5 h-3.5 text-amber-400" /> GOOGLE MEET LIVE POLL ({pollCountdown}s Countdown)
            </div>

            <h3 className="text-sm md:text-base font-bold text-white max-w-lg leading-snug font-sans">
              {activeLivePoll.question}
            </h3>

            {!hasVotedPoll ? (
              <div className="w-full max-w-md space-y-2 text-left">
                {activeLivePoll.options?.map((opt: string, idx: number) => {
                  const key = String.fromCharCode(65 + idx);
                  return (
                    <button
                      key={key}
                      onClick={() => handleVoteLivePoll(key)}
                      className="w-full p-3 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 hover:border-amber-500/50 text-slate-200 text-xs font-mono transition-all text-left flex items-start gap-2.5 shadow-lg group"
                    >
                      <span className="font-bold text-amber-400 group-hover:text-amber-300 shrink-0">{key}.</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="w-full max-w-md space-y-3 p-4 bg-slate-900 border border-slate-800 rounded-2xl text-left font-mono">
                <div className="text-xs text-emerald-400 font-bold flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> VOTE RECORDED!</span>
                  <span className="text-[10px] text-slate-400">Your Choice: {selectedPollOptionKey}</span>
                </div>

                {/* Real-time Percentage Bar Results */}
                <div className="space-y-2">
                  {['A', 'B', 'C', 'D'].map((key, i) => {
                    const optText = activeLivePoll.options?.[i] || `Option ${key}`;
                    const resData = pollResults?.[key];
                    const percent = resData?.percent || 0;
                    return (
                      <div key={key} className="space-y-1">
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="text-slate-300 font-bold">{key}. {optText}</span>
                          <span className="text-cyan-400 font-bold">{percent}%</span>
                        </div>
                        <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                          <div
                            className="bg-gradient-to-r from-amber-500 to-cyan-500 h-full transition-all duration-500 rounded-full"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* In-Video Interactive Quiz Overlay Modal */}
        {activeQuiz && (
          <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-30 p-6 flex flex-col justify-center items-center text-center space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-full text-xs font-mono">
              <Sparkles className="w-3.5 h-3.5" /> IN-VIDEO KNOWLEDGE OVERLAY CHECK
            </div>

            <h3 className="text-sm md:text-base font-bold text-white max-w-lg leading-snug">
              {activeQuiz.question}
            </h3>

            <div className="w-full max-w-md space-y-2 text-left">
              {activeQuiz.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleQuizSubmit(idx)}
                  className={`w-full p-3 rounded-xl border text-xs font-mono transition-all text-left flex items-start gap-2.5 ${
                    selectedOption === idx
                      ? idx === activeQuiz.correctIndex
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                        : 'bg-rose-500/20 border-rose-500 text-rose-300'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-cyan-500/50 hover:bg-slate-800'
                  }`}
                >
                  <span className="font-bold text-cyan-400 shrink-0">{String.fromCharCode(65 + idx)}.</span>
                  <span>{opt}</span>
                </button>
              ))}
            </div>

            {quizFeedback && (
              <div
                className={`text-xs font-mono px-3 py-1.5 rounded-lg border ${
                  quizFeedback.includes('CORRECT')
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                }`}
              >
                {quizFeedback}
              </div>
            )}
          </div>
        )}

        {/* Video Control Bar */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent p-4 flex flex-col space-y-2 opacity-90 group-hover:opacity-100 transition-opacity">
          {/* Progress Bar */}
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden cursor-pointer relative">
            <div
              className="bg-cyan-500 h-full rounded-full transition-all"
              style={{ width: `${videoDuration ? (currentTime / videoDuration) * 100 : 0}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs font-mono text-slate-300">
            <div className="flex items-center gap-3">
              <button onClick={togglePlay} className="p-1 hover:text-cyan-400 transition-colors">
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
              </button>
              <button onClick={toggleMute} className="p-1 hover:text-cyan-400 transition-colors">
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <span>
                {formatTime(currentTime)} / {duration}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[10px] text-cyan-400">{bitrate}</span>
              <button
                onClick={() => videoRef.current?.requestFullscreen()}
                className="p-1 hover:text-cyan-400 transition-colors"
              >
                <Maximize className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Title & Telemetry Specs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-base font-bold text-white">{title}</h2>
          <p className="text-xs text-slate-400 mt-0.5">{courseTitle}</p>
        </div>

        {/* In-video Telemetry Widget */}
        <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl flex items-center gap-4 text-[11px] font-mono text-slate-400">
          <div className="flex items-center gap-1.5 text-cyan-400">
            <Activity className="w-3.5 h-3.5" />
            <span>Telemetry:</span>
          </div>
          <div>Buffer: <span className="text-emerald-400">{bufferPercent}%</span></div>
          <div>Range: <span className="text-slate-200">bytes 0-1048576</span></div>
          <div>Latency: <span className="text-cyan-300">14ms</span></div>
        </div>
      </div>
    </div>
  );
};
