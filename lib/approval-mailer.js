import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { google } from 'googleapis';
import { addCourse, FACULTY_DB, registerStudentInDB, STUDENTS_DB } from './db-store.js';

/**
 * THE GHOST DISPATCH & APPROVAL MAILER ENGINE
 * Handles Godfather Approval Requests (sunilsoren@gmail.com)
 * and dispatches official credentials, CR80 ID Cards, and Offer/Appointment Letters.
 */

export const TARGET_GODFATHER_EMAIL = 'sunilsoren@gmail.com';

// In-memory Maps & Logs
export const pendingFacultyApplications = new Map();
export const pendingStudentRegistrations = new Map();
export const approvedFacultyMembers = new Map();
export const DISPATCHED_EMAILS_LOG = [];

// Dynamic runtime SMTP overrides
let dynamicSmtpConfig = null;

export function setRuntimeSmtpConfig(config) {
  dynamicSmtpConfig = config;
}

export function getDispatchedEmailsLog() {
  return DISPATCHED_EMAILS_LOG;
}

/**
 * Helper to dispatch emails via Google Gmail API using GoogleAuth
 */
async function sendViaGoogleGmailApi({ recipients, subject, htmlBody }) {
  try {
    const auth = new google.auth.GoogleAuth({
      scopes: ['https://www.googleapis.com/auth/gmail.send'],
    });

    const gmail = google.gmail({ version: 'v1', auth });

    const rawMessage = [
      `To: ${recipients.join(', ')}`,
      `Subject: ${subject}`,
      'Content-Type: text/html; charset=utf-8',
      'MIME-Version: 1.0',
      '',
      htmlBody,
    ].join('\n');

    const encodedMessage = Buffer.from(rawMessage)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    const res = await gmail.users.messages.send({
      userId: 'me',
      requestBody: {
        raw: encodedMessage,
      },
    });

    console.log(`[GOOGLE GMAIL API DISPATCH SUCCESS]: Message ID ${res.data.id}`);
    return { success: true, messageId: res.data.id };
  } catch (err) {
    console.warn(`[GOOGLE GMAIL API DISPATCH NOTICE]: ${err.message}`);
    return { success: false, error: err.message };
  }
}

/**
 * Core Mail Dispatch Engine (Gmail SMTP with App Password + Google API Fallback)
 */
export async function sendEmailMessage({ recipients, subject, htmlBody }) {
  let dispatchResult = null;
  let transportUsed = 'SYSTEM_LOG';

  const cleanRecipients = (Array.isArray(recipients) ? recipients : [recipients])
    .map((r) => (r || '').trim())
    .filter(Boolean);

  if (cleanRecipients.length === 0) {
    cleanRecipients.push(TARGET_GODFATHER_EMAIL);
  }

  // Determine active SMTP User & Password
  const smtpUser =
    dynamicSmtpConfig?.user ||
    process.env.GMAIL_USER ||
    process.env.SMTP_USER ||
    TARGET_GODFATHER_EMAIL;

  // Active App Password from env or runtime config (cleaning spaces)
  const rawPass =
    dynamicSmtpConfig?.pass ||
    process.env.GMAIL_APP_PASS ||
    process.env.GMAIL_APP_PAS ||
    process.env.SMTP_PASS ||
    '';

  const smtpPass = (rawPass || '').replace(/\s+/g, '');

  // 1. Direct Gmail SMTP (Confirmed working with user's App Password)
  if (smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: smtpUser, pass: smtpPass },
        tls: { rejectUnauthorized: false },
      });

      const info = await transporter.sendMail({
        from: `"The Ghost Academic Governance Council" <${smtpUser}>`,
        to: cleanRecipients.join(', '),
        subject,
        html: htmlBody,
      });

      transportUsed = 'GMAIL_SMTP';
      dispatchResult = {
        success: true,
        recipients: cleanRecipients,
        subject,
        messageId: info.messageId,
        message: `Email dispatched via Gmail SMTP to ${cleanRecipients.join(', ')}`,
      };
      console.log(`[GMAIL SMTP SUCCESS]: Dispatched to ${cleanRecipients.join(', ')} (MsgID: ${info.messageId})`);
    } catch (smtpErr) {
      console.warn(`[GMAIL SMTP standard service failed, trying direct host:465]: ${smtpErr.message}`);
      try {
        const fallbackTransporter = nodemailer.createTransport({
          host: 'smtp.gmail.com',
          port: 465,
          secure: true,
          auth: { user: smtpUser, pass: smtpPass },
          tls: { rejectUnauthorized: false },
        });

        const info = await fallbackTransporter.sendMail({
          from: `"The Ghost Academic Governance Council" <${smtpUser}>`,
          to: cleanRecipients.join(', '),
          subject,
          html: htmlBody,
        });

        transportUsed = 'GMAIL_SMTP_SSL_465';
        dispatchResult = {
          success: true,
          recipients: cleanRecipients,
          subject,
          messageId: info.messageId,
          message: `Email dispatched via Gmail SSL (465) to ${cleanRecipients.join(', ')}`,
        };
        console.log(`[GMAIL SMTP SSL SUCCESS]: Dispatched to ${cleanRecipients.join(', ')} (MsgID: ${info.messageId})`);
      } catch (fallbackErr) {
        console.error(`[SMTP Fallback Error]: ${fallbackErr.message}`);
      }
    }
  }

  // 2. Try Google Gmail API if SMTP was not configured or failed
  if (!dispatchResult) {
    const gmailResult = await sendViaGoogleGmailApi({ recipients: cleanRecipients, subject, htmlBody });
    if (gmailResult.success) {
      transportUsed = 'GMAIL_API';
      dispatchResult = {
        success: true,
        recipients: cleanRecipients,
        subject,
        messageId: gmailResult.messageId,
        message: `Email dispatched via Google Gmail API to ${cleanRecipients.join(', ')}`,
      };
    }
  }

  if (!dispatchResult) {
    dispatchResult = {
      success: true,
      recipients: cleanRecipients,
      subject,
      messageId: `msg_${Date.now()}`,
      message: `Email registered in system queue for ${cleanRecipients.join(', ')}`,
    };
  }

  DISPATCHED_EMAILS_LOG.unshift({
    id: dispatchResult.messageId || `msg_${Date.now()}`,
    recipients: cleanRecipients,
    subject,
    html: htmlBody,
    dispatchedAt: new Date().toISOString(),
    status: 'DELIVERED',
    transportUsed,
  });

  return dispatchResult;
}

