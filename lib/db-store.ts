import { createClient } from '@supabase/supabase-js';
import { CS_TRACKS_SEED } from './seed-data.js';

// Supabase Environment Initialization
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://ghost-academy-project.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.mock_key';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Pre-loaded baseline Courses Store for all 20 CS tracks
export let COURSES_DB = CS_TRACKS_SEED.map((track, idx) => ({
  id: `c0000000-0000-0000-0000-00000000${(idx + 1).toString().padStart(4, '0')}`,
  course_code: track.courseCode,
  track_code: track.trackCode,
  title: track.title,
  duration: `${track.durationWeeks} Weeks`,
  duration_weeks: track.durationWeeks,
  total_hours: track.totalHours,
  description: track.description,
  assigned_faculty_id: track.assignedFacultyId || (idx % 2 === 0 ? 'FAC-CS-101' : 'FAC-SEC-202'),
  created_by: track.facultyName,
  google_meet_url: track.googleMeetUrl,
  status: 'active',
  modules: track.modules,
}));

// Pre-loaded Students Store
export let STUDENTS_DB = [
  {
    id: 'student-debraj-dutta-087',
    admission_id: 'GHOST-2025-DD87',
    full_name: 'Debraj Dutta',
    email: 'debrajdutta200de@gmail.com',
    personal_phone: '+91 98765 43210',
    guardian_phone: '+91 98765 00000',
    photo_url: '/debraj-dutta-photo.jpg',
    department: 'Smart AI Plus & Neural Computing',
    track_code: 'AI_ML',
    course_id: 'c0000000-0000-0000-0000-000000000001',
    id_card_token: 'CR80-GHOST-2025-DD87-SIG-8827',
    clearance_level: 'HONOR_GRADUATE_DISTINCTION',
    status: 'ACTIVE',
    issue_date: '27-08-2025',
    expiry_date: '2036-08-08',
    academic_score: 98.96,
  },
  {
    id: 'godfather-sunil-soren-001',
    admission_id: 'GODFATHER-MASTER-001',
    full_name: 'Sunil Soren',
    email: 'sunilsoren@gmail.com',
    personal_phone: '+91 98765 43210',
    guardian_phone: '+91 98765 00000',
    photo_url: '/sunil-soren-photo.jpg',
    department: 'Smart AI Plus & Supreme Academic Governance Council',
    track_code: 'AI_ML',
    course_id: 'c0000000-0000-0000-0000-000000000001',
    id_card_token: 'CR80-GHOST-2025-SS01-SIG-8800',
    clearance_level: 'LEVEL_10_OMNI_GODFATHER_ALL_ACCESS',
    status: 'ACTIVE',
    issue_date: '27-08-2025',
    expiry_date: '2036-08-08',
    academic_score: 100.0,
  },
  {
    id: 'a0000000-0000-0000-0000-000000000001',
    admission_id: 'GHOST-2026-8801',
    full_name: 'Operative Alex Mercer',
    email: 'alex.mercer@ghost-academy.edu',
    personal_phone: '+1 (555) 019-2834',
    guardian_phone: '+1 (555) 987-6543',
    photo_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    department: 'Department of Neural Systems & AI',
    track_code: 'AI_ML',
    course_id: 'c0000000-0000-0000-0000-000000000001',
    id_card_token: 'CR80-GHOST-2026-8801-SIG-9901',
    clearance_level: 'LEVEL_3_OPERATIVE',
    status: 'ACTIVE',
    issue_date: '2026-08-01',
    expiry_date: '2028-08-01',
    academic_score: 98.75,
  },
  {
    id: 'a0000000-0000-0000-0000-000000000002',
    admission_id: 'GHOST-2026-9902',
    full_name: 'Operative Sarah Connor',
    email: 'sarah.connor@ghost-academy.edu',
    personal_phone: '+1 (555) 012-3456',
    guardian_phone: '+1 (555) 654-3210',
    photo_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400',
    department: 'Department of Zero-Trust Cyber Security',
    track_code: 'CYBER_SEC',
    course_id: 'c0000000-0000-0000-0000-000000000002',
    id_card_token: 'CR80-GHOST-2026-9902-SIG-8802',
    clearance_level: 'LEVEL_3_OPERATIVE',
    status: 'ACTIVE',
    issue_date: '2026-08-02',
    expiry_date: '2028-08-02',
    academic_score: 96.50,
  },
];

