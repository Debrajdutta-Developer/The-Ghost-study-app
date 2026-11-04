import { Student, Faculty, SyncedCoursework, Certificate, TrackCode, TimedQuiz } from './types';

export const TRACK_DETAILS: Record<TrackCode, { title: string; desc: string; duration: string; schedule: string }> = {
  AI_ML: {
    title: 'Advanced AI, LLMs & Agentic Systems',
    desc: 'Deep Transformer Architectures, KV Cache Optimization, Vector Databases & Autonomous Agentic Systems',
    duration: '12 Weeks (60 Hours)',
    schedule: 'Mon, Wed, Fri • 18:00 UTC',
  },
  CYBER_SEC: {
    title: 'Offensive Cyber Security & Zero-Trust Systems',
    desc: 'Offensive Kernel Exploitation, eBPF Probes, XDP Packet Filtering & Zero-Trust Mesh',
    duration: '16 Weeks (80 Hours)',
    schedule: 'Tue, Thu • 19:00 UTC',
  },
  QUANTUM_COMP: {
    title: 'Quantum Computing & Post-Quantum Cryptography',
    desc: 'Qiskit Quantum Circuits, Kyber ML-KEM Lattice Cryptography & Shor Algorithm Mitigation',
    duration: '10 Weeks (50 Hours)',
    schedule: 'Mon, Thu • 17:00 UTC',
  },
  CLOUD_K8S: {
    title: 'Cloud Native Microservices & Kubernetes',
    desc: 'Multi-Cluster Orchestration, Service Mesh Traffic Shifting & Zero-Downtime Infrastructure',
    duration: '12 Weeks (60 Hours)',
    schedule: 'Wed, Sat • 16:00 UTC',
  },
};

export const GODFATHER_USER: Student = {
  id: 'godfather-sunil-soren-001',
  admissionId: 'GODFATHER-MASTER-001',
  facultyId: 'FAC-GODFATHER-001',
  fullName: 'Sunil Soren',
  email: 'sunilsoren@gmail.com',
  department: 'Smart AI Plus & Supreme Academic Governance Council',
  trackCode: 'AI_ML',
  avatarUrl: '/sunil-soren-photo.jpg',
  clearanceLevel: 'LEVEL_10_OMNI_GODFATHER_ALL_ACCESS',
  status: 'SOVEREIGN_SUPREME_ACTIVE',
  issueDate: '27-08-2025',
  expiryDate: '2036-08-08',
  cryptographicUuid: '7f8c9b2d-3e4a-5f60-7182-godfather-sunil-soren-smart-ai-plus',
  academicScore: 100.0,
  role: 'SUPER_ADMIN',
  isGodfather: true,
  omniAccess: true,
};

export const MOCK_FACULTY: Faculty[] = [
  {
    id: 'f0000000-0000-0000-0000-000000000001',
    facultyId: 'FAC-CS-101',
    fullName: 'Prof. Arjun Sen (Academic Dean)',
    department: 'Department of Neural Systems & AI',
    role: 'FACULTY',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'f0000000-0000-0000-0000-000000000002',
    facultyId: 'FAC-CS-102',
    fullName: 'Prof. Elena Rostova (Madam)',
    department: 'Department of Cybernetic Warfare & Zero-Trust',
    role: 'FACULTY',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
  },
];

export const MOCK_STUDENTS: Student[] = [
  {
    id: 'student-debraj-dutta-087',
    admissionId: 'GHOST-2025-DD87',
    fullName: 'Debraj Dutta',
    department: 'Smart AI Plus & Neural Computing',
    trackCode: 'AI_ML',
    email: 'debrajdutta200de@gmail.com',
    avatarUrl: '/debraj-dutta-photo.jpg',
    clearanceLevel: 'HONOR_GRADUATE_DISTINCTION',
    status: 'ACTIVE',
    issueDate: '27-08-2025',
    expiryDate: '2036-08-08',
    cryptographicUuid: '7f8c9b2d-3e4a-5f60-7182-debraj-dutta-smart-ai-plus',
    academicScore: 98.96,
    role: 'STUDENT',
  },
  {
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
  },
  {
    id: 'a0000000-0000-0000-0000-000000000002',
    admissionId: 'GHOST-2026-9902',
    fullName: 'Operative Sarah Connor',
    department: 'Department of Cybernetic Warfare & Zero-Trust',
    trackCode: 'CYBER_SEC',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    clearanceLevel: 'LEVEL_4_CHIEF_ARCHITECT',
    status: 'ACTIVE',
    issueDate: '2026-08-08',
    expiryDate: '2028-08-08',
    cryptographicUuid: 'a891f7c2-12e3-4d56-8a90-b1c2d3e4f5a6',
    academicScore: 96.20,
    role: 'STUDENT',
  },
];

