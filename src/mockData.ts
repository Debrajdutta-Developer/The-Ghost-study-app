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

export const MOCK_FACULTY: Faculty[] = [
  {
    id: 'f0000000-0000-0000-0000-000000000001',
    facultyId: 'FAC-CS-101',
    fullName: 'Dr. Victor Vance (Sir)',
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

export const MOCK_CERTIFICATE: Certificate = {
  certificateId: 'GHOST-CERT-8801-2026',
  studentId: 'a0000000-0000-0000-0000-000000000001',
  studentName: 'Operative Alex Mercer',
  trackTitle: 'Master of Artificial Intelligence & Neural Architectures',
  durationMonths: 6,
  totalScore: 98.75,
  godfatherSignatureHash: 'GODFATHER_SIG_RSA4096_VALIDATED',
  sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  issueDate: 'August 8, 2026',
  verificationStatus: 'OFFICIALLY ISSUED & VERIFIED BY THE GHOST ACADEMIC REGISTRY',
};