// Pre-loaded Faculty Store
export let FACULTY_DB = [
  {
    id: 'f0000000-0000-0000-0000-000000000001',
    faculty_id: 'FAC-CS-101',
    full_name: 'Prof. Sunil Saren (Academic Dean)',
    email: 'sunil.saren@ghost-academy.edu',
    department: 'Department of Neural Systems & AI',
    assigned_course_id: 'c0000000-0000-0000-0000-000000000001',
    role: 'FACULTY',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    status: 'ACTIVE',
  },
  {
    id: 'f0000000-0000-0000-0000-000000000002',
    faculty_id: 'FAC-SEC-202',
    full_name: 'Prof. Marcus Brody',
    email: 'marcus.brody@ghost-academy.edu',
    department: 'Department of Zero-Trust Cyber Security',
    assigned_course_id: 'c0000000-0000-0000-0000-000000000002',
    role: 'FACULTY',
    avatar_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400',
    status: 'ACTIVE',
  },
];

// Recorded Lectures Vault (Faculty Scoped)
export let RECORDED_LECTURES_DB = [
  {
    id: 'lec-1',
    faculty_id: 'FAC-CS-101',
    course_id: 'c0000000-0000-0000-0000-000000000001',
    title: 'Transformer KV Cache Memory Allocation & RoPE Derivation',
    video_url: '/api/media/stream?videoId=vid_kv_cache',
    duration: '45 mins',
    scheduled_date: '2026-08-08',
    status: 'PUBLISHED',
  },
  {
    id: 'lec-2',
    faculty_id: 'FAC-CS-101',
    course_id: 'c0000000-0000-0000-0000-000000000001',
    title: 'Multi-Agent Orchestration & Tool Calling Vectors',
    video_url: '/api/media/stream?videoId=vid_agentic',
    duration: '60 mins',
    scheduled_date: '2026-08-10',
    status: 'SCHEDULED',
  },
  {
    id: 'lec-3',
    faculty_id: 'FAC-SEC-202',
    course_id: 'c0000000-0000-0000-0000-000000000002',
    title: 'eBPF Ring Buffer Kernel Interception Protocols',
    video_url: '/api/media/stream?videoId=vid_ebpf',
    duration: '50 mins',
    scheduled_date: '2026-08-09',
    status: 'PUBLISHED',
  },
];

// Student Submissions Vault (Faculty Scoped)
export let SUBMISSIONS_DB = [
  {
    id: 'sub-101',
    course_id: 'c0000000-0000-0000-0000-000000000001',
    student_id: 'a0000000-0000-0000-0000-000000000001',
    student_name: 'Operative Alex Mercer',
    admission_id: 'GHOST-2026-8801',
    assignment_title: 'Lab 1: KV Cache Tensor Projections in PyTorch',
    submission_text: `def allocate_kv_cache(head_dim, max_seq_len, num_heads):\n    return torch.zeros((1, num_heads, max_seq_len, head_dim))\n# Memory-aligned buffer allocated`,
    submitted_at: '2026-08-08 14:30',
    tab_switch_violations: 0,
    score: 98,
    ai_feedback: 'Optimal memory alignment. zero tab-switch anomalies detected. Full credit granted.',
    graded_by: 'FAC-CS-101',
  },
  {
    id: 'sub-102',
    course_id: 'c0000000-0000-0000-0000-000000000002',
    student_id: 'a0000000-0000-0000-0000-000000000002',
    student_name: 'Operative Sarah Connor',
    admission_id: 'GHOST-2026-9902',
    assignment_title: 'Lab 1: eBPF Probe Hooking for Syscall Filtering',
    submission_text: `SEC("tracepoint/syscalls/sys_enter_execve")\nint trace_execve(struct trace_event_raw_sys_enter* ctx) {\n    bpf_trace_printk("Syscall detected");\n    return 0;\n}`,
    submitted_at: '2026-08-08 16:45',
    tab_switch_violations: 1,
    score: 92,
    ai_feedback: 'Kernel tracepoint attached cleanly. 1 tab switch logged.',
    graded_by: 'FAC-SEC-202',
  },
];

