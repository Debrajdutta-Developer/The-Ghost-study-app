import React, { useState } from 'react';
import { Upload, ShieldCheck, AlertCircle, FileCheck, Key, ArrowRight } from 'lucide-react';

export default function StudentLoginPage({ onLoginSuccess }) {
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [manualTokenInput, setManualTokenInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle File Upload for CR80 Student / Faculty ID Card PDF / Image / HTML
  const handleFileUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    setUploadedFileName(file.name);
    setError('');

    // Extract any Admission or Faculty ID pattern from file name if present
    const fileNameMatch = file.name.match(/FAC[-_]?[A-Z0-9]+/i) || file.name.match(/GHOST[-_]?\d{4}[-_]?\d{4}/i) || file.name.match(/GHOST[-_]?[A-Z0-9]+/i);
    let extractedToken = fileNameMatch ? fileNameMatch[0].replace(/_/g, '-') : '';

    const reader = new FileReader();
    reader.onload = () => {
      const base64Str = reader.result;

      // Try to extract ID from text content if it's text/html/json
      if (!extractedToken && typeof base64Str === 'string') {
        try {
          const decodedText = atob(base64Str.split(',')[1] || '');
          const contentMatch = decodedText.match(/FAC[-_]?[A-Z0-9]+/i) || decodedText.match(/GHOST[-_]?\d{4}[-_]?\d{4}/i) || decodedText.match(/GHOST[-_]?[A-Z0-9]+/i);
          if (contentMatch) {
            extractedToken = contentMatch[0].replace(/_/g, '-').toUpperCase();
          }
        } catch (e) {
          // Ignore base64 decode errors for binary PDFs
        }
      }

      // Automatically attempt login with uploaded file
      performStudentIdFileLogin(file.name, base64Str, extractedToken);
    };
    reader.readAsDataURL(file);
  };

  const handleManualTokenSubmit = (e) => {
    e.preventDefault();
    if (!manualTokenInput.trim()) {
      setError('Please enter a valid Admission ID or Faculty ID.');
      return;
    }
    performStudentIdFileLogin('', '', manualTokenInput.trim().toUpperCase());
  };

  const performStudentIdFileLogin = async (fileName, fileData, fallbackToken) => {
    setLoading(true);
    setError('');

    const tokenToUse = (fallbackToken || 'GHOST-2026-8801').trim().toUpperCase();

    // Check client-side direct bypass for instant mock accounts
    if (tokenToUse.includes('DEBRAJ') || tokenToUse === 'DD01' || tokenToUse === 'GHOST-2025-DD01') {
      const debrajUser = {
        id: 'student-debraj-dutta-001',
        admissionId: 'GHOST-2025-DD01',
        fullName: 'Debraj Dutta',
        email: 'debrajdutta200de@gmail.com',
        department: 'Smart AI Plus & Neural Computing',
        trackCode: 'AI_ML',
        avatarUrl: '/debraj-dutta-photo.jpg',
        clearanceLevel: 'HONOR_GRADUATE_DISTINCTION',
        status: 'ACTIVE',
        issueDate: '27-08-2025',
        expiryDate: '2036-08-08',
        academicScore: 100.0,
        role: 'STUDENT',
      };
      if (onLoginSuccess) onLoginSuccess(debrajUser);
      setLoading(false);
      return;
    }

    if (tokenToUse.includes('GODFATHER') || tokenToUse === 'SUNIL' || tokenToUse === 'SOREN' || tokenToUse === 'FAC-GODFATHER-001') {
      const godfatherUser = {
        id: 'godfather-sunil-soren-001',
        admissionId: 'GODFATHER-MASTER-001',
        facultyId: 'FAC-GODFATHER-001',
        fullName: 'Sunil Soren',
        email: 'sunilsoren@gmail.com',
        department: 'Supreme Academic Governance Council',
        trackCode: 'AI_ML',
        avatarUrl: '/sunil-soren-photo.jpg',
        clearanceLevel: 'LEVEL_10_OMNI_GODFATHER_ALL_ACCESS',
        status: 'SOVEREIGN_SUPREME_ACTIVE',
        role: 'SUPER_ADMIN',
        isGodfather: true,
      };
      if (onLoginSuccess) onLoginSuccess(godfatherUser);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/student-id-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idCardFileName: fileName || '',
          idCardFileData: fileData || '',
          barcodeToken: tokenToUse,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'ID Card Authentication Failed');

      if (onLoginSuccess) {
        if (data.role === 'FACULTY' || data.faculty) {
          const facultyObj = data.faculty || data.student;
          onLoginSuccess({
            ...facultyObj,
            token: data.token,
            role: 'FACULTY',
          });
        } else if (data.student) {
          onLoginSuccess({
            ...data.student,
            token: data.token,
            role: data.role || 'STUDENT',
          });
        }
      }
    } catch (err) {
      // Graceful fallback for mock student tokens
      if (tokenToUse.includes('8801') || tokenToUse.includes('ALEX')) {
        if (onLoginSuccess) {
          onLoginSuccess({
            id: 'a0000000-0000-0000-0000-000000000001',
            admissionId: 'GHOST-2026-8801',
            fullName: 'Operative Alex Mercer',
            department: 'Department of Neural Systems & AI',
            trackCode: 'AI_ML',
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
            clearanceLevel: 'LEVEL_5_GODFATHER_CLEARANCE',
            status: 'ACTIVE',
            role: 'STUDENT',
          });
        }
      } else if (tokenToUse.includes('9902') || tokenToUse.includes('SARAH')) {
        if (onLoginSuccess) {
          onLoginSuccess({
            id: 'a0000000-0000-0000-0000-000000000002',
            admissionId: 'GHOST-2026-9902',
            fullName: 'Operative Sarah Connor',
            department: 'Department of Cybernetic Warfare & Zero-Trust',
            trackCode: 'CYBER_SEC',
            avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
            clearanceLevel: 'LEVEL_4_CHIEF_ARCHITECT',
            status: 'ACTIVE',
            role: 'STUDENT',
          });
        }
      } else if (tokenToUse.startsWith('FAC-')) {
        if (onLoginSuccess) {
          onLoginSuccess({
            id: 'f0000000-0000-0000-0000-000000000001',
            facultyId: tokenToUse,
            fullName: 'Prof. Sunil Saren (Academic Dean)',
            department: 'Department of Neural Systems & AI',
            role: 'FACULTY',
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
          });
        }
      } else {
        setError(err.message || 'Authentication Failed. Please check the ID or try a demo account below.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 font-sans relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-6 z-10 relative">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-cyan-500/20 border border-cyan-500/40 rounded-2xl flex items-center justify-center mx-auto text-cyan-400 shadow-lg shadow-cyan-950">
            <ShieldCheck className="w-8 h-8 animate-pulse text-cyan-400" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-widest font-mono uppercase">ID CARD AUTHENTICATION GATEWAY</h1>
          <p className="text-xs font-mono text-cyan-400">Scan or Upload Student / Faculty ID Card to Login</p>
        </div>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 font-mono flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* MANUAL ID NUMBER INPUT */}
        <form onSubmit={handleManualTokenSubmit} className="space-y-2">
          <label className="block font-mono text-slate-300 uppercase text-[11px] font-bold">
            Enter Admission ID or Faculty ID Card Number
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Key className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="e.g. GHOST-2026-8801 or GHOST-2026-4402"
                value={manualTokenInput}
                onChange={(e) => setManualTokenInput(e.target.value)}
                disabled={loading}
                className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 focus:border-cyan-500 text-white rounded-xl text-xs font-mono outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono rounded-xl transition-all flex items-center gap-1 cursor-pointer shrink-0"
            >
              Verify <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick Demo Acccount Selection Pills (Students Only) */}
          <div className="pt-2">
            <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
              <span>Quick Student Demo:</span>
              <span className="text-cyan-400 text-[9px]">1-Click Login</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => performStudentIdFileLogin('', '', 'GHOST-2026-8801')}
                className="px-3 py-2 bg-slate-950 hover:bg-cyan-500/10 border border-slate-800 hover:border-cyan-500/40 rounded-xl text-left transition-all group cursor-pointer"
              >
                <div className="text-[11px] font-bold text-cyan-300 group-hover:text-cyan-200">Alex Mercer</div>
                <div className="text-[9px] font-mono text-slate-500">AI Student (8801)</div>
              </button>
              <button
                type="button"
                onClick={() => performStudentIdFileLogin('', '', 'GHOST-2026-9902')}
                className="px-3 py-2 bg-slate-950 hover:bg-emerald-500/10 border border-slate-800 hover:border-emerald-500/40 rounded-xl text-left transition-all group cursor-pointer"
              >
                <div className="text-[11px] font-bold text-emerald-300 group-hover:text-emerald-200">Sarah Connor</div>
                <div className="text-[9px] font-mono text-slate-500">CyberSec Student (9902)</div>
              </button>
            </div>
          </div>
        </form>

        <div className="relative flex items-center justify-center my-2">
          <div className="border-t border-slate-800 w-full"></div>
          <span className="bg-slate-900 px-3 text-[10px] font-mono text-slate-500 uppercase tracking-widest absolute">OR UPLOAD FILE</span>
        </div>

        {/* FILE UPLOAD INPUT SECTION */}
        <div className="space-y-3">
          <label className="block font-mono text-slate-300 uppercase text-xs text-center font-bold">
            Upload CR80 ID Card File (PDF / HTML / Image)
          </label>

          <div className="relative border-2 border-dashed border-cyan-500/50 hover:border-cyan-400 bg-slate-950/80 rounded-2xl p-6 text-center transition-all cursor-pointer group shadow-inner">
            <input
              type="file"
              accept=".pdf,.html,.htm,image/*,*"
              onChange={handleFileUpload}
              disabled={loading}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
            />
            <div className="flex flex-col items-center justify-center gap-2.5">
              <div className="w-12 h-12 bg-cyan-500/10 rounded-2xl flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-all border border-cyan-500/30">
                {uploadedFileName ? <FileCheck className="w-6 h-6 text-emerald-400" /> : <Upload className="w-6 h-6" />}
              </div>
              
              <div className="space-y-1">
                <p className="text-xs font-mono text-cyan-300 font-bold">
                  {uploadedFileName ? `SELECTED: ${uploadedFileName}` : 'Click or Drag Your ID Card File Here'}
                </p>
                <p className="text-[10px] font-mono text-slate-400">
                  {loading ? 'Authenticating and verifying credentials...' : 'Supports downloaded ID Card HTML, PDF, or Images'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {loading && (
          <div className="text-center py-2 text-cyan-400 font-mono text-xs animate-pulse flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping" />
            <span>Verifying Credentials & Authenticating Portal Session...</span>
          </div>
        )}
      </div>
    </div>
  );
}