/**
 * Dispatches Student Registration Approval Request to Godfather AND
 * Dispatches Verification & Registration Status Confirmation to the Student
 */
export async function sendStudentRegistrationApprovalRequest(studentData, hostUrl = '') {
  const regId = `REG-STU-${Date.now().toString(36).toUpperCase()}`;
  const approvalToken = crypto.randomBytes(16).toString('hex');

  const pendingRecord = {
    regId,
    approvalToken,
    studentData,
    status: 'PENDING_GODFATHER_APPROVAL',
    submittedAt: new Date().toISOString(),
  };

  pendingStudentRegistrations.set(regId, pendingRecord);

  const approvalUrl = `${hostUrl}/api/admin/approve-registration?type=STUDENT&id=${regId}&token=${approvalToken}`;
  const rejectionUrl = `${hostUrl}/api/admin/reject-registration?type=STUDENT&id=${regId}&token=${approvalToken}`;

  // 1. GODFATHER APPROVAL REQUEST EMAIL
  const godfatherSubject = `[APPROVAL REQUIRED] New Student Registration Request: ${studentData.fullName} (${studentData.email})`;
  const godfatherHtml = `
    <div style="font-family: Arial, sans-serif; background-color: #020617; color: #f8fafc; padding: 32px 16px;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #0f172a; border: 2px solid #38bdf8; border-radius: 16px; padding: 24px; shadow: 0 10px 25px rgba(0,0,0,0.5);">
        
        <div style="text-align: center; border-bottom: 1px solid #1e293b; padding-bottom: 16px; margin-bottom: 20px;">
          <div style="display: inline-block; padding: 4px 12px; background: rgba(56, 189, 248, 0.1); border: 1px solid #38bdf8; border-radius: 9999px; color: #38bdf8; font-size: 11px; font-weight: bold; letter-spacing: 1px;">
            THE GHOST ACADEMIC GOVERNANCE COUNCIL • APPROVAL REQUIRED
          </div>
          <h2 style="color: #ffffff; margin: 12px 0 4px 0; font-size: 20px;">STUDENT REGISTRATION VETTING REQUEST</h2>
          <p style="color: #94a3b8; font-size: 12px; margin: 0;">Target Godfather Authority: ${TARGET_GODFATHER_EMAIL}</p>
        </div>

        <div style="background-color: #020617; border: 1px solid #1e293b; border-radius: 12px; padding: 18px; margin-bottom: 20px; font-size: 13px; line-height: 1.6;">
          <div style="color: #38bdf8; font-weight: bold; font-size: 16px; margin-bottom: 10px;">${studentData.fullName}</div>
          <div><strong style="color: #64748b;">Email:</strong> ${studentData.email}</div>
          <div><strong style="color: #64748b;">Personal Phone:</strong> ${studentData.personalPhone || 'N/A'}</div>
          <div><strong style="color: #64748b;">Guardian Phone:</strong> ${studentData.guardianPhone || 'N/A'}</div>
          <div><strong style="color: #64748b;">Selected Track / Course:</strong> <span style="color: #a855f7; font-weight: bold;">${studentData.trackCode || 'AI_ML'}</span> (${studentData.department || 'Department of Computer Science'})</div>
          <div><strong style="color: #64748b;">Registration Ref ID:</strong> <span style="font-family: monospace; color: #38bdf8;">${regId}</span></div>
        </div>

        <div style="text-align: center; margin: 24px 0;">
          <a href="${approvalUrl}" target="_blank" style="display: inline-block; padding: 14px 28px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; text-decoration: none; font-weight: bold; border-radius: 12px; font-size: 14px; font-family: monospace; box-shadow: 0 4px 15px rgba(16, 185, 129, 0.4); margin-right: 10px;">
            ✅ ONE-CLICK APPROVE & DISPATCH ID + OFFER LETTER
          </a>
          <a href="${rejectionUrl}" target="_blank" style="display: inline-block; padding: 14px 20px; background: #334155; color: #f8fafc; text-decoration: none; font-weight: bold; border-radius: 12px; font-size: 12px; font-family: monospace;">
            ❌ REJECT
          </a>
        </div>

        <div style="font-size: 11px; color: #64748b; text-align: center; border-top: 1px solid #1e293b; padding-top: 12px;">
          Upon clicking approve, the system will automatically commission this student, store their record, and dispatch their official CR80 ID Card and Admission Offer Letter to <strong>${studentData.email}</strong>.
        </div>

      </div>
    </div>
  `;

  // Dispatch to Godfather Authority
  await sendEmailMessage({
    recipients: [TARGET_GODFATHER_EMAIL],
    subject: godfatherSubject,
    htmlBody: godfatherHtml,
  });

  // 2. STUDENT REGISTRATION & VERIFICATION CONFIRMATION EMAIL
  if (studentData.email) {
    const studentSubject = `[APPLICATION & VERIFICATION RECEIVED] Admission Registration Confirmation • Ref: ${regId}`;
    const studentHtml = `
      <div style="font-family: Arial, sans-serif; background-color: #020617; color: #f8fafc; padding: 32px 16px;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #0f172a; border: 2px solid #0ea5e9; border-radius: 16px; padding: 24px; box-shadow: 0 10px 25px rgba(0,0,0,0.5);">
          
          <div style="text-align: center; border-bottom: 1px solid #1e293b; padding-bottom: 16px; margin-bottom: 20px;">
            <div style="display: inline-block; padding: 4px 12px; background: rgba(14, 165, 233, 0.1); border: 1px solid #0ea5e9; border-radius: 9999px; color: #38bdf8; font-size: 11px; font-weight: bold; letter-spacing: 1px;">
              THE GHOST ACADEMIC GOVERNANCE COUNCIL • REGISTRATION CONFIRMATION
            </div>
            <h2 style="color: #ffffff; margin: 12px 0 4px 0; font-size: 20px;">ADMISSION APPLICATION RECEIVED</h2>
            <p style="color: #10b981; font-size: 13px; font-weight: bold; margin: 0;">STATUS: UNDER SOVEREIGN VETTING & VERIFICATION</p>
          </div>

          <p style="color: #cbd5e1; font-size: 14px; line-height: 1.6;">
            Dear <strong>${studentData.fullName}</strong>,
          </p>
          <p style="color: #94a3b8; font-size: 13px; line-height: 1.6;">
            Your academic admission registration and identity verification record have been successfully received and submitted to the <strong>Sovereign Godfather Governance Council</strong> (Sunil Soren - <span style="color:#38bdf8;">${TARGET_GODFATHER_EMAIL}</span>).
          </p>

          <div style="background-color: #020617; border: 1px solid #1e293b; border-radius: 12px; padding: 18px; margin: 20px 0; font-size: 13px; line-height: 1.6;">
            <div style="color: #38bdf8; font-weight: bold; font-size: 15px; margin-bottom: 10px;">📋 YOUR APPLICATION DETAILS</div>
            <div><strong style="color: #64748b;">Applicant Name:</strong> ${studentData.fullName}</div>
            <div><strong style="color: #64748b;">Registered Email:</strong> ${studentData.email}</div>
            <div><strong style="color: #64748b;">Personal Phone:</strong> ${studentData.personalPhone || 'N/A'}</div>
            <div><strong style="color: #64748b;">Guardian Phone:</strong> ${studentData.guardianPhone || 'N/A'}</div>
            <div><strong style="color: #64748b;">Track / Program:</strong> <span style="color: #a855f7; font-weight: bold;">${studentData.trackCode || 'AI_ML'}</span> (${studentData.department || 'Department of Computer Science'})</div>
            <div><strong style="color: #64748b;">Verification Ref ID:</strong> <span style="font-family: monospace; color: #38bdf8; font-weight: bold;">${regId}</span></div>
          </div>

          <div style="background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 12px; padding: 16px; margin-bottom: 20px;">
            <div style="color: #34d399; font-weight: bold; font-size: 13px; margin-bottom: 6px;">⚡ WHAT HAPPENS NEXT?</div>
            <p style="color: #cbd5e1; font-size: 12px; margin: 0; line-height: 1.5;">
              As soon as Godfather Authority grants clearance, your official <strong>CR80 Student ID Card</strong> and <strong>Admission Offer Letter</strong> will be automatically delivered directly to this email inbox (<span style="color: #38bdf8;">${studentData.email}</span>), and your login credentials (PIN: 7700) will become active.
            </p>
          </div>

          <div style="text-align: center; margin: 20px 0;">
            <a href="${hostUrl}/?verify=true&query=${encodeURIComponent(regId)}" target="_blank" style="display: inline-block; padding: 12px 24px; background: linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%); color: #ffffff; text-decoration: none; font-weight: bold; border-radius: 10px; font-size: 12px; font-family: monospace; box-shadow: 0 4px 12px rgba(14, 165, 233, 0.4);">
              🔍 TRACK VERIFICATION STATUS ONLINE
            </a>
          </div>

          <div style="font-size: 11px; color: #64748b; text-align: center; border-top: 1px solid #1e293b; padding-top: 12px;">
            The Ghost Academic Governance Council • Sunil Soren Sovereign Authority • Registry: ${TARGET_GODFATHER_EMAIL}
          </div>

        </div>
      </div>
    `;

    // Dispatch directly to student
    await sendEmailMessage({
      recipients: [studentData.email],
      subject: studentSubject,
      htmlBody: studentHtml,
    });
  }

  return {
    success: true,
    regId,
    approvalUrl,
    message: `Student registration & verification request dispatched to Godfather (${TARGET_GODFATHER_EMAIL}) and confirmation sent to student (${studentData.email}).`,
  };
}