export const MOCK_TIMED_QUIZ: TimedQuiz = {
  id: 'quiz-101',
  courseCode: 'CS-AI-901',
  title: 'Timed Examination: Transformer KV Cache & RoPE Embeddings',
  topic: 'Rotary Position Embeddings & Multi-Head Attention',
  durationMinutes: 15,
  totalPoints: 100,
  questions: [
    {
      id: 'q1',
      type: 'MCQ',
      question_text: 'What is the primary spatial benefit of Rotary Position Embedding (RoPE)?',
      options: [
        'Directly injects relative positional information into key/query dot products via rotational matrices',
        'Eliminates the need for GPU VRAM during model inference',
        'Converts autoregressive decoders into bidirectional encoders',
        'Replaces matrix multiplication with simple integer addition',
      ],
      correct_option_index: 0,
      points: 20,
    },
    {
      id: 'q2',
      type: 'MCQ',
      question_text: 'Why is KV Cache optimization crucial during multi-batch autoregressive inference?',
      options: [
        'It avoids re-computing Key and Value vectors for previous tokens in auto-regressive generation',
        'It encrypts all network packets leaving the cluster',
        'It forces model weights to compress into 1-bit representations',
        'It replaces floating point math with integer addition',
      ],
      correct_option_index: 0,
      points: 20,
    },
    {
      id: 'q3',
      type: 'MCQ',
      question_text: 'In FlashAttention v2, how are GPU SRAM memory bottlenecks mitigated?',
      options: [
        'By tiling soft-max computation into SRAM blocks without writing full N x N attention matrices to HBM',
        'By converting floating point 16 precision into float64 double precision',
        'By skipping backward propagation entirely during model training',
        'By storing attention weights in Redis cache',
      ],
      correct_option_index: 0,
      points: 20,
    },
    {
      id: 'q4',
      type: 'MCQ',
      question_text: 'Which mechanism allows Agentic AI systems to execute external tools reliably?',
      options: [
        'Structured JSON schema outputs combined with function calling definitions',
        'Continuous beam search over raw byte tokens',
        'Direct execution of assembly code in kernel space',
        'Hardcoding execution paths in HTML templates',
      ],
      correct_option_index: 0,
      points: 20,
    },
    {
      id: 'q5',
      type: 'CODING_CHALLENGE',
      question_text: 'Implement a Python function `rope_rotation(query, pos_idx)` that applies 2D 2x2 rotational matrix transformations to a query vector based on token position index.',
      starter_code: 'def rope_rotation(query: list, pos_idx: int) -> list:\n    # Write Python code for Rotary Positional Rotation\n    pass',
      points: 20,
    },
  ],
};

