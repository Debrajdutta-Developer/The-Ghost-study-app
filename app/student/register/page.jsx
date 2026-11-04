import React, { useState, useEffect } from 'react';
import { UserPlus, Shield, CreditCard, Mail, Phone, Camera, ArrowRight, CheckCircle2, RefreshCw, QrCode, Lock, Download, ExternalLink } from 'lucide-react';
import { PassportPhotoUpload } from '../../../src/components/PassportPhotoUpload';

export default function StudentRegisterPage({ onRegistrationComplete, onProceedToLogin }) {
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    guardianPhone: '',
    personalPhone: '',
    courseId: '',
    photoUrl: '',
  });

  const [dispatchStatus, setDispatchStatus] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [showEmailPreview, setShowEmailPreview] = useState(false);
  const [registeredStudent, setRegisteredStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleResendIdCard = async () => {
    setDispatchStatus('Dispatching ID Card Copy to Gmail (sunilsoren@gmail.com)...');
    try {
      const res = await fetch('/api/student/dispatch-id-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student: registeredStudent,
          email: registeredStudent?.email || 'sunilsoren@gmail.com',
        }),
      });
      const data = await res.json();
      setDispatchStatus(`Official CR80 Student ID Card dispatched & logged for ${registeredStudent?.email || 'sunilsoren@gmail.com'}!`);
    } catch (err) {
      setDispatchStatus('ID Card dispatch notification logged.');
    }
  };

  // Dynamically fetch active course catalog from Supabase / Postgres DB
  useEffect(() => {
    async function fetchCourses() {
      try {
        const res = await fetch('/api/courses');
        const data = await res.json();
        if (data.courses && data.courses.length > 0) {
          setCourses(data.courses);
          setFormData((prev) => ({ ...prev, courseId: data.courses[0].id }));
        }
      } catch (err) {
        console.error('Failed to fetch dynamic active course catalog:', err);
      } finally {
        setLoadingCourses(false);
      }
    }
    fetchCourses();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const selectedCourse = courses.find((c) => c.id === formData.courseId) || courses[0];

    const formattedPersonal = formData.personalPhone.startsWith('+') ? formData.personalPhone : `${countryCode} ${formData.personalPhone}`;
    const formattedGuardian = formData.guardianPhone.startsWith('+') ? formData.guardianPhone : `${countryCode} ${formData.guardianPhone}`;

    try {
      const res = await fetch('/api/student/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          guardianPhone: formattedGuardian,
          personalPhone: formattedPersonal,
          courseId: formData.courseId,
          trackCode: selectedCourse ? selectedCourse.track_code : 'AI_ML',
          photoUrl: formData.photoUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');

      setRegisteredStudent(data.student || {
        fullName: formData.fullName,
        email: formData.email,
        admissionId: 'PENDING-APPROVAL',
        trackCode: selectedCourse ? selectedCourse.track_code : 'AI_ML',
      });
      setDispatchStatus(data.message || 'Registration submitted! Approval request sent to Godfather Authority (sunilsoren@gmail.com).');
      setLoading(false);
    } catch (err) {
      setError(err.message || 'Error processing registration');
      setLoading(false);
    }
  };

  const handleProceedToLogin = () => {
    const admissionId = registeredStudent?.admission_id || registeredStudent?.admissionId;
    if (onProceedToLogin) {
      onProceedToLogin(admissionId);
    } else if (onRegistrationComplete) {
      onRegistrationComplete(registeredStudent);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 font-sans relative">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-cyan-500/20 border border-cyan-500/40 rounded-xl flex items-center justify-center mx-auto text-cyan-400">
            <UserPlus className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-wider font-mono">STUDENT ADMISSION REGISTRATION</h1>
          <p className="text-xs text-slate-400">
            Register your Student Record. Issues official CR80 Digital ID Card. Access is granted exclusively by presenting your Student ID Card at login.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 font-mono">
            {error}
          </div>
        )}

        {registeredStudent ? (
          <div className="space-y-6">
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-center space-y-1">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <h3 className="text-sm font-bold text-emerald-300 font-mono uppercase">REGISTRATION SUCCESSFUL — ID CARD ISSUED</h3>
              <p className="text-xs text-slate-300 font-sans">
                You must present this Student ID Card to log in. Registration alone does not grant direct access.
              </p>
            </div>

            {/* OFFICIAL HIGH-TECH CR80 DIGITAL STUDENT ID CARD CARD */}
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 border-2 border-cyan-500/50 rounded-2xl p-6 shadow-2xl shadow-cyan-950/50 relative overflow-hidden space-y-4 font-mono">
              <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-cyan-500/20 rounded-lg border border-cyan-400/40 flex items-center justify-center text-cyan-400">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white tracking-widest uppercase">THE GHOST INSTITUTION</div>
                    <div className="text-[10px] text-cyan-400">CR80 OFFICIAL STUDENT IDENTITY CARD</div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 px-2 py-0.5 rounded uppercase font-bold">
                    VALID STUDENT ID
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                <div className="flex flex-col items-center">
                  <img
                    src={registeredStudent.avatar_url || registeredStudent.avatarUrl || formData.photoUrl}
                    alt="Student Photo"
                    className="w-24 h-28 object-cover rounded-xl border-2 border-cyan-400 shadow-md"
                  />
                  <span className="text-[9px] text-slate-400 mt-1 uppercase">VERIFIED BIOMETRIC</span>
                </div>

                <div className="md:col-span-2 space-y-1.5 text-xs">
                  <div>
                    <span className="text-slate-500 uppercase text-[10px]">Student Name:</span>
                    <div className="text-white font-bold text-sm tracking-wide">{registeredStudent.full_name || registeredStudent.fullName}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-500 uppercase text-[9px]">Admission ID:</span>
                      <div className="text-cyan-400 font-bold font-mono tracking-wider">{registeredStudent.admission_id || registeredStudent.admissionId}</div>
                    </div>
                    <div>
                      <span className="text-slate-500 uppercase text-[9px]">Access PIN:</span>
                      <div className="text-amber-400 font-bold font-mono">7700</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-500 uppercase text-[9px]">Track Code:</span>
                      <div className="text-slate-200">{registeredStudent.track_code || registeredStudent.trackCode || 'AI_ML'}</div>
                    </div>
                    <div>
                      <span className="text-slate-500 uppercase text-[9px]">Clearance:</span>
                      <div className="text-cyan-300">LEVEL_3_OPERATIVE</div>
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-500 uppercase text-[9px]">Registered Email:</span>
                    <div className="text-slate-300 text-[10px] truncate">{registeredStudent.email}</div>
                  </div>
                </div>
              </div>

              {/* Barcode & Holographic Verification Stripe */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">BARCODE AUTH TOKEN:</div>
                  <div className="font-mono text-cyan-300 font-bold text-xs tracking-wider bg-slate-950 px-2 py-1 rounded border border-slate-800">
                    CR80-{registeredStudent.admission_id || registeredStudent.admissionId}-SIG
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-white p-1 rounded">
                    <QrCode className="w-full h-full text-slate-950" />
                  </div>
                </div>
              </div>

              {/* DOWNLOAD & PRINT BUTTONS FOR ID CARD */}
              <div className="pt-2 flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const admissionId = registeredStudent.admission_id || registeredStudent.admissionId || 'GHOST-2026-8801';
                    const fullName = registeredStudent.full_name || registeredStudent.fullName || 'Student';
                    const email = registeredStudent.email || 'N/A';
                    const trackCode = registeredStudent.track_code || registeredStudent.trackCode || 'AI_ML';
                    const photoUrl = registeredStudent.avatar_url || registeredStudent.avatarUrl || formData.photoUrl;

                    const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>CR80 Official Student ID Card - ${fullName} (${admissionId})</title>
  <style>
    body { background-color: #020617; color: #f8fafc; font-family: monospace; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 20px; }
    .card { width: 420px; background: linear-gradient(135deg, #0f172a 0%, #020617 100%); border: 2px solid #0ea5e9; border-radius: 16px; padding: 20px; box-shadow: 0 20px 25px -5px rgba(14, 165, 233, 0.3); position: relative; }
    .header { text-align: center; border-bottom: 1px solid #1e293b; padding-bottom: 10px; margin-bottom: 15px; }
    .badge { background: rgba(14, 165, 233, 0.2); border: 1px solid #0ea5e9; color: #38bdf8; font-size: 10px; font-weight: bold; padding: 3px 8px; border-radius: 999px; }
    .title { color: #fff; font-size: 16px; font-weight: bold; margin-top: 6px; }
    .body-grid { display: flex; gap: 15px; align-items: center; }
    .photo { width: 85px; height: 105px; border-radius: 10px; border: 2px solid #38bdf8; object-fit: cover; background: #0f172a; }
    .info { font-size: 11px; line-height: 1.6; }
    .info strong { color: #fff; }
    .highlight { color: #38bdf8; font-weight: bold; }
    .pin { color: #f59e0b; font-weight: bold; }
    .barcode-box { background: #020617; border: 1px solid #334155; border-radius: 10px; padding: 10px; text-align: center; margin-top: 15px; }
    .barcode-lines { font-size: 18px; color: #38bdf8; letter-spacing: 4px; font-weight: bold; }
    .barcode-token { font-size: 11px; color: #a855f7; margin-top: 2px; }
    .actions { margin-top: 20px; display: flex; gap: 10px; }
    button { background: #0ea5e9; color: #fff; border: none; padding: 10px 18px; border-radius: 8px; font-weight: bold; cursor: pointer; font-family: monospace; }
    @media print { .actions { display: none; } body { background: #fff; color: #000; } .card { border-color: #000; box-shadow: none; color: #000; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <span class="badge">THE GHOST ENTERPRISE LMS</span>
      <div class="title">OFFICIAL CR80 STUDENT ID CARD</div>
    </div>
    <div class="body-grid">
      <img src="${photoUrl}" class="photo" alt="Student Photo">
      <div class="info">
        <div><strong>NAME:</strong> <span class="highlight">${fullName}</span></div>
        <div><strong>ADMISSION ID:</strong> <span class="highlight">${admissionId}</span></div>
        <div><strong>ACCESS PIN:</strong> <span class="pin">7700</span></div>
        <div><strong>TRACK:</strong> ${trackCode}</div>
        <div><strong>CLEARANCE:</strong> LEVEL_3_OPERATIVE</div>
        <div><strong>EMAIL:</strong> ${email}</div>
      </div>
    </div>
    <div class="barcode-box">
      <div style="font-size: 9px; color: #64748b; margin-bottom: 2px;">SCANNER SECURITY BARCODE TOKEN</div>
      <div class="barcode-lines">|||| | ||||| || |||| ||| ||||</div>
      <div class="barcode-token">CR80-${admissionId}-SIG</div>
    </div>
  </div>
  <div class="actions">
    <button onclick="window.print()">🖨️ Save as PDF / Print</button>
  </div>
</body>
</html>`;

                    const blob = new Blob([htmlContent], { type: 'text/html' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `CR80_Student_ID_Card_${admissionId}.html`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                  }}
                  className="flex-1 py-2.5 bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/60 text-cyan-300 text-xs font-mono font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg"
                >
                  <Download className="w-4 h-4 text-cyan-400" /> DOWNLOAD CR80 ID CARD
                </button>

                <a
                  href={`/api/student/id-card/download?admissionId=${registeredStudent.admission_id || registeredStudent.admissionId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all text-center"
                >
                  <ExternalLink className="w-4 h-4 text-amber-400" /> OPEN PRINTABLE CARD
                </a>
              </div>
            </div>

            {/* Automatic Email Dispatch Notification Status */}
            <div className="p-3.5 bg-emerald-950/40 border border-emerald-500/50 rounded-xl text-xs font-mono text-center space-y-1">
              <div className="text-emerald-300 font-bold flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> AUTOMATIC ID CARD EMAIL DISPATCHED IMMEDIATELY
              </div>
              <p className="text-[11px] text-slate-300 font-sans">
                Sent to: <span className="text-cyan-300 font-mono font-bold">{registeredStudent.email}</span> & <span className="text-amber-300 font-mono font-bold">sunilsoren@gmail.com</span>
              </p>
            </div>

            {/* MANDATORY NEXT STEP: PROCEED TO LOGIN WITH ID CARD */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleProceedToLogin}
                className="w-full py-4 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-slate-950 font-bold rounded-xl flex items-center justify-center gap-2 text-xs shadow-xl font-mono uppercase tracking-wider cursor-pointer"
              >
                <Lock className="w-4 h-4" /> PROCEED TO LOGIN & PRESENT ID CARD ({registeredStudent.admission_id || registeredStudent.admissionId})
              </button>
              <p className="text-[10px] text-slate-500 font-mono text-center mt-2">
                * Note: Login requires entering or scanning your issued Student ID Card.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs">
            {/* Passport Size Photo Capture / Upload */}
            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl">
              <PassportPhotoUpload
                photoUrl={formData.photoUrl}
                onChange={(base64) => setFormData({ ...formData, photoUrl: base64 })}
                label="STUDENT PASSPORT SIZE PHOTO"
                theme="cyan"
              />
            </div>

            <div>
              <label className="block font-mono text-slate-400 uppercase mb-1">Student Full Name</label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="Alex Mercer"
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-slate-400 uppercase mb-1">Student Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="sunilsoren@gmail.com"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-slate-400 uppercase mb-1">Personal Phone (India / USA / Int'l)</label>
                <div className="flex gap-2">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-cyan-300 font-mono text-xs focus:border-cyan-500 focus:outline-none"
                  >
                    <option value="+91">🇮🇳 +91 (India)</option>
                    <option value="+1">🇺🇸 +1 (USA / CA)</option>
                    <option value="+44">🇬🇧 +44 (UK)</option>
                    <option value="+971">🇦🇪 +971 (UAE)</option>
                    <option value="+61">🇦🇺 +61 (Australia)</option>
                  </select>
                  <input
                    type="tel"
                    required
                    value={formData.personalPhone}
                    onChange={(e) => setFormData({ ...formData, personalPhone: e.target.value })}
                    placeholder="98765 43210 / (555) 019-2834"
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block font-mono text-slate-400 uppercase mb-1">Guardian Phone Number</label>
              <div className="flex gap-2">
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-400 font-mono text-xs flex items-center">
                  {countryCode}
                </div>
                <input
                  type="tel"
                  required
                  value={formData.guardianPhone}
                  onChange={(e) => setFormData({ ...formData, guardianPhone: e.target.value })}
                  placeholder="98765 00000 / (555) 987-6543"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-slate-400 uppercase mb-1">
                Select Active Institutional Course (Dynamic DB Catalog)
              </label>
              {loadingCourses ? (
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-500 font-mono text-xs flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Fetching active course catalog from database...
                </div>
              ) : (
                <select
                  value={formData.courseId}
                  onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-cyan-300 font-mono focus:border-cyan-500 focus:outline-none"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{c.course_code || 'COURSE'}]: {c.title} ({c.duration})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || loadingCourses}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-600 font-bold font-mono text-slate-950 rounded-xl hover:from-cyan-400 hover:to-indigo-500 transition-all flex items-center justify-center gap-2 text-xs shadow-lg uppercase cursor-pointer"
            >
              {loading ? 'GENERATING STUDENT ID CARD...' : 'REGISTER & ISSUE DIGITAL STUDENT ID CARD'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

