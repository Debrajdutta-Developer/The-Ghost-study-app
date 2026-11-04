import React, { useState, useEffect } from 'react';
import { UserCheck, FileText, Send, CheckCircle2, ArrowLeft, Cpu, BookOpen, Clock } from 'lucide-react';
import { PassportPhotoUpload } from '../../../src/components/PassportPhotoUpload';

export default function FacultyApplyPage({ onBackToLogin }) {
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    qualification: '',
    resumeUrl: 'https://arxiv.org/pdf/2401.00000',
    photoUrl: '',
    streamType: 'OTHER',
    customCourseName: '',
    customCourseDuration: '6M',
    customCourseDescription: '',
  });

  const [examState, setExamState] = useState('FORM'); // FORM, EXAM, COMPLETED
  const [examData, setExamData] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    async function fetchCourses() {
      try {
        const res = await fetch('/api/courses');
        const data = await res.json();
        if (data.courses && data.courses.length > 0) {
          setCourses(data.courses);
        }
      } catch (err) {
        console.error('Error fetching courses:', err);
      }
    }
    fetchCourses();
  }, []);

  const startAiExam = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/faculty/generate-exam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: formData.fullName, qualification: formData.qualification }),
      });
      const data = await res.json();
      setExamData(data.exam);
      setExamState('EXAM');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const submitExam = async () => {
    setLoading(true);
    let correct = 0;
    if (examData && examData.questions) {
      examData.questions.forEach((q) => {
        if (answers[q.id] === q.correctIndex) {
          correct += 10;
        }
      });
    }

    try {
      const res = await fetch('/api/faculty/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          qualification: formData.qualification,
          resumeUrl: formData.resumeUrl,
          photoUrl: formData.photoUrl,
          streamType: formData.streamType,
          customCourseName: formData.customCourseName,
          customCourseDuration: formData.customCourseDuration,
          customCourseDescription: formData.customCourseDescription,
          examScore: correct,
          examReport: `Candidate scored ${correct}/100 on dynamic AI qualification exam. Stream: ${formData.streamType === 'OTHER' ? `Custom Course (${formData.customCourseName})` : formData.streamType}`,
        }),
      });
      const data = await res.json();
      setResult(data);
      setExamState('COMPLETED');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 font-sans relative">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-6">
        {onBackToLogin && (
          <button
            type="button"
            onClick={onBackToLogin}
            className="flex items-center gap-1.5 text-xs font-mono text-cyan-400 hover:text-cyan-300 transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Faculty Login
          </button>
        )}

        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-full text-xs font-mono mb-2">
            <UserCheck className="w-4 h-4" /> FACULTY ONBOARDING GATEWAY
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">Faculty Candidate Vetting Gateway</h1>
          <p className="text-xs text-slate-400 mt-1">
            IP-Specific Dynamic AI Qualification Exam & Godfather Approval Dispatch Engine.
          </p>
        </div>

        {examState === 'FORM' && (
          <form onSubmit={startAiExam} className="space-y-4 font-sans text-xs">
            {/* Passport Size Photo Capture / Upload */}
            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl">
              <PassportPhotoUpload
                photoUrl={formData.photoUrl}
                onChange={(base64) => setFormData({ ...formData, photoUrl: base64 })}
                label="FACULTY PASSPORT SIZE PHOTO"
                theme="purple"
              />
            </div>

            <div>
              <label className="block font-mono text-slate-400 uppercase mb-1">Candidate Full Name (Sir / Madam)</label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="Dr. Evelyn Vance"
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-slate-400 uppercase mb-1">Institutional Email Address</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="evelyn.vance@ghost-academy.org"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-slate-400 uppercase mb-1">Academic Qualification & Field</label>
                <input
                  type="text"
                  required
                  value={formData.qualification}
                  onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                  placeholder="Ph.D. Computer Science & Neural Systems"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            {/* STREAM SELECTION DROPDOWN WITH OTHER OPTION */}
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
              <div>
                <label className="block font-mono text-cyan-400 uppercase mb-1 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" /> Select Faculty Instructional Course / Stream
                </label>
                <select
                  value={formData.streamType}
                  onChange={(e) => setFormData({ ...formData, streamType: e.target.value })}
                  className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white font-mono focus:border-cyan-500 focus:outline-none"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.title}>
                      [{c.course_code || 'COURSE'}]: {c.title} ({c.duration})
                    </option>
                  ))}
                  <option value="OTHER">Other (Specify Custom Course & Curriculum)</option>
                </select>
              </div>

              {/* DYNAMIC CUSTOM COURSE FIELDS WHEN 'OTHER' IS SELECTED */}
              {formData.streamType === 'OTHER' && (
                <div className="space-y-3 pt-2 border-t border-slate-800 font-sans">
                  <div>
                    <label className="block font-mono text-slate-400 uppercase text-[11px] mb-1">
                      Custom Course Title / Subject Name
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.customCourseName}
                      onChange={(e) => setFormData({ ...formData, customCourseName: e.target.value })}
                      placeholder="e.g. Advanced Neuromorphic Computing & Spiking Neural Nets"
                      className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white font-mono focus:border-cyan-500 focus:outline-none text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-slate-400 uppercase text-[11px] mb-1 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-cyan-400" /> Course Duration
                      </label>
                      <select
                        value={formData.customCourseDuration}
                        onChange={(e) => setFormData({ ...formData, customCourseDuration: e.target.value })}
                        className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-cyan-300 font-mono text-xs focus:border-cyan-500 focus:outline-none"
                      >
                        <option value="3M">3 Months (12 Weeks)</option>
                        <option value="6M">6 Months (24 Weeks)</option>
                        <option value="8M">8 Months (32 Weeks)</option>
                        <option value="12M">12 Months (48 Weeks)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-mono text-slate-400 uppercase text-[11px] mb-1">
                        External Resume / Portfolio Link
                      </label>
                      <input
                        type="url"
                        required
                        value={formData.resumeUrl}
                        onChange={(e) => setFormData({ ...formData, resumeUrl: e.target.value })}
                        placeholder="https://arxiv.org/pdf/2401.00000"
                        className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white font-mono focus:border-cyan-500 focus:outline-none text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-slate-400 uppercase text-[11px] mb-1">
                      Custom Course Description & Syllabus Scope
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={formData.customCourseDescription}
                      onChange={(e) => setFormData({ ...formData, customCourseDescription: e.target.value })}
                      placeholder="Detail the technical depth, lab assignments, and prerequisites for this new institutional course..."
                      className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white font-sans focus:border-cyan-500 focus:outline-none text-xs"
                    />
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-600 font-bold font-mono text-slate-950 rounded-xl hover:from-cyan-400 hover:to-indigo-500 transition-all flex items-center justify-center gap-2"
            >
              <Cpu className="w-4 h-4" /> START DYNAMIC AI QUALIFICATION EXAM
            </button>
          </form>
        )}

        {examState === 'EXAM' && examData && (
          <div className="space-y-6">
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs flex justify-between items-center">
              <span className="text-cyan-400">Exam ID: {examData.examId}</span>
              <span className="text-slate-400">Candidate: {formData.fullName}</span>
            </div>

            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
              {examData.questions && examData.questions.map((q, idx) => (
                <div key={q.id} className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                  <h4 className="font-mono text-xs text-slate-200">
                    {idx + 1}. {q.text}
                  </h4>
                  <div className="space-y-1 pl-2">
                    {q.options.map((opt, oIdx) => (
                      <label key={oIdx} className="flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white cursor-pointer py-1">
                        <input
                          type="radio"
                          name={`question-${q.id}`}
                          checked={answers[q.id] === oIdx}
                          onChange={() => setAnswers({ ...answers, [q.id]: oIdx })}
                          className="accent-cyan-500"
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={submitExam}
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-600 font-bold font-mono text-slate-950 rounded-xl hover:from-cyan-400 hover:to-indigo-500 transition-all flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" /> SUBMIT EXAM & DISPATCH GODFATHER VETTING REQUEST
            </button>
          </div>
        )}

        {examState === 'COMPLETED' && result && (
          <div className="p-6 bg-cyan-500/10 border border-cyan-500/40 rounded-2xl text-center space-y-4 font-mono">
            <CheckCircle2 className="w-12 h-12 text-cyan-400 mx-auto animate-bounce" />
            <h3 className="text-base font-bold text-cyan-300">VETTING REQUEST TRANSMITTED TO GODFATHER AUTHORITY</h3>
            <p className="text-xs text-slate-300 font-sans">
              Application record <span className="text-cyan-400 font-mono">{result.applicationId}</span> dispatched to Godfather Authority (<span className="text-white font-bold">sunilsoren@gmail.com</span>).
            </p>
            {formData.streamType === 'OTHER' && (
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-left text-xs text-cyan-300 font-mono">
                Upon Godfather approval, your custom course <span className="text-white font-bold">"{formData.customCourseName}"</span> will be automatically created in Supabase database and available for Student Enrollment.
              </div>
            )}
            {onBackToLogin && (
              <button
                type="button"
                onClick={onBackToLogin}
                className="mt-4 px-6 py-2.5 bg-cyan-500 text-slate-950 font-bold rounded-xl text-xs hover:bg-cyan-400 transition-colors"
              >
                RETURN TO FACULTY PORTAL
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