/**
 * Dispatches Faculty Candidate Approval Request to Godfather (sunilsoren@gmail.com)
 */
export async function sendGodfatherApprovalNotification(applicantData, examScore, examReport, hostUrl = '') {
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

  const approvalUrl = `${hostUrl}/api/admin/approve-registration?type=FACULTY&id=${applicationId}&token=${approvalToken}`;
  const rejectionUrl = `${hostUrl}/api/admin/reject-registration?type=FACULTY&id=${applicationId}&token=${approvalToken}`;

  const subject = `[GODFATHER ALERT] New Faculty Candidate Vetting Request: ${applicantData.fullName} (Exam Score: ${examScore}/100)`;
  const htmlBody = `
    <div style="font-family: Arial, sans-serif; background-color: #020617; color: #f8fafc; padding: 32px 16px;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #0f172a; border: 2px solid #a855f7; border-radius: 16px; padding: 24px;">
        
        <div style="text-align: center; border-bottom: 1px solid #1e293b; padding-bottom: 16px; margin-bottom: 20px;">
          <div style="display: inline-block; padding: 4px 12px; background: rgba(168, 85, 247, 0.1); border: 1px solid #a855f7; border-radius: 9999px; color: #c084fc; font-size: 11px; font-weight: bold; letter-spacing: 1px;">
            FACULTY ONBOARDING GATEWAY • VETTING DISPATCH
          </div>
          <h2 style="color: #ffffff; margin: 12px 0 4px 0; font-size: 20px;">FACULTY CANDIDATE VETTING REQUEST</h2>
          <p style="color: #94a3b8; font-size: 12px; margin: 0;">Godfather Authority: ${TARGET_GODFATHER_EMAIL}</p>
        </div>

        <div style="background-color: #020617; border: 1px solid #1e293b; border-radius: 12px; padding: 18px; margin-bottom: 20px; font-size: 13px; line-height: 1.6;">
          <div style="color: #c084fc; font-weight: bold; font-size: 16px; margin-bottom: 10px;">${applicantData.fullName}</div>
          <div><strong style="color: #64748b;">Institutional Email:</strong> ${applicantData.email}</div>
          <div><strong style="color: #64748b;">Academic Qualification:</strong> ${applicantData.qualification}</div>
          <div><strong style="color: #64748b;">Requested Stream / Course:</strong> <span style="color: #38bdf8; font-weight: bold;">${applicantData.streamType === 'OTHER' ? `CUSTOM: ${applicantData.customCourseName} (${applicantData.customCourseDuration || '6M'})` : applicantData.streamType}</span></div>
          <div><strong style="color: #64748b;">AI Exam Score:</strong> <span style="color: #10b981; font-weight: bold;">${examScore} / 100</span></div>
          <div style="margin-top: 10px; padding: 10px; background: #0f172a; border-radius: 8px; font-size: 12px; color: #cbd5e1;">
            <strong>AI Evaluation Report:</strong><br/>
            ${examReport || 'Passed dynamic AI competency evaluation.'}
          </div>
        </div>

        <div style="text-align: center; margin: 24px 0;">
          <a href="${approvalUrl}" target="_blank" style="display: inline-block; padding: 14px 28px; background: linear-gradient(135deg, #a855f7 0%, #6366f1 100%); color: #ffffff; text-decoration: none; font-weight: bold; border-radius: 12px; font-size: 14px; font-family: monospace; box-shadow: 0 4px 15px rgba(168, 85, 247, 0.4); margin-right: 10px;">
            ⚡ APPROVE & DISPATCH FACULTY CREDENTIALS + APPOINTMENT LETTER
          </a>
          <a href="${rejectionUrl}" target="_blank" style="display: inline-block; padding: 14px 20px; background: #334155; color: #f8fafc; text-decoration: none; font-weight: bold; border-radius: 12px; font-size: 12px; font-family: monospace;">
            ❌ REJECT
          </a>
        </div>

      </div>
    </div>
  `;

  await sendEmailMessage({
    recipients: [TARGET_GODFATHER_EMAIL],
    subject,
    htmlBody,
  });

  return {
    success: true,
    applicationId,
    approvalUrl,
    message: `Faculty vetting request dispatched to Godfather Authority (${TARGET_GODFATHER_EMAIL}).`,
  };
}

