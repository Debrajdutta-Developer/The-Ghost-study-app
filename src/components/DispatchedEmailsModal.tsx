import React, { useState, useEffect } from 'react';
import { Mail, RefreshCw, Send, CheckCircle2, Shield, Settings, Key, X, Eye } from 'lucide-react';

interface DispatchedEmailsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DispatchedEmailsModal({ isOpen, onClose }: DispatchedEmailsModalProps) {
  const [emails, setEmails] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState<any | null>(null);

  const [showSmtpConfig, setShowSmtpConfig] = useState(false);
  const [smtpForm, setSmtpForm] = useState({
    user: 'sunilsoren@gmail.com',
    pass: '',
    host: 'smtp.gmail.com',
    port: '465',
  });
  const [smtpStatus, setSmtpStatus] = useState('');

  const fetchEmails = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/dispatched-emails');
      const data = await res.json();
      if (data.success && Array.isArray(data.emails)) {
        setEmails(data.emails);
        if (data.emails.length > 0 && !selectedEmail) {
          setSelectedEmail(data.emails[0]);
        }
      }
    } catch (err) {
      console.error('Failed to fetch dispatched emails', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchEmails();
    }
  }, [isOpen]);

  const handleSaveSmtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSmtpStatus('Configuring Gmail SMTP...');
    try {
      const res = await fetch('/api/admin/configure-smtp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(smtpForm),
      });
      const data = await res.json();
      if (res.ok) {
        setSmtpStatus('✅ Gmail SMTP Active! Future ID Cards will send directly to inbox via Gmail.');
        setTimeout(() => setShowSmtpConfig(false), 2000);
      } else {
        setSmtpStatus(`❌ Error: ${data.message}`);
      }
    } catch (err: any) {
      setSmtpStatus(`❌ Connection error: ${err.message}`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 font-sans">
      <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between font-mono">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-cyan-500/20 text-cyan-400 rounded-lg border border-cyan-500/40">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">INSTITUTIONAL EMAIL DISPATCH LOG & INBOX</h2>
              <p className="text-[10px] text-slate-400">Target: sunilsoren@gmail.com & Student Email</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSmtpConfig(!showSmtpConfig)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 rounded-lg text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" /> {showSmtpConfig ? 'Hide SMTP Settings' : 'Configure Direct Gmail SMTP'}
            </button>

            <button
              type="button"
              onClick={fetchEmails}
              disabled={loading}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 rounded-lg border border-slate-700 transition-all cursor-pointer"
              title="Refresh Email Feed"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg border border-slate-700 transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Gmail SMTP Configuration Drawer */}
        {showSmtpConfig && (
          <div className="p-4 bg-gradient-to-r from-amber-950/40 via-slate-950 to-slate-900 border-b border-amber-500/30 font-mono text-xs space-y-3">
            <div className="flex items-center gap-2 text-amber-300 font-bold">
              <Key className="w-4 h-4 text-amber-400" />
              <span>DIRECT GMAIL SMTP CONFIGURATION (FOR 100% LIVE INBOX DELIVERY)</span>
            </div>
            <p className="text-slate-400 text-[11px] font-sans">
              To send real emails straight to your Gmail Inbox (<span className="text-cyan-300">sunilsoren@gmail.com</span>), enter a Google App Password (generated in Google Account &gt; Security &gt; 2-Step Verification &gt; App Passwords).
            </p>
            <form onSubmit={handleSaveSmtp} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] text-slate-400 uppercase mb-1">Sender Gmail</label>
                <input
                  type="email"
                  required
                  value={smtpForm.user}
                  onChange={(e) => setSmtpForm({ ...smtpForm, user: e.target.value })}
                  className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono text-xs focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 uppercase mb-1">Google App Password (16 chars)</label>
                <input
                  type="password"
                  required
                  placeholder="xxxx xxxx xxxx xxxx"
                  value={smtpForm.pass}
                  onChange={(e) => setSmtpForm({ ...smtpForm, pass: e.target.value })}
                  className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-amber-300 font-mono text-xs focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs uppercase flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" /> Save Gmail Credentials
                </button>
              </div>
            </form>
            {smtpStatus && <div className="text-[11px] text-amber-300 font-mono mt-1">{smtpStatus}</div>}
          </div>
        )}

        {/* Email Inbox Content Area */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 overflow-hidden">
          {/* Email List Sidebar */}
          <div className="border-r border-slate-800 bg-slate-950/60 overflow-y-auto p-2 space-y-2">
            <div className="text-[10px] font-mono text-slate-500 uppercase px-2 py-1 flex items-center justify-between">
              <span>DISPATCHED FEED ({emails.length})</span>
              <span className="text-emerald-400">LIVE FEED</span>
            </div>

            {emails.length === 0 ? (
              <div className="p-6 text-center text-xs font-mono text-slate-500 space-y-2">
                <Mail className="w-8 h-8 text-slate-700 mx-auto" />
                <p>No email dispatches recorded yet.</p>
                <p className="text-[10px] text-slate-600">Register a student to trigger instant ID Card dispatch.</p>
              </div>
            ) : (
              emails.map((em) => (
                <div
                  key={em.id}
                  onClick={() => setSelectedEmail(em)}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                    selectedEmail?.id === em.id
                      ? 'bg-cyan-950/40 border-cyan-500/50 shadow-md'
                      : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                    <span className="text-cyan-400 font-bold truncate max-w-[150px]">
                      {em.recipients?.[0] || 'sunilsoren@gmail.com'}
                    </span>
                    <span className="text-slate-500 text-[9px]">{new Date(em.dispatchedAt).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-xs font-bold text-white truncate">{em.subject}</p>
                  <div className="mt-1 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> {em.status || 'DELIVERED'}
                    </span>
                    <span className="text-slate-500 uppercase text-[9px]">{em.transportUsed || 'GMAIL'}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Selected Email Reader View */}
          <div className="md:col-span-2 bg-slate-900 p-4 overflow-y-auto font-sans space-y-4">
            {selectedEmail ? (
              <div className="space-y-4">
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2 font-mono text-xs">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <div>
                      <span className="text-slate-500">SUBJECT:</span>
                      <div className="text-white font-bold text-sm font-sans">{selectedEmail.subject}</div>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded text-[10px] font-bold">
                      OFFICIAL DISPATCH
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                    <div>
                      <span className="text-slate-500">RECIPIENTS:</span>
                      <div className="text-cyan-300 font-bold truncate">
                        {Array.isArray(selectedEmail.recipients) ? selectedEmail.recipients.join(', ') : selectedEmail.recipients}
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-500">DISPATCH TIMESTAMP:</span>
                      <div className="text-slate-300">{new Date(selectedEmail.dispatchedAt).toLocaleString()}</div>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-2 border-t border-slate-800">
                    <a
                      href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                        Array.isArray(selectedEmail.recipients) ? selectedEmail.recipients.join(',') : selectedEmail.recipients
                      )}&su=${encodeURIComponent(selectedEmail.subject)}&body=${encodeURIComponent(
                        `Official CR80 Student ID Card Issued:\nName: ${selectedEmail.studentData?.fullName || 'Student'}\nAdmission ID: ${
                          selectedEmail.studentData?.admissionId || 'CR80-GHOST'
                        }\nAccess PIN: 7700\nPersonal Phone: ${selectedEmail.studentData?.personalPhone || 'N/A'}\nGuardian Phone: ${
                          selectedEmail.studentData?.guardianPhone || 'N/A'
                        }\nClearance: LEVEL_3_OPERATIVE`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-red-600/90 hover:bg-red-500 text-white font-bold rounded-lg text-[11px] flex items-center gap-1.5 transition-all"
                    >
                      <Mail className="w-3.5 h-3.5" /> 1-Click Open & Send in Gmail Web
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        const emailText = `To: ${selectedEmail.recipients}\nSubject: ${selectedEmail.subject}\n\nStudent: ${selectedEmail.studentData?.fullName}\nAdmission ID: ${selectedEmail.studentData?.admissionId}\nPIN: 7700\nTrack: ${selectedEmail.studentData?.trackCode}\nPhone: ${selectedEmail.studentData?.personalPhone}\nGuardian: ${selectedEmail.studentData?.guardianPhone}`;
                        navigator.clipboard.writeText(emailText);
                        alert('Copied ID Card dispatch details to clipboard!');
                      }}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-lg text-[11px] flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      Copy Dispatch Text
                    </button>
                  </div>
                </div>

                {/* Rendered HTML Email Content */}
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto">
                  <div className="text-[10px] font-mono text-slate-500 mb-2 uppercase flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-cyan-400" /> HTML EMAIL PREVIEW BODY
                  </div>
                  <div
                    className="prose prose-invert max-w-none text-slate-200 text-xs"
                    dangerouslySetInnerHTML={{ __html: selectedEmail.html }}
                  />
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-8 text-slate-500 font-mono text-xs text-center space-y-2">
                <Shield className="w-10 h-10 text-slate-700" />
                <p>Select an email from the left sidebar to view full HTML delivery details.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
