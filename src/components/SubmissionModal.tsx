import React, { useState } from 'react';
import { Send, X, CheckCircle2, FileCode } from 'lucide-react';

interface SubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  assignmentTitle: string;
}

export const SubmissionModal: React.FC<SubmissionModalProps> = ({ isOpen, onClose, assignmentTitle }) => {
  const [submissionText, setSubmissionText] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submissionText.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xl z-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl p-6 shadow-2xl shadow-cyan-950/50 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <FileCode className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">Submit Assignment Solution</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-400">
          Target Assignment: <span className="text-cyan-300 font-semibold">{assignmentTitle}</span>
        </p>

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
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-mono text-white rounded-xl"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
                Solution Code / Technical Response
              </label>
              <textarea
                rows={6}
                required
                value={submissionText}
                onChange={(e) => setSubmissionText(e.target.value)}
                placeholder="Paste code snippet or architectural response here..."
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 font-mono shadow-lg shadow-cyan-500/20"
            >
              <Send className="w-4 h-4" /> SUBMIT TO ACADEMIC REGISTRY
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
