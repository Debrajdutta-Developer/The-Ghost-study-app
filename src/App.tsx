import React, { useState } from 'react';
import { Student } from './types';
import { MOCK_STUDENTS, TRACK_DETAILS } from './mockData';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { LoginPage } from './pages/LoginPage';
import { DashboardLearnPage } from './pages/DashboardLearnPage';
import { StudentIdCardPage } from './pages/StudentIdCardPage';
import { PubSubWebhookPage } from './pages/PubSubWebhookPage';
import { PublicVerifyPage } from './pages/PublicVerifyPage';
import { AITutorPage } from './pages/AITutorPage';
import { FacultyDashboardPage } from './pages/FacultyDashboardPage';
import { AdminGodfatherCorePage } from './pages/AdminGodfatherCorePage';
import { AdversarialExamPage } from './pages/AdversarialExamPage';
import { SEOSearchConsolePage } from './pages/SEOSearchConsolePage';
import { AITutorModal } from './components/AITutorModal';
import { SubmissionModal } from './components/SubmissionModal';
import TimedQuizPage from '../app/dashboard/quiz/[id]/page.jsx';
import StudentProfileIdentityPage from '../app/student/profile/page.jsx';
import { ShieldAlert, AlertOctagon, Lock } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<Student | any | null>(MOCK_STUDENTS[0]);
  const [activeTab, setActiveTab] = useState('learn');
  const [isAiTutorModalOpen, setIsAiTutorModalOpen] = useState(false);
  const [submissionModalInfo, setSubmissionModalInfo] = useState<{ isOpen: boolean; title: string }>({
    isOpen: false,
    title: '',
  });

  const handleLogout = () => {
    setUser(null);
  };

  const handleLoginSuccess = (loggedUser: any) => {
    setUser(loggedUser);
    if (loggedUser.role === 'SUPER_ADMIN') {
      setActiveTab('godfather_core');
    } else if (loggedUser.role === 'FACULTY') {
      setActiveTab('faculty_portal');
    } else {
      setActiveTab('learn');
    }
  };

  if (!user) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  const activeTrackTitle = TRACK_DETAILS[user.trackCode as keyof typeof TRACK_DETAILS]?.title || user.department || 'Institutional CS Track';

  // Role-Based Route Guards (HTTP 403 Forbidden Middleware simulation)
  const renderContent = () => {
    // 403 Guard for Godfather Admin Portal
    if (activeTab === 'godfather_core' && user.role !== 'SUPER_ADMIN') {
      return (
        <div className="p-8 flex flex-col items-center justify-center min-h-[70vh] text-center space-y-4 font-mono">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
            <AlertOctagon className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-rose-400">HTTP 403 FORBIDDEN: UNAUTHORIZED TENANT ACCESS</h2>
          <p className="text-xs text-slate-400 max-w-md font-sans">
            JWT Token Validation Failed: Student and Faculty accounts are strictly isolated from Godfather Core administrative routes (<code className="text-amber-400">/admin/godfather-core</code>).
          </p>
          <button
            onClick={() => setActiveTab('learn')}
            className="px-4 py-2 bg-cyan-500 text-slate-950 font-bold text-xs rounded-xl"
          >
            RETURN TO STUDENT PORTAL (/student/dashboard)
          </button>
        </div>
      );
    }

    // 403 Guard for Faculty Portal
    if (activeTab === 'faculty_portal' && user.role === 'STUDENT') {
      return (
        <div className="p-8 flex flex-col items-center justify-center min-h-[70vh] text-center space-y-4 font-mono">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-rose-400">HTTP 403 FORBIDDEN: FACULTY BOUNDARY VIOLATION</h2>
          <p className="text-xs text-slate-400 max-w-md font-sans">
            Faculty Command Suite (<code className="text-cyan-400">/faculty/dashboard</code>) requires verified System ID & Faculty credentials.
          </p>
          <button
            onClick={() => setActiveTab('learn')}
            className="px-4 py-2 bg-cyan-500 text-slate-950 font-bold text-xs rounded-xl"
          >
            RETURN TO STUDENT PORTAL (/student/dashboard)
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case 'learn':
      case 'daily_code':
        return (
          <DashboardLearnPage
            student={user}
            onOpenSubmissionModal={(title) => setSubmissionModalInfo({ isOpen: true, title })}
          />
        );
      case 'profile':
      case 'id_card':
        return <StudentProfileIdentityPage student={user} />;
      case 'faculty_portal':
        return <FacultyDashboardPage />;
      case 'godfather_core':
        return <AdminGodfatherCorePage />;
      case 'seo_console':
        return <SEOSearchConsolePage />;
      case 'ai_tutor':
        return <AITutorPage trackCode={user.trackCode || 'AI_ML'} />;
      default:
        return (
          <DashboardLearnPage
            student={user}
            onOpenSubmissionModal={(title) => setSubmissionModalInfo({ isOpen: true, title })}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      <Navbar
        student={user}
        onLogout={handleLogout}
        onOpenAiTutor={() => setIsAiTutorModalOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} trackName={activeTrackTitle} role={user.role} />

        <main className="flex-1 overflow-y-auto bg-slate-950/60">{renderContent()}</main>
      </div>

      <AITutorModal
        isOpen={isAiTutorModalOpen}
        onClose={() => setIsAiTutorModalOpen(false)}
        trackCode={user.trackCode || 'AI_ML'}
      />

      <SubmissionModal
        isOpen={submissionModalInfo.isOpen}
        onClose={() => setSubmissionModalInfo({ isOpen: false, title: '' })}
        assignmentTitle={submissionModalInfo.title}
      />
    </div>
  );
}