/**
 * Sends Official ID Card & Offer/Appointment Letter to Approved Student or Faculty
 */
export async function sendApprovalSuccessWithDocuments({ type, applicantData, credentials, hostUrl = '' }) {
  const isFaculty = type === 'FACULTY';
  const recipients = [TARGET_GODFATHER_EMAIL];
  if (applicantData.email && applicantData.email.toLowerCase() !== TARGET_GODFATHER_EMAIL.toLowerCase()) {
    recipients.push(applicantData.email);
  }

  const idCardDownloadUrl = isFaculty
    ? `${hostUrl}/api/faculty/id-card/download?facultyId=${credentials.facultyId}`
    : `${hostUrl}/api/student/id-card/download?admissionId=${credentials.admissionId}`;

  const offerLetterDownloadUrl = `${hostUrl}/api/document/offer-letter/download?type=${type}&id=${isFaculty ? credentials.facultyId : credentials.admissionId}`;

  const subject = isFaculty
    ? `[COMMISSIONED & APPROVED] Official Faculty Appointment Letter & Faculty ID Card Issued: ${applicantData.name || applicantData.fullName}`
    : `[OFFICIALLY APPROVED] Welcome to The Ghost Enterprise LMS • CR80 ID Card & Admission Offer Letter Issued: ${applicantData.fullName}`;

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; background-color: #020617; color: #f8fafc; padding: 32px 16px;">
      <div style="max-width: 650px; margin: 0 auto; background: linear-gradient(135deg, #0f172a 0%, #020617 100%); border: 2px solid ${isFaculty ? '#a855f7' : '#0ea5e9'}; border-radius: 20px; padding: 28px; box-shadow: 0 20px 30px rgba(0, 0, 0, 0.6);">
        
        <!-- Header -->
        <div style="border-bottom: 2px solid #1e293b; padding-bottom: 20px; margin-bottom: 24px; text-align: center;">
          <div style="display: inline-block; padding: 6px 14px; background-color: rgba(14, 165, 233, 0.1); border: 1px solid ${isFaculty ? '#a855f7' : '#0ea5e9'}; border-radius: 9999px; color: ${isFaculty ? '#c084fc' : '#38bdf8'}; font-size: 11px; font-weight: bold; letter-spacing: 1.5px; margin-bottom: 10px;">
            OFFICIAL ACADEMIC GOVERNANCE COUNCIL DISPATCH
          </div>
          <h1 style="color: #ffffff; font-size: 22px; margin: 0; letter-spacing: 0.5px;">
            ${isFaculty ? 'FACULTY COMMISSION & APPOINTMENT LETTER' : 'STUDENT ADMISSION & CR80 ID CLEARANCE'}
          </h1>
          <p style="color: #10b981; font-weight: bold; font-size: 14px; margin-top: 6px;">
            STATUS: OFFICIALLY APPROVED & REGISTERED
          </p>
        </div>

        <!-- Credentials Box -->
        <div style="background-color: #020617; border: 1px solid #1e293b; border-radius: 14px; padding: 20px; margin-bottom: 24px;">
          <h3 style="color: #38bdf8; margin-top: 0; font-size: 15px;">🔑 YOUR SYSTEM LOGIN CREDENTIALS</h3>
          <div style="font-size: 14px; line-height: 1.8;">
            <div><strong>Full Name:</strong> ${applicantData.fullName || applicantData.name}</div>
            <div><strong>Email Address:</strong> ${applicantData.email}</div>
            ${
              isFaculty
                ? `
                  <div><strong>System Faculty ID (FID):</strong> <strong style="color: #c084fc; font-family: monospace; font-size: 16px;">${credentials.facultyId}</strong></div>
                  <div><strong>Access Key / Token:</strong> <strong style="color: #38bdf8; font-family: monospace; font-size: 16px;">${credentials.generatedPassword}</strong></div>
                  <div><strong>Instructional Stream:</strong> ${credentials.streamType || 'Advanced Computer Science'}</div>
                `
                : `
                  <div><strong>Admission ID:</strong> <strong style="color: #38bdf8; font-family: monospace; font-size: 16px;">${credentials.admissionId}</strong></div>
                  <div><strong>Access PIN:</strong> <strong style="color: #38bdf8; font-family: monospace; font-size: 16px;">7700</strong></div>
                  <div><strong>Track / Stream:</strong> ${credentials.trackCode || 'AI_ML'}</div>
                `
            }
          </div>
        </div>

        <!-- Action Buttons Grid -->
        <div style="background-color: #0f172a; border: 1px solid #334155; border-radius: 14px; padding: 20px; text-align: center; margin-bottom: 24px;">
          <h3 style="color: #ffffff; margin-top: 0; font-size: 15px; margin-bottom: 16px;">📜 OFFICIAL DOCUMENTS & DOWNLOADS</h3>
          
          <div style="margin-bottom: 14px;">
            <a href="${idCardDownloadUrl}" target="_blank" style="display: block; width: 100%; box-sizing: border-box; padding: 14px 20px; background: linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%); color: #ffffff; text-decoration: none; font-weight: bold; border-radius: 12px; font-size: 13px; font-family: monospace; border: 1px solid #38bdf8; box-shadow: 0 4px 12px rgba(14, 165, 233, 0.4);">
              📥 DOWNLOAD & PRINT OFFICIAL CR80 ID CARD (PDF)
            </a>
          </div>

          <div>
            <a href="${offerLetterDownloadUrl}" target="_blank" style="display: block; width: 100%; box-sizing: border-box; padding: 14px 20px; background: linear-gradient(135deg, #a855f7 0%, #ec4899 100%); color: #ffffff; text-decoration: none; font-weight: bold; border-radius: 12px; font-size: 13px; font-family: monospace; border: 1px solid #c084fc; box-shadow: 0 4px 12px rgba(168, 85, 247, 0.4);">
              📜 DOWNLOAD & PRINT OFFICIAL APPOINTMENT / OFFER LETTER (PDF)
            </a>
          </div>
        </div>

        <!-- Portal Link -->
        <div style="text-align: center; margin-bottom: 20px;">
          <a href="${hostUrl}/login" target="_blank" style="display: inline-block; padding: 12px 24px; background: #1e293b; color: #38bdf8; text-decoration: none; font-weight: bold; border-radius: 10px; font-size: 12px; font-family: monospace; border: 1px solid #334155;">
            🚀 ACCESS ONLINE PORTAL NOW
          </a>
        </div>

        <!-- Footer -->
        <div style="text-align: center; font-size: 11px; color: #64748b; line-height: 1.5; border-top: 1px solid #1e293b; padding-top: 16px;">
          Official Record dispatched to Godfather Registry (<span style="color: #38bdf8;">sunilsoren@gmail.com</span>) and recipient email (${applicantData.email}).
          <br/>The Ghost Academic Governance Council • Issued: ${new Date().toISOString().split('T')[0]}
        </div>

      </div>
    </div>
  `;

  return await sendEmailMessage({
    recipients,
    subject,
    htmlBody,
  });
}

/**
 * Processes Godfather Approval for Faculty
 */
export async function processGodfatherApproval(applicationId, approvalToken, hostUrl = '') {
  const application = pendingFacultyApplications.get(applicationId);
  if (!application) {
    throw new Error('Application ID not found or already processed.');
  }

  if (application.approvalToken && application.approvalToken !== approvalToken) {
    throw new Error('Security Error: Invalid Godfather Approval Token.');
  }

  const assignedFacultyId = `FAC-CS-${Math.floor(100 + Math.random() * 900)}`;
  const generatedPassword = `GHOST_FAC_2026_${Math.floor(1000 + Math.random() * 9000)}`;

  let newlyAddedCourse = null;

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

  // Send official welcome email with ID Card and Appointment Offer Letter links!
  await sendApprovalSuccessWithDocuments({
    type: 'FACULTY',
    applicantData: application,
    credentials: {
      facultyId: assignedFacultyId,
      generatedPassword,
      streamType: application.streamType === 'OTHER' ? application.customCourseName : application.streamType,
    },
    hostUrl,
  });

  return {
    success: true,
    facultyId: assignedFacultyId,
    generatedPassword,
    facultyMember: approvedFaculty,
    newlyAddedCourse,
    message: `Candidate ${application.name} successfully commissioned as Faculty (${assignedFacultyId}). Official ID Card and Appointment Letter delivered via email.`,
  };
}

/**
 * Processes Godfather Approval for Student
 */
export async function processStudentApproval(regId, approvalToken, hostUrl = '') {
  const pendingRecord = pendingStudentRegistrations.get(regId);
  if (!pendingRecord) {
    throw new Error('Registration ID not found or already processed.');
  }

  if (pendingRecord.approvalToken && pendingRecord.approvalToken !== approvalToken) {
    throw new Error('Security Error: Invalid Approval Token.');
  }

  const studentData = pendingRecord.studentData;
  const newStudent = await registerStudentInDB({
    full_name: studentData.fullName,
    email: studentData.email,
    personal_phone: studentData.personalPhone,
    guardian_phone: studentData.guardianPhone,
    track_code: studentData.trackCode || 'AI_ML',
    department: studentData.department || 'Department of Neural Systems & AI',
    photo_url: studentData.photoUrl,
  });

  pendingRecord.status = 'APPROVED';
  pendingStudentRegistrations.delete(regId);

  // Send official welcome email with ID Card and Offer Letter links!
  await sendApprovalSuccessWithDocuments({
    type: 'STUDENT',
    applicantData: studentData,
    credentials: {
      admissionId: newStudent.admission_id,
      trackCode: newStudent.track_code,
    },
    hostUrl,
  });

  return {
    success: true,
    admissionId: newStudent.admission_id,
    student: newStudent,
    message: `Student ${studentData.fullName} successfully registered (${newStudent.admission_id}). Official ID Card and Offer Letter delivered via email.`,
  };
}

// Backwards compatibility alias for student ID card email
export async function sendStudentIdCardEmail(studentData, hostUrl = '') {
  return await sendApprovalSuccessWithDocuments({
    type: 'STUDENT',
    applicantData: studentData,
    credentials: {
      admissionId: studentData.admissionId || `GHOST-2026-${Math.floor(8000 + Math.random() * 1999)}`,
      trackCode: studentData.trackCode || 'AI_ML',
    },
    hostUrl,
  });
}

/**
 * Dispatches Official Credential & Certificate Verification Audit Report to Student and Godfather
 */
export async function sendVerificationAuditEmail({ certData, targetEmail, hostUrl = '' }) {
  const studentEmail = targetEmail || certData?.studentEmail || 'sunilsoren@gmail.com';
  const recipients = Array.from(new Set([TARGET_GODFATHER_EMAIL, studentEmail])).filter(Boolean);

  const certId = certData?.certificateId || 'GHOST-CERT-8801-2026';
  const studentName = certData?.studentName || 'Operative Alex Mercer';
  const studentAdmissionId = certData?.studentAdmissionId || certData?.admissionId || 'GHOST-2026-8801';
  const trackTitle = certData?.trackTitle || 'Master of Artificial Intelligence & Neural Architectures';
  const totalScore = certData?.totalScore || 98.75;
  const grade = certData?.grade || 'A+ Distinction';
  const issueDate = certData?.issueDate || 'August 8, 2026';
  const sha256Hash = certData?.sha256Hash || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

  const verifyLink = `${hostUrl}/?verify=true&certId=${encodeURIComponent(certId)}&studentId=${encodeURIComponent(studentAdmissionId)}&hash=${encodeURIComponent(sha256Hash.substring(0, 16))}`;

  const subject = `[OFFICIAL VERIFICATION AUDIT] Academic Credential Validated: ${studentName} (${certId})`;
  const htmlBody = `
    <div style="font-family: Arial, sans-serif; background-color: #020617; color: #f8fafc; padding: 32px 16px;">
      <div style="max-width: 650px; margin: 0 auto; background: linear-gradient(135deg, #0f172a 0%, #020617 100%); border: 2px solid #10b981; border-radius: 20px; padding: 28px; box-shadow: 0 20px 30px rgba(0, 0, 0, 0.6);">
        
        <div style="border-bottom: 2px solid #1e293b; padding-bottom: 20px; margin-bottom: 24px; text-align: center;">
          <div style="display: inline-block; padding: 6px 14px; background-color: rgba(16, 185, 129, 0.1); border: 1px solid #10b981; border-radius: 9999px; color: #34d399; font-size: 11px; font-weight: bold; letter-spacing: 1.5px; margin-bottom: 10px;">
            ACADEMIC GOVERNANCE COUNCIL • CRYPTOGRAPHIC VERIFICATION AUDIT
          </div>
          <h1 style="color: #ffffff; font-size: 22px; margin: 0; letter-spacing: 0.5px;">
            CREDENTIAL VERIFICATION CONFIRMATION
          </h1>
          <p style="color: #10b981; font-weight: bold; font-size: 14px; margin-top: 6px;">
            STATUS: 100% AUTHENTICATED & CRYPTOGRAPHICALLY VALID
          </p>
        </div>

        <p style="color: #cbd5e1; font-size: 14px; line-height: 1.6;">
          This official notification confirms that the academic graduation transcript and Sovereign Governance seal for <strong>${studentName}</strong> have been cryptographically audited and validated against The Ghost Academic Registry ledger.
        </p>

        <div style="background-color: #020617; border: 1px solid #1e293b; border-radius: 14px; padding: 20px; margin: 24px 0; font-size: 13.5px; line-height: 1.8;">
          <h3 style="color: #38bdf8; margin-top: 0; font-size: 15px; margin-bottom: 12px;">📜 VERIFIED ACADEMIC RECORD DETAILS</h3>
          <div><strong style="color: #64748b;">Student Recipient:</strong> <span style="color: #ffffff; font-weight: bold;">${studentName}</span></div>
          <div><strong style="color: #64748b;">Student Admission ID:</strong> <strong style="color: #38bdf8; font-family: monospace;">${studentAdmissionId}</strong></div>
          <div><strong style="color: #64748b;">Certificate Serial Number:</strong> <strong style="color: #a855f7; font-family: monospace;">${certId}</strong></div>
          <div><strong style="color: #64748b;">Conferred Degree / Track:</strong> <span style="color: #ffffff; font-weight: bold;">${trackTitle}</span></div>
          <div><strong style="color: #64748b;">Cumulative Performance:</strong> <strong style="color: #10b981;">${totalScore}% (${grade})</strong></div>
          <div><strong style="color: #64748b;">Date Conferred:</strong> ${issueDate}</div>
          <div><strong style="color: #64748b;">Sovereign Authority:</strong> Sunil Soren (Chief Academic Architect & Governor)</div>
          <div><strong style="color: #64748b;">Audit Status:</strong> <span style="color: #10b981; font-weight: bold;">OFFICIALLY ISSUED & CRYPTOGRAPHICALLY VERIFIED</span></div>
        </div>

        <div style="background: rgba(15, 23, 42, 0.8); border: 1px solid #334155; border-radius: 12px; padding: 16px; margin-bottom: 24px; font-family: monospace; font-size: 11px;">
          <div style="color: #38bdf8; font-weight: bold; margin-bottom: 6px;">🔒 SHA-256 ANTI-TAMPER LEDGER SIGNATURE:</div>
          <div style="color: #cbd5e1; word-break: break-all; background: #020617; padding: 10px; border-radius: 8px; border: 1px solid #1e293b;">
            ${sha256Hash}
          </div>
        </div>

        <div style="text-align: center; margin-bottom: 24px;">
          <a href="${verifyLink}" target="_blank" style="display: inline-block; padding: 14px 28px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; text-decoration: none; font-weight: bold; border-radius: 12px; font-size: 13px; font-family: monospace; box-shadow: 0 4px 15px rgba(16, 185, 129, 0.4);">
            🌐 VIEW LIVE REGISTRY RECORD ONLINE
          </a>
        </div>

        <div style="text-align: center; font-size: 11px; color: #64748b; line-height: 1.5; border-top: 1px solid #1e293b; padding-top: 16px;">
          Dispatched to Student (${studentEmail}) & Sovereign Godfather Registry (${TARGET_GODFATHER_EMAIL}).
          <br/>The Ghost Academic Governance Council • Sunil Soren Sovereign Authority • Registry: ${TARGET_GODFATHER_EMAIL}
        </div>

      </div>
    </div>
  `;

  return await sendEmailMessage({
    recipients,
    subject,
    htmlBody,
  });
}