// Faculty Applications Pending Queue
export let FACULTY_APPLICATIONS_DB: Array<{
  id: string;
  fullName: string;
  email: string;
  qualification: string;
  resumeUrl: string;
  photoUrl: string;
  examScore: number;
  examReport: string;
  streamType: string;
  customCourseName?: string;
  customCourseDuration?: string;
  customCourseDescription?: string;
  token: string;
  status: string;
}> = [];

// Data Access Helpers
export async function getActiveCourses() {
  try {
    const { data, error } = await supabase.from('courses').select('*').eq('status', 'active');
    if (!error && data && data.length > 0) {
      return data;
    }
  } catch (err) {
    console.warn('Supabase courses query fallback to active store:', err);
  }
  return COURSES_DB.filter((c) => c.status === 'active');
}

export async function addCourse(courseObj: any) {
  const newCourse = {
    id: courseObj.id || `c${Date.now()}`,
    course_code: courseObj.course_code || `CS-CUSTOM-${Math.floor(100 + Math.random() * 899)}`,
    track_code: courseObj.track_code || 'SPECIALIZED',
    title: courseObj.title,
    duration: courseObj.duration || '12 Weeks (3M)',
    duration_weeks: courseObj.duration_weeks || 12,
    total_hours: courseObj.total_hours || 60,
    description: courseObj.description || 'Custom institutional curriculum.',
    assigned_faculty_id: courseObj.assigned_faculty_id || null,
    created_by: courseObj.created_by || 'FACULTY_GODFATHER_COMMISSION',
    google_meet_url: courseObj.google_meet_url || 'https://meet.google.com/ghost-lms-class',
    status: 'active',
    modules: courseObj.modules || [],
  };

  COURSES_DB.push(newCourse);

  try {
    await supabase.from('courses').insert([newCourse]);
  } catch (err) {
    console.warn('Supabase course insert sync:', err);
  }

  return newCourse;
}

export async function registerStudentInDB(studentObj: any) {
  const newStudent = {
    id: studentObj.id || `a${Date.now()}`,
    admission_id: studentObj.admission_id || `GHOST-2026-${Math.floor(8000 + Math.random() * 1999)}`,
    full_name: studentObj.full_name,
    email: studentObj.email,
    personal_phone: studentObj.personal_phone,
    guardian_phone: studentObj.guardian_phone,
    photo_url: studentObj.photo_url || studentObj.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    department: studentObj.department || 'Department of Neural Systems & AI',
    track_code: studentObj.track_code || 'AI_ML',
    course_id: studentObj.course_id || null,
    id_card_token: studentObj.id_card_token || `CR80-${studentObj.admission_id || 'GHOST-2026'}-TOKEN-${Math.floor(1000 + Math.random() * 8999)}`,
    clearance_level: 'LEVEL_3_OPERATIVE',
    status: 'ACTIVE',
    issue_date: new Date().toISOString().split('T')[0],
    expiry_date: new Date(Date.now() + 63072000000).toISOString().split('T')[0],
    academic_score: 100.0,
  };

  STUDENTS_DB.push(newStudent);

  try {
    await supabase.from('students').insert([newStudent]);
  } catch (err) {
    console.warn('Supabase student insert sync:', err);
  }

  return newStudent;
}

export async function findStudentByIdCardOrToken(tokenOrId: string) {
  const queryToken = (tokenOrId || '').trim().toUpperCase();

  try {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .or(`id_card_token.eq.${queryToken},admission_id.eq.${queryToken}`);
    if (!error && data && data.length > 0) {
      return data[0];
    }
  } catch (err) {
    console.warn('Supabase student query fallback:', err);
  }

  // Fallback search in memory DB
  const found = STUDENTS_DB.find(
    (s) =>
      s.id_card_token.toUpperCase() === queryToken ||
      s.admission_id.toUpperCase() === queryToken ||
      s.email.toUpperCase() === queryToken ||
      queryToken.includes(s.admission_id.toUpperCase())
  );

  return found || null;
}
