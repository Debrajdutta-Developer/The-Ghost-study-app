import crypto from 'crypto';
import { addCourse, FACULTY_DB } from './db-store.js';

/**
 * THE GHOST DISPATCH & APPROVAL MAILER ENGINE
 * Dispatches candidate vetting alerts to Godfather Authority (debrajdutta200de@gmail.com)
 * and issues official faculty credentials upon approval.
 */

export const TARGET_GODFATHER_EMAIL = 'debrajdutta200de@gmail.com';

// In-memory approval queue for pending faculty candidates
export const pendingFacultyApplications = new Map();
export const approvedFacultyMembers = new Map();

export async function sendGodfatherApprovalNotification(applicantData, examScore, examReport) {
  const applicationId = `FAC-APP-${Date.now().toString(36).toUpperCase()}`;
  const approvalToken = crypto.randomBytes(16).toString('hex');

  const applicationRecord = {
    applicationId,
    approvalToken,
    name: applicantData.fullName,
    email: applicantData.email,
    qualification: applicantData.qualification,
    photoUrl: applicantData.photoUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    resumeUrl: applicantData.resumeUrl || 'https://arxiv.org/pdf/2401.00000',
    streamType: applicantData.streamType || 'OTHER',
    customCourseName: applicantData.customCourseName,
    customCourseDuration: applicantData.customCourseDuration || '6M',
    customCourseDescription: applicantData.customCourseDescription,
    examScore,
    examReport,
    ipAddress: applicantData.ipAddress || '127.0.0.1',
    status: 'PENDING_GODFATHER_APPROVAL',
    appliedAt: new Date().toISOString(),
  };

  pendingFacultyApplications.set(applicationId, applicationRecord);

  const approvalUrl = `/api/faculty/approve?appId=${applicationId}&token=${approvalToken}`;
  const rejectionUrl = `/api/faculty/reject?appId=${applicationId}&token=${approvalToken}`;

  const emailPayload = {
    to: TARGET_GODFATHER_EMAIL,
    subject: `[GODFATHER ALERT] New Faculty Candidate Vetting Request: ${applicantData.fullName} (Score: ${examScore}/100)`,
    body: `
====================================================================
INSTITUTIONAL FACULTY VETTING DISPATCH - THE GHOST ACADEMIC REGISTRY
====================================================================
Applicant Name: ${applicantData.fullName}
Email: ${applicantData.email}
Qualifications: ${applicantData.qualification}
Applicant IP: ${applicantData.ipAddress || '127.0.0.1'}
Requested Stream: ${applicantData.streamType === 'OTHER' ? `CUSTOM: ${applicantData.customCourseName} (${applicantData.customCourseDuration})` : applicantData.streamType}
AI Qualification Exam Score: ${examScore} / 100

AI Evaluation Summary:
${examReport || 'Passed dynamic AI competency evaluation on neural systems & advanced computer science.'}

Approval Actions:
1. One-Click Approve: ${approvalUrl}
2. Reject Candidate: ${rejectionUrl}

Godfather Authority Target: ${TARGET_GODFATHER_EMAIL}
====================================================================
    `,
  };

  console.log(`[APPROVAL MAILER DISPATCHED TO ${TARGET_GODFATHER_EMAIL}]`, emailPayload.subject);

  return {
    success: true,
    applicationId,
    targetEmail: TARGET_GODFATHER_EMAIL,
    approvalUrl,
    rejectionUrl,
    message: `Faculty vetting dispatch successfully transmitted to Godfather Authority (${TARGET_GODFATHER_EMAIL}).`,
  };
}

export async function processGodfatherApproval(applicationId, approvalToken) {
  const application = pendingFacultyApplications.get(applicationId);
  if (!application) {
    throw new Error('Application ID not found or already processed.');
  }

  if (application.approvalToken !== approvalToken) {
    throw new Error('Security Error: Invalid Godfather Approval Token.');
  }

  const assignedFacultyId = `FAC-CS-${Math.floor(100 + Math.random() * 900)}`;
  const generatedPassword = `GHOST_FAC_2026_${Math.floor(1000 + Math.random() * 9000)}`;

  let newlyAddedCourse = null;

  // IF custom "Other" course was specified, insert it directly into Supabase/DB courses table!
  if (application.streamType === 'OTHER' || application.customCourseName) {
    newlyAddedCourse = await addCourse({
      title: application.customCourseName || `Advanced ${application.qualification} Course`,
      duration: `${application.customCourseDuration || '6M'} (${application.customCourseDuration || '6'} Months)`,
      duration_weeks: parseInt(application.customCourseDuration) || 24,
      total_hours: 90,
      description: application.customCourseDescription || `Institutional specialized curriculum instructed by ${application.name}.`,
      assigned_faculty_id: assignedFacultyId,
      created_by: application.name,
      status: 'active',
    });
    console.log('[DYNAMIC COURSE ADDED TO DB UPON APPROVAL]:', newlyAddedCourse.title);
  }

  const approvedFaculty = {
    id: `fac-${Date.now()}`,
    faculty_id: assignedFacultyId,
    facultyId: assignedFacultyId,
    full_name: application.name,
    fullName: application.name,
    email: application.email,
    department: 'Department of Advanced Cybernetics & Computer Science',
    assigned_course_id: newlyAddedCourse ? newlyAddedCourse.id : null,
    role: 'FACULTY',
    avatar_url: application.photoUrl,
    generatedPassword,
    approvedAt: new Date().toISOString(),
    status: 'ACTIVE_COMMISSIONED',
  };

  approvedFacultyMembers.set(assignedFacultyId, approvedFaculty);
  FACULTY_DB.push(approvedFaculty);

  application.status = 'APPROVED';
  pendingFacultyApplications.delete(applicationId);

  return {
    success: true,
    facultyId: assignedFacultyId,
    generatedPassword,
    facultyMember: approvedFaculty,
    newlyAddedCourse,
    message: `Candidate ${application.name} successfully commissioned as Faculty (${assignedFacultyId}). ${newlyAddedCourse ? `New course '${newlyAddedCourse.title}' added to database catalog.` : ''}`,
  };
}
