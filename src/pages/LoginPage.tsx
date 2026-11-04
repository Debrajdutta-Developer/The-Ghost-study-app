import React, { useState } from 'react';
import { Shield, Key, ArrowRight, Lock, AlertCircle, Cpu, UserCheck, GraduationCap, FileText, QrCode, Camera, UserPlus, Award } from 'lucide-react';
import { Student } from '../types';
import { GODFATHER_USER } from '../mockData';
import { FacultyApplicationPage } from './FacultyApplicationPage';
import StudentLoginPage from '../../app/student/login/page.jsx';
import StudentRegisterPage from '../../app/student/register/page.jsx';
import { PublicVerifyPage } from './PublicVerifyPage';

interface LoginPageProps {
  onLoginSuccess: (user: Student | any) => void;
  initialRole?: 'STUDENT' | 'FACULTY';
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, initialRole = 'STUDENT' }) => {
  const [role, setRole] = useState<'STUDENT' | 'FACULTY'>(initialRole);
  const [facultyId, setFacultyId] = useState('FAC-CS-101');
  const [accessToken, setAccessToken] = useState('FACULTY_TOKEN_7700');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showApplyGateway, setShowApplyGateway] = useState(false);
  const [showStudentRegister, setShowStudentRegister] = useState(false);
  const [showPublicVerify, setShowPublicVerify] = useState(false);

  const [prefilledBarcode, setPrefilledBarcode] = useState('');

  if (showApplyGateway) {
    return <FacultyApplicationPage onBackToLogin={() => setShowApplyGateway(false)} />;
  }

  if (showStudentRegister) {
    return (
      <div className="relative font-sans bg-slate-950 min-h-screen">
        <div className="fixed top-4 left-4 z-50">
          <button
            type="button"
            onClick={() => setShowStudentRegister(false)}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-mono rounded-xl shadow-xl flex items-center gap-1.5 cursor-pointer"
          >
            &larr; Back to ID Scanner Login
          </button>
        </div>
        <StudentRegisterPage
          onRegistrationComplete={() => {}}
          onProceedToLogin={(issuedAdmissionId: any) => {
            if (issuedAdmissionId) {
              setPrefilledBarcode(issuedAdmissionId);
            }
            setShowStudentRegister(false);
          }}
        />
      </div>
    );
  }

  if (showPublicVerify) {
    return (
      <div className="relative font-sans bg-slate-950 min-h-screen">
        <div className="fixed top-4 left-4 z-50">
          <button
            type="button"
            onClick={() => setShowPublicVerify(false)}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-mono rounded-xl shadow-xl flex items-center gap-1.5 cursor-pointer"
          >
            &larr; Back to Login
          </button>
        </div>
        <PublicVerifyPage onBackToLogin={() => setShowPublicVerify(false)} />
      </div>
    );
  }

  // If role is STUDENT, render dedicated scan-only StudentLoginPage with portal gateways
  if (role === 'STUDENT') {
    return (
      <div className="relative font-sans">
        {/* Top Header Verification Pill Bar */}
        <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPublicVerify(true)}
            className="px-4 py-2 bg-slate-900/90 hover:bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-mono rounded-xl shadow-xl flex items-center gap-2 transition-all cursor-pointer backdrop-blur-md"
          >
            <Award className="w-4 h-4 text-amber-400" />
            <span className="font-bold">Verify Certificate & Degree</span>
            <QrCode className="w-3.5 h-3.5 text-cyan-400" />
          </button>
        </div>

        <StudentLoginPage onLoginSuccess={onLoginSuccess} />

        {/* Portal Gateway Bar */}
        <div className="fixed bottom-3 right-3 z-50 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowStudentRegister(true)}
            className="px-3 py-1.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[10px] font-mono rounded-lg shadow-lg flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <UserPlus className="w-3 h-3" /> New Student Registration
          </button>

          <button
            type="button"
            onClick={() => setShowPublicVerify(true)}
            className="px-3 py-1.5 bg-gradient-to-r from-amber-500/20 to-amber-600/20 hover:from-amber-500/30 hover:to-amber-600/30 border border-amber-500/40 text-amber-300 text-[10px] font-mono rounded-lg shadow-lg flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Award className="w-3 h-3 text-amber-400" /> Verify Certificate
          </button>

          <button
            type="button"
            onClick={() => setRole('FACULTY')}
            className="px-3 py-1.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-cyan-400 text-[10px] font-mono rounded-lg shadow-lg flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <UserCheck className="w-3 h-3" /> Faculty Gateway
          </button>
        </div>
      </div>
    );
  }

  const handleFacultyLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/faculty/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ facultyId, accessToken }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Invalid Faculty Credentials');
      onLoginSuccess({ ...data.faculty, role: 'FACULTY' });
    } catch (err: any) {
      setError(err.message || 'Authentication Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-2xl z-10 relative">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 bg-gradient-to-tr from-cyan-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-cyan-500/20 mb-3 border border-cyan-400/30">
            <Cpu className="w-8 h-8 text-white animate-pulse" />
          </div>
          <h1 className="text-2xl font-bold tracking-wider text-white uppercase">STAFF & FACULTY PORTAL</h1>
          <p className="text-xs font-mono tracking-widest text-cyan-400 mt-1 uppercase">
            Isolated Portal Tenant Route: /faculty/secure-login
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-2.5 text-xs text-rose-300 font-mono">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleFacultyLogin} className="space-y-4 font-sans">
          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5">
              System ID (Faculty FID)
            </label>
            <input
              type="text"
              required
              value={facultyId}
              onChange={(e) => setFacultyId(e.target.value)}
              placeholder="FAC-CS-101"
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5">
              Access Key Token
            </label>
            <input
              type="password"
              required
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              placeholder="FACULTY_TOKEN_7700"
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => setShowApplyGateway(true)}
              className="text-xs font-mono text-cyan-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" /> Apply for Candidate Vetting Gateway
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-600 font-bold text-xs font-mono rounded-xl text-slate-950 shadow-lg uppercase cursor-pointer"
          >
            {loading ? 'AUTHENTICATING...' : 'AUTHENTICATE FACULTY PORTAL'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPublicVerify(true)}
            className="text-xs font-mono text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Award className="w-3.5 h-3.5" /> Public Certificate Verification Registry
          </button>

          <button
            type="button"
            onClick={() => setRole('STUDENT')}
            className="text-xs font-mono text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
          >
            &larr; Return to Student ID Card Scanner Gateway
          </button>
        </div>
      </div>
    </div>
  );
};

