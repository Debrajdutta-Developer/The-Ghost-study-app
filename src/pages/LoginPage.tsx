import React, { useState } from 'react';
import { Shield, Key, ArrowRight, Lock, AlertCircle, Cpu, UserCheck, GraduationCap, FileText, QrCode, Camera } from 'lucide-react';
import { Student } from '../types';
import { FacultyApplicationPage } from './FacultyApplicationPage';
import StudentLoginPage from '../../app/student/login/page.jsx';

interface LoginPageProps {
  onLoginSuccess: (user: Student | any) => void;
  initialRole?: 'STUDENT' | 'FACULTY' | 'SUPER_ADMIN';
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, initialRole = 'STUDENT' }) => {
  const [role, setRole] = useState<'STUDENT' | 'FACULTY' | 'SUPER_ADMIN'>(initialRole);
  const [facultyId, setFacultyId] = useState('FAC-CS-101');
  const [accessToken, setAccessToken] = useState('FACULTY_TOKEN_7700');
  const [godfatherCode, setGodfatherCode] = useState('GODFATHER_OMNI_SECRET');
  const [twoFactorCode, setTwoFactorCode] = useState('889900');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showApplyGateway, setShowApplyGateway] = useState(false);

  if (showApplyGateway) {
    return <FacultyApplicationPage onBackToLogin={() => setShowApplyGateway(false)} />;
  }

  // If role is STUDENT, render the dedicated scan-only StudentLoginPage (no role tabs, no email/password)
  if (role === 'STUDENT') {
    return (
      <div className="relative font-sans">
        <StudentLoginPage onLoginSuccess={onLoginSuccess} />
        {/* Subtle isolated portal switch for administrative staff only */}
        <div className="fixed bottom-3 right-3 z-50">
          <button
            type="button"
            onClick={() => setRole('FACULTY')}
            className="px-3 py-1.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-cyan-400 text-[10px] font-mono rounded-lg shadow-lg flex items-center gap-1.5 transition-all"
          >
            <UserCheck className="w-3 h-3" /> Faculty Gateway
          </button>
        </div>
      </div>
    );
  }

  const handleFacultyOrAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (role === 'FACULTY') {
        const res = await fetch('/api/faculty/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ facultyId, accessToken }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Invalid Faculty Credentials');
        onLoginSuccess({ ...data.faculty, role: 'FACULTY' });
      } else {
        // Super Admin (Godfather Core)
        onLoginSuccess({
          id: 'super-admin-godfather',
          admissionId: 'GODFATHER-ADMIN-001',
          fullName: 'The Godfather (Super Admin)',
          department: 'Academic Governance Council',
          trackCode: 'AI_ML',
          avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
          clearanceLevel: 'LEVEL_10_SUPER_ADMIN',
          status: 'ACTIVE',
          issueDate: '2026-08-08',
          expiryDate: '2030-08-08',
          cryptographicUuid: 'godfather-admin-uuid',
          academicScore: 100,
          role: 'SUPER_ADMIN',
        });
      }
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
            Isolated Portal Tenant Route: {role === 'FACULTY' ? '/faculty/secure-login' : '/admin/godfather-core'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-2.5 text-xs text-rose-300 font-mono">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleFacultyOrAdminLogin} className="space-y-4 font-sans">
          {role === 'FACULTY' && (
            <>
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
                  className="text-xs font-mono text-cyan-400 hover:underline inline-flex items-center gap-1"
                >
                  <FileText className="w-3.5 h-3.5" /> Apply for Candidate Vetting Gateway
                </button>
              </div>
            </>
          )}

          {role === 'SUPER_ADMIN' && (
            <>
              <div>
                <label className="block text-xs font-mono text-amber-400 uppercase tracking-wider mb-1.5">
                  Godfather Master Admin Token
                </label>
                <input
                  type="password"
                  required
                  value={godfatherCode}
                  onChange={(e) => setGodfatherCode(e.target.value)}
                  className="w-full p-3 bg-slate-950 border border-amber-500/30 rounded-xl text-xs text-amber-300 font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-amber-400 uppercase tracking-wider mb-1.5">
                  2FA Verification Code
                </label>
                <input
                  type="text"
                  required
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  className="w-full p-3 bg-slate-950 border border-amber-500/30 rounded-xl text-xs text-amber-300 font-mono focus:outline-none focus:border-amber-500"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-600 font-bold text-xs font-mono rounded-xl text-slate-950 shadow-lg uppercase"
          >
            {loading ? 'AUTHENTICATING...' : `AUTHENTICATE ${role} PORTAL`}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-800 text-center">
          <button
            type="button"
            onClick={() => setRole('STUDENT')}
            className="text-xs font-mono text-slate-400 hover:text-cyan-400 transition-colors"
          >
            &larr; Return to Student ID Card Scanner Gateway
          </button>
        </div>
      </div>
    </div>
  );
};

