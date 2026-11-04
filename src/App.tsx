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
import { AuthenticCertificate } from './components/AuthenticCertificate';
import { AITutorModal } from './components/AITutorModal';
import { SubmissionModal } from './components/SubmissionModal';
import { GodfatherLoginPage } from './pages/GodfatherLoginPage';
import TimedQuizPage from '../app/dashboard/quiz/[id]/page.jsx';
import StudentProfileIdentityPage from '../app/student/profile/page.jsx';
import { ShieldAlert, AlertOctagon, Lock } from 'lucide-react';

function checkIsGodfatherRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const search = window.location.search.toLowerCase();
  const hash = window.location.hash.toLowerCase();

  return (
    path.includes('/godfather') ||
    path.includes('/sovereign') ||
    path.includes('/admin/godfather') ||
    search.includes('godfather') ||
    search.includes('portal=godfather') ||
    hash.includes('godfather') ||
    hash.includes('sovereign')
  );
}

function checkIsVerifyRoute(): { isVerify: boolean; certId: string } {
  if (typeof window === 'undefined') return { isVerify: false, certId: '' };
  const path = window.location.pathname.toLowerCase();
  const search = window.location.search.toLowerCase();
  const params = new URLSearchParams(window.location.search);

  const isVerify =
    params.get('verify') === 'true' ||
    params.has('certId') ||
    params.has('cert_id') ||
    search.includes('verify=true') ||
    path.startsWith('/verify') ||
    path.includes('/public/verify');

  const certId =
    params.get('certId') ||
    params.get('cert_id') ||
    params.get('id') ||
    params.get('studentId') ||
    params.get('query') ||
    (path.includes('/verify/') ? path.split('/verify/')[1] : '') ||
    '';

  return { isVerify, certId };
}

export default function App() {
  const [user, setUser] = useState<Student | any | null>(null);
  const [activeTab, setActiveTab] = useState('learn');
  const [isAiTutorModalOpen, setIsAiTutorModalOpen] = useState(false);
  const [isGodfatherRoute, setIsGodfatherRoute] = useState<boolean>(checkIsGodfatherRoute());
  const [verifyRouteInfo, setVerifyRouteInfo] = useState<{ isVerify: boolean; certId: string }>(checkIsVerifyRoute());
  const [submissionModalInfo, setSubmissionModalInfo] = useState<{ isOpen: boolean; title: string }>({
    isOpen: false,
    title: '',
  });

  React.useEffect(() => {
    const handlePopState = () => {
      setIsGodfatherRoute(checkIsGodfatherRoute());
      setVerifyRouteInfo(checkIsVerifyRoute());
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);

    // If initial route is verify route and user is logged in
    const initialVerify = checkIsVerifyRoute();
    if (initialVerify.isVerify) {
      setActiveTab('verify_public');
    }

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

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
    if (verifyRouteInfo.isVerify) {
      return (
        <PublicVerifyPage
          initialSearchQuery={verifyRouteInfo.certId}
          onBackToLogin={() => {
            if (window.history && window.history.pushState) {
              window.history.pushState({}, '', '/');
            }
            setVerifyRouteInfo({ isVerify: false, certId: '' });
          }}
        />
      );
    }
    if (isGodfatherRoute) {
      return (
        <GodfatherLoginPage
          onLoginSuccess={handleLoginSuccess}
          onNavigateToStudent={() => {
            if (window.history && window.history.pushState) {
              window.history.pushState({}, '', '/');
            }
            setIsGodfatherRoute(false);
          }}
        />
      );
    }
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
            initialTab="classroom"
            onOpenSubmissionModal={(title) => setSubmissionModalInfo({ isOpen: true, title })}
          />
        );
      case 'dpp':
        return (
          <DashboardLearnPage
            student={user}
            initialTab="dpp"
            onOpenSubmissionModal={(title) => setSubmissionModalInfo({ isOpen: true, title })}
          />
        );
      case 'notes':
        return (
          <DashboardLearnPage
            student={user}
            initialTab="notes"
            onOpenSubmissionModal={(title) => setSubmissionModalInfo({ isOpen: true, title })}
          />
        );
      case 'doubts':
        return (
          <DashboardLearnPage
            student={user}
            initialTab="doubts"
            onOpenSubmissionModal={(title) => setSubmissionModalInfo({ isOpen: true, title })}
          />
        );
      case 'aits':
        return (
          <DashboardLearnPage
            student={user}
            initialTab="aits"
            onOpenSubmissionModal={(title) => setSubmissionModalInfo({ isOpen: true, title })}
          />
        );
      case 'final_exam':
        return <AdversarialExamPage />;
      case 'certificate':
        return (
          <div className="p-4 md:p-8 space-y-6">
            <AuthenticCertificate
              student={user}
              onNavigateToVerify={(certId) => setActiveTab('verify_public')}
            />
          </div>
        );
      case 'verify_public':
        return <PublicVerifyPage onBackToLogin={() => setActiveTab('certificate')} />;
      case 'profile':
      case 'id_card':
        return <StudentProfileIdentityPage student={user} onSwitchPortal={(tab: string) => setActiveTab(tab)} />;
      case 'faculty_portal':
        return <FacultyDashboardPage user={user} initialTab="overview" />;
      case 'faculty_curriculum':
        return <FacultyDashboardPage user={user} initialTab="curriculum" />;
      case 'faculty_live_stream':
        return <FacultyDashboardPage user={user} initialTab="live_stream" />;
      case 'faculty_batch':
        return <FacultyDashboardPage user={user} initialTab="batch_students" />;
      case 'faculty_doubts':
        return <FacultyDashboardPage user={user} initialTab="doubt_desk" />;
      case 'faculty_grading':
        return <FacultyDashboardPage user={user} initialTab="assignments" />;
      case 'faculty_ai_copilot':
        return <FacultyDashboardPage user={user} initialTab="teacher_ai" />;
      case 'faculty_analytics':
        return <FacultyDashboardPage user={user} initialTab="analytics" />;
      case 'faculty_profile':
        return <FacultyDashboardPage user={user} initialTab="profile" />;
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
            initialTab="classroom"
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
