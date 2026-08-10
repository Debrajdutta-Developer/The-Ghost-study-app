import React from 'react';
import { DashboardLearnPage } from '../../../src/pages/DashboardLearnPage';

export default function StudentDashboardPage() {
  const defaultStudent = {
    id: 'a0000000-0000-0000-0000-000000000001',
    admissionId: 'GHOST-2026-8801',
    fullName: 'Operative Alex Mercer',
    department: 'Department of Neural Systems & AI',
    trackCode: 'AI_ML',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    clearanceLevel: 'LEVEL_5_GODFATHER_CLEARANCE',
    status: 'ACTIVE',
    issueDate: '2026-08-08',
    expiryDate: '2028-08-08',
    cryptographicUuid: 'e3b0c442-98fc-1c14-9afb-f4c8996fb924',
    academicScore: 98.75,
    role: 'STUDENT',
  };

  return (
    <DashboardLearnPage
      student={defaultStudent}
      onOpenSubmissionModal={(title) => console.log('Submission Modal:', title)}
    />
  );
}
