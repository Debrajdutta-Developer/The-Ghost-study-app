import React, { useState, useEffect } from 'react';
import { UserPlus, Shield, CreditCard, Mail, Phone, Camera, ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react';

export default function StudentRegisterPage({ onRegistrationComplete }) {
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    guardianPhone: '',
    personalPhone: '',
    courseId: '',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
  });

  const [registeredStudent, setRegisteredStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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

    try {
      const res = await fetch('/api/student/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          guardianPhone: formData.guardianPhone,
          personalPhone: formData.personalPhone,
          courseId: formData.courseId,
          trackCode: selectedCourse ? selectedCourse.track_code : 'AI_ML',
          photoUrl: formData.photoUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');

      setRegisteredStudent(data.student);
      setLoading(false);
      if (onRegistrationComplete) {
        onRegistrationComplete(data.student);
      }
    } catch (err) {
      setError(err.message || 'Error processing registration');
      setLoading(false);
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
            Create your Institutional Identity in Supabase Database. Generates digital CR80 Student ID Card and dispatches credentials to email.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 font-mono">
            {error}
          </div>
        )}

        {registeredStudent ? (
          <div className="p-6 bg-cyan-500/10 border border-cyan-500/40 rounded-2xl text-center space-y-4 font-mono">
            <CheckCircle2 className="w-12 h-12 text-cyan-400 mx-auto" />
            <h3 className="text-base font-bold text-cyan-300">REGISTRATION SUCCESSFUL & PERSISTED IN SUPABASE</h3>
            <p className="text-xs text-slate-300 font-sans">
              Admission ID <span className="text-cyan-400 font-mono font-bold">{registeredStudent.admission_id || registeredStudent.admissionId}</span> generated and CR80 Student ID Card issued.
            </p>
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-left text-xs font-mono space-y-1.5 text-slate-300">
              <div><span className="text-slate-500">Full Name:</span> {registeredStudent.full_name || registeredStudent.fullName}</div>
              <div><span className="text-slate-500">Admission ID:</span> {registeredStudent.admission_id || registeredStudent.admissionId}</div>
              <div><span className="text-slate-500">ID Card Token:</span> {registeredStudent.id_card_token || registeredStudent.idCardToken}</div>
              <div><span className="text-slate-500">Email:</span> {registeredStudent.email}</div>
              <div><span className="text-slate-500">Guardian Phone:</span> {registeredStudent.guardian_phone || registeredStudent.guardianPhone}</div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs">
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
                  placeholder="alex.mercer@ghost-academy.edu"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-slate-400 uppercase mb-1">Personal Phone</label>
                <input
                  type="tel"
                  required
                  value={formData.personalPhone}
                  onChange={(e) => setFormData({ ...formData, personalPhone: e.target.value })}
                  placeholder="+1 (555) 019-2834"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-slate-400 uppercase mb-1">Guardian Phone Number</label>
              <input
                type="tel"
                required
                value={formData.guardianPhone}
                onChange={(e) => setFormData({ ...formData, guardianPhone: e.target.value })}
                placeholder="+1 (555) 987-6543"
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:border-cyan-500 focus:outline-none"
              />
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
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-600 font-bold font-mono text-slate-950 rounded-xl hover:from-cyan-400 hover:to-indigo-500 transition-all flex items-center justify-center gap-2 text-xs shadow-lg"
            >
              {loading ? 'SAVE TO DB & DISPATCHING ID CARD...' : 'REGISTER & ISSUE DIGITAL ID CARD'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

