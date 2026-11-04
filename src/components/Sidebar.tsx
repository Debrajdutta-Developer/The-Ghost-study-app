import React from 'react';
import {
  LayoutDashboard,
  CreditCard,
  Bot,
  Radio,
  Award,
  Shield,
  Code,
  UserCheck,
  HelpCircle,
  ShieldAlert,
  BookOpen,
  Users,
  MessageSquare,
  FileCheck,
  Sparkles,
  BarChart2
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  trackName: string;
  role?: UserRole;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, trackName, role = 'STUDENT' }) => {
  // STUDENT VIEW MENU ITEMS (For enrolled students studying courses)
  const studentMenuItems = [
    {
      id: 'learn',
      label: 'Batch & Classroom Hub',
      icon: LayoutDashboard,
      badge: 'PW/Allen Style',
    },
    {
      id: 'dpp',
      label: 'Daily Practice Problems (DPP)',
      icon: Code,
      badge: 'Daily Streak',
    },
    {
      id: 'notes',
      label: 'Handwritten Notes & Sheets',
      icon: Award,
      badge: 'PDF / Docx',
    },
    {
      id: 'doubts',
      label: 'Saarthi AI Doubt Desk',
      icon: HelpCircle,
      badge: '24/7 Active',
    },
    {
      id: 'aits',
      label: 'All-India Test Series (AITS)',
      icon: Radio,
      badge: 'AIR Mocks',
    },
    {
      id: 'final_exam',
      label: 'The Final Exam (Last Exam)',
      icon: ShieldAlert,
      badge: 'Proctored',
    },
    {
      id: 'certificate',
      label: 'My Degree & Certificate',
      icon: Award,
      badge: 'Authentic QR',
    },
    {
      id: 'verify_public',
      label: 'Verify Certificate Registry',
      icon: Shield,
      badge: 'Public Audit',
    },
    {
      id: 'ai_tutor',
      label: 'Ghost AI 1-on-1 Mentor',
      icon: Bot,
      badge: 'Gemini 3.6',
    },
    {
      id: 'profile',
      label: 'My Profile & ID Badge',
      icon: CreditCard,
      badge: '/student/profile',
    },
  ];

  // FACULTY VIEW MENU ITEMS (For Instructors / Professors in top institutes)
  const facultyMenuItems = [
    {
      id: 'faculty_portal',
      label: 'Faculty Command Center',
      icon: LayoutDashboard,
      badge: 'Overview',
    },
    {
      id: 'faculty_curriculum',
      label: 'Course & Curriculum Builder',
      icon: BookOpen,
      badge: 'Modules & DPP',
    },
    {
      id: 'faculty_live_stream',
      label: 'Live Broadcast & In-Class Polls',
      icon: Radio,
      badge: 'Live Studio',
    },
    {
      id: 'faculty_batch',
      label: 'Enrolled Students & Batches',
      icon: Users,
      badge: 'Roster',
    },
    {
      id: 'faculty_doubts',
      label: 'Doubt Resolution Desk',
      icon: MessageSquare,
      badge: 'Student Doubts',
    },
    {
      id: 'faculty_grading',
      label: 'Evaluation & Grading Suite',
      icon: FileCheck,
      badge: 'Assignments',
    },
    {
      id: 'faculty_ai_copilot',
      label: 'Teacher AI Co-Pilot',
      icon: Sparkles,
      badge: 'Gemini 3.6',
    },
    {
      id: 'faculty_analytics',
      label: 'Batch Analytics & Ratings',
      icon: BarChart2,
      badge: '4.96 ★',
    },
    {
      id: 'faculty_profile',
      label: 'Faculty ID & Profile',
      icon: CreditCard,
      badge: 'Faculty Badge',
    },
  ];

  let menuItemsToRender = studentMenuItems;
  if (role === 'FACULTY') {
    menuItemsToRender = facultyMenuItems;
  } else if (role === 'SUPER_ADMIN') {
    menuItemsToRender = [
      {
        id: 'godfather_core',
        label: 'Admin Godfather Core',
        icon: Shield,
        badge: '/admin/godfather',
      },
      {
        id: 'faculty_portal',
        label: 'Faculty Studio Suite',
        icon: UserCheck,
        badge: 'Instructor View',
      },
      ...studentMenuItems,
    ];
  }

  return (
    <aside className="w-64 bg-slate-950/80 border-r border-slate-800 flex flex-col justify-between p-4 shrink-0 font-sans">
      <div className="space-y-6">
        <div className="p-3 bg-gradient-to-br from-cyan-950/30 to-slate-900 border border-cyan-500/20 rounded-xl">
          <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider block">
            {role === 'FACULTY' ? 'Faculty Assignment' : 'Active Track'}
          </span>
          <div className="text-xs font-semibold text-white mt-1 leading-snug truncate">{trackName}</div>
          <div className="mt-2 text-[10px] font-mono text-emerald-400 flex items-center gap-1">
            <Shield className="w-3 h-3" /> {role === 'SUPER_ADMIN' ? 'Godfather Sovereign' : role === 'FACULTY' ? 'Dean Verified Faculty' : 'Zero-Trust Enrolled'}
          </div>
        </div>

        <div className="space-y-1">
          <span className="px-3 text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-2">
            {role === 'FACULTY' ? 'Faculty Instructor Suite' : 'Institutional Portal Navigation'}
          </span>

          {menuItemsToRender.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full px-3 py-2.5 rounded-xl text-xs font-mono flex items-center justify-between transition-all group ${
                  isActive
                    ? 'bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 font-semibold shadow-lg shadow-cyan-950/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[8.5px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                      isActive ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-900 text-slate-500'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl text-[10px] font-mono text-slate-400 space-y-1">
        <div className="text-cyan-400 font-semibold flex items-center gap-1">
          <Code className="w-3.5 h-3.5" /> ZERO-REDIRECTION ENGINE
        </div>
        <p className="text-slate-500 text-[9.5px]">
          {role === 'FACULTY' ? 'Instructor course management and batch evaluation suite.' : 'Enrolled student learning and proctored test environment.'}
        </p>
      </div>
    </aside>
  );
};