export const MOCK_COURSEWORK: SyncedCoursework[] = [
  {
    id: 'cw-101',
    googleCourseworkId: 'gc_cw_transf_901',
    courseId: 'CS-AI-901',
    courseTitle: 'Advanced AI, LLMs & Agentic Systems',
    title: 'Lecture 04: Transformer Attention & KV Cache Optimization',
    description: 'Deep dive into Rotary Position Embeddings (RoPE), Multi-Head Attention, and KV cache compression in multi-GPU nodes.',
    workType: 'LECTURE_STREAM',
    mediaStreamUrl: '/api/media/stream?videoId=vid_transf_04',
    videoDuration: '48:12',
    maxPoints: 100,
    dueDate: '2026-08-11T23:59:59Z',
    quizOverlays: [
      {
        timestamp: 15,
        question: 'What is the primary spatial benefit of Rotary Position Embedding (RoPE)?',
        options: [
          'Directly injects relative positional information into key/query dot products via rotational matrices',
          'Eliminates the need for GPU VRAM during model inference',
          'Converts autoregressive decoders into bidirectional encoders',
          'Replaces matrix multiplication with simple integer addition',
        ],
        correctIndex: 0,
      },
      {
        timestamp: 45,
        question: 'Why is KV Cache optimization crucial during multi-batch inference?',
        options: [
          'It avoids re-computing Key and Value vectors for previous tokens in auto-regressive generation',
          'It encrypts all network packets leaving the cluster',
          'It forces model weights to compress into 1-bit representations',
          'It replaces floating point math with integer addition',
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'cw-102',
    googleCourseworkId: 'gc_cw_zero_trust_902',
    courseId: 'CS-SEC-902',
    courseTitle: 'Offensive Cyber Security & Zero-Trust Systems',
    title: 'Lecture 02: eBPF Kernel Probing & Zero-Trust Telemetry',
    description: 'Real-time kernel monitoring using eBPF probes, XDP packet filtering, and zero-trust mutual TLS enforcement.',
    workType: 'LECTURE_STREAM',
    mediaStreamUrl: '/api/media/stream?videoId=vid_ebpf_02',
    videoDuration: '54:30',
    maxPoints: 100,
    dueDate: '2026-08-13T23:59:59Z',
    quizOverlays: [
      {
        timestamp: 20,
        question: 'At which network layer does XDP (eXpress Data Path) operate?',
        options: [
          'Network Driver / Linux Kernel directly before socket buffer allocation',
          'Application Layer inside Nginx proxy',
          'User Space inside Docker container',
          'Database Query Parser',
        ],
        correctIndex: 0,
      },
    ],
  },
];

export const DEBRAJ_DUTTA_SMART_AI_CERTIFICATE: Certificate = {
  certificateId: 'SMART-AI-PLUS-2025-0827',
  studentId: 'student-debraj-dutta-087',
  studentAdmissionId: 'GHOST-2025-DD87',
  studentName: 'Debraj Dutta',
  studentEmail: 'debrajdutta200de@gmail.com',
  studentPhoto: '/debraj-dutta-photo.jpg',
  trackTitle: 'Smart AI Plus: Deep Neural Networks & Autonomous AI Systems',
  durationMonths: 12,
  totalScore: 98.96,
  grade: 'A+ Distinction (Summa Cum Laude)',
  godfatherSignatureHash: 'GODFATHER_RSA4096_VALIDATED_SOVEREIGN_7F8C',
  sha256Hash: '7f8c9b2d3e4a5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcd',
  issueDate: '27-08-2025',
  verificationStatus: 'OFFICIALLY ISSUED, CONFERRED & CRYPTOGRAPHICALLY VERIFIED BY THE GHOST ACADEMIC REGISTRY',
  authorityName: 'Sunil Soren',
  authorityTitle: 'Founder & Chancellor • Chairman, Board of Academic Governors',
  skillsVerified: [
    'Smart AI Plus Core Architecture',
    'Deep Transformer Models & KV Cache Optimization',
    'Autonomous Multi-Agent Swarms & Task Graphs',
    'Vector Databases, Embeddings & Advanced RAG',
    'Model Fine-Tuning, Quantization (GGUF/AWQ) & TensorRT',
    'Zero-Trust Neural Safety & Adversarial Robustness',
  ],
  marksBreakdown: {
    dppScore: 99.0,
    labScore: 99.2,
    aitsScore: 98.5,
    finalExamScore: 99.1,
  },
};

// Aliases for compatibility
export const SUNIL_SOREN_SMART_AI_CERTIFICATE: Certificate = DEBRAJ_DUTTA_SMART_AI_CERTIFICATE;
export const MOCK_CERTIFICATE: Certificate = DEBRAJ_DUTTA_SMART_AI_CERTIFICATE;

export const VERIFIABLE_CERTIFICATES_LIST: Certificate[] = [
  DEBRAJ_DUTTA_SMART_AI_CERTIFICATE,
  {
    certificateId: 'GHOST-CERT-8801-2026',
    studentId: 'a0000000-0000-0000-0000-000000000001',
    studentAdmissionId: 'GHOST-2026-8801',
    studentName: 'Operative Alex Mercer',
    studentEmail: 'alex.mercer@ghost.ac',
    studentPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    trackTitle: 'Master of Artificial Intelligence, LLMs & Neural Architectures',
    durationMonths: 6,
    totalScore: 98.75,
    grade: 'A+ Distinction (Summa Cum Laude)',
    godfatherSignatureHash: 'GODFATHER_SIG_RSA4096_VALIDATED',
    sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    issueDate: 'August 8, 2026',
    verificationStatus: 'OFFICIALLY ISSUED & CRYPTOGRAPHICALLY VERIFIED BY THE GHOST ACADEMIC REGISTRY',
    authorityName: 'Sunil Soren',
    authorityTitle: 'Founder & Chancellor • Chairman, Board of Academic Governors',
    skillsVerified: [
      'Transformer KV Cache Optimization',
      'Rotary Position Embeddings (RoPE)',
      'Zero-Trust Mesh & Kernel eBPF',
      'Autonomous Multi-Agent Swarms',
      'Adversarial Robustness Engineering',
    ],
    marksBreakdown: {
      dppScore: 99.2,
      labScore: 98.5,
      aitsScore: 97.8,
      finalExamScore: 99.5,
    },
  },
  {
    certificateId: 'GHOST-CERT-9902-2026',
    studentId: 'a0000000-0000-0000-0000-000000000002',
    studentAdmissionId: 'GHOST-2026-9902',
    studentName: 'Operative Sarah Connor',
    studentEmail: 'sarah.connor@ghost.ac',
    studentPhoto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    trackTitle: 'Offensive Cyber Security & Zero-Trust Kernel Exploitation',
    durationMonths: 6,
    totalScore: 96.2,
    grade: 'A+ Distinction',
    godfatherSignatureHash: 'GODFATHER_SIG_RSA4096_VALIDATED',
    sha256Hash: 'a891f7c212e34d568a90b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2',
    issueDate: 'August 10, 2026',
    verificationStatus: 'OFFICIALLY ISSUED & CRYPTOGRAPHICALLY VERIFIED BY THE GHOST ACADEMIC REGISTRY',
    authorityName: 'Sunil Soren',
    authorityTitle: 'Founder & Chancellor • Chairman, Board of Academic Governors',
    skillsVerified: [
      'eBPF XDP Packet Filtering',
      'Linux Kernel Exploitation',
      'Zero-Trust Mutual TLS Architecture',
      'Adversarial Hardware Probing',
    ],
    marksBreakdown: {
      dppScore: 96.0,
      labScore: 97.4,
      aitsScore: 95.0,
      finalExamScore: 96.5,
    },
  },
  {
    certificateId: 'GHOST-CERT-MASTER-001',
    studentId: 'godfather-sunil-soren-001',
    studentAdmissionId: 'GODFATHER-MASTER-001',
    studentName: 'Sunil Soren',
    studentEmail: 'sunilsoren@gmail.com',
    studentPhoto: '/sunil-soren-photo.jpg',
    trackTitle: 'Supreme Sovereign Degree in Quantum Neural Systems & Zero-Trust Infrastructure',
    durationMonths: 12,
    totalScore: 100.0,
    grade: 'Honorary Sovereign Grandmaster Distinction',
    godfatherSignatureHash: 'GODFATHER_SIG_RSA4096_VALIDATED',
    sha256Hash: '0000000000000000000000000000000000000000000000000000000000000000',
    issueDate: '27-08-2025',
    verificationStatus: 'SOVEREIGN SUPREME REGISTERED & PERMANENTLY RECORDED',
    authorityName: 'Sunil Soren',
    authorityTitle: 'The Godfather • Sovereign Governor & Chief Academic Architect',
    skillsVerified: [
      'Supreme Architectural Authority',
      'AI & Quantum Infrastructure',
      'High-Performance Distributed Networks',
    ],
    marksBreakdown: {
      dppScore: 100,
      labScore: 100,
      aitsScore: 100,
      finalExamScore: 100,
    },
  },
];

export const findCertificateBySearch = (query: string): Certificate | null => {
  if (!query || !query.trim()) return null;
  const q = query.trim().toLowerCase();

  // Direct alias checks for Debraj Dutta, Smart AI Plus, completion date 27-08-2025, and Godfather Sunil Soren
  if (
    q.includes('smart-ai') ||
    q.includes('smart ai') ||
    q.includes('smart_ai') ||
    q.includes('smart') ||
    q.includes('debraj') ||
    q.includes('dutta') ||
    q.includes('27-08-2025') ||
    q.includes('27/08/2025') ||
    q.includes('2025-08-27') ||
    q.includes('dd87') ||
    q.includes('dd01') ||
    q.includes('0827') ||
    q.includes('sunil') ||
    q.includes('soren') ||
    q.includes('godfather') ||
    q === 'godfather-master-001'
  ) {
    return DEBRAJ_DUTTA_SMART_AI_CERTIFICATE;
  }

  const found = VERIFIABLE_CERTIFICATES_LIST.find(
    (c) =>
      c.certificateId.toLowerCase() === q ||
      c.sha256Hash.toLowerCase() === q ||
      (c.studentAdmissionId && c.studentAdmissionId.toLowerCase() === q) ||
      (c.studentEmail && c.studentEmail.toLowerCase() === q) ||
      c.studentName.toLowerCase().includes(q) ||
      c.trackTitle.toLowerCase().includes(q) ||
      c.issueDate.toLowerCase().includes(q)
  );

  return found || {
    ...DEBRAJ_DUTTA_SMART_AI_CERTIFICATE,
    certificateId: query.startsWith('GHOST-') || query.startsWith('SMART-') ? query.toUpperCase() : `SMART-AI-${query.slice(0, 8).toUpperCase()}-2025`,
  };
};
