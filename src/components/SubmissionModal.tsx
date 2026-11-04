import React, { useState, useEffect } from 'react';
import { Send, X, CheckCircle2, FileCode, RotateCcw, Clock } from 'lucide-react';

interface SubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  assignmentTitle: string;
}

export const SubmissionModal: React.FC<SubmissionModalProps> = ({ isOpen, onClose, assignmentTitle }) => {
  const [submissionText, setSubmissionText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [hasRestoredDraft, setHasRestoredDraft] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  const storageKey = `ghost_submission_draft_${assignmentTitle ? encodeURIComponent(assignmentTitle.trim()) : 'general'}`;

  // Restore draft from localStorage when modal opens or assignment changes
  useEffect(() => {
    if (!isOpen) return;
    try {
      const cached = localStorage.getItem(storageKey);
      if (cached && cached.trim().length > 0) {
        setSubmissionText(cached);
        setHasRestoredDraft(true);
        setLastSaved('Restored from draft');
      } else {
        setSubmissionText('');
        setHasRestoredDraft(false);
        setLastSaved(null);
      }
    } catch (e) {
      console.warn('Unable to access localStorage for submission draft:', e);
    }
  }, [isOpen, storageKey]);

  // Auto-save to localStorage on text change
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setSubmissionText(newText);
    try {
      if (newText.trim().length > 0) {
        localStorage.setItem(storageKey, newText);
        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        setLastSaved(`Saved at ${timeStr}`);
      } else {
        localStorage.removeItem(storageKey);
        setLastSaved(null);
        setHasRestoredDraft(false);
      }
    } catch (e) {
      console.warn('Unable to save submission draft to localStorage:', e);
    }
  };

  const handleClearDraft = () => {
    try {
      localStorage.removeItem(storageKey);
    } catch (e) {}
    setSubmissionText('');
    setHasRestoredDraft(false);
    setLastSaved(null);
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submissionText.trim()) return;

    // Clear auto-saved draft upon successful submission
    try {
      localStorage.removeItem(storageKey);
    } catch (e) {}

    setSubmitted(true);
    setLastSaved(null);
    setHasRestoredDraft(false);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xl z-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl p-6 shadow-2xl shadow-cyan-950/50 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <FileCode className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">Submit Assignment Solution</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400">
          <p>
            Target Assignment: <span className="text-cyan-300 font-semibold">{assignmentTitle}</span>
          </p>
          {lastSaved && (
            <span className="flex items-center gap-1 font-mono text-[10px] text-emerald-400">
              <CheckCircle2 className="w-3 h-3" />
              {lastSaved}
            </span>
          )}
        </div>

        {submitted ? (
          <div className="p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <h4 className="text-sm font-bold text-emerald-300">SOLUTION STORED IN GHOST REGISTRY</h4>
            <p className="text-xs text-slate-300">
              Your submission hash has been signed and queued for auto-grading evaluation.
            </p>
            <button
              onClick={() => {
                setSubmitted(false);
                setSubmissionText('');
                onClose();
              }}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-mono text-white rounded-xl cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider">
                  Solution Code / Technical Response
                </label>
                {hasRestoredDraft && submissionText && (
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-amber-400/90 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Draft restored
                    </span>
                    <button
                      type="button"
                      onClick={handleClearDraft}
                      className="text-[10px] font-mono text-slate-400 hover:text-rose-400 flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-2.5 h-2.5" /> Discard draft
                    </button>
                  </div>
                )}
              </div>
              <textarea
                rows={6}
                required
                value={submissionText}
                onChange={handleTextChange}
                placeholder="Paste code snippet or architectural response here..."
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
              />
              <p className="mt-1 text-[10px] text-slate-500 font-mono">
                Responses are automatically saved locally as you type.
              </p>
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 font-mono shadow-lg shadow-cyan-500/20 cursor-pointer transition-all"
            >
              <Send className="w-4 h-4" /> SUBMIT TO ACADEMIC REGISTRY
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
