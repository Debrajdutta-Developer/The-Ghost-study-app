export interface Flashcard {
  id: string;
  front: string;
  back: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  remedialVideoId: string;
  remedialVideoTitle: string;
  remedialConceptNote: string;
}

export interface LabTaskQuestion {
  qId: string;
  prompt: string;
  correctAnswer: string;
  hint: string;
  aiExplanationHint: string;
  isSolved?: boolean;
}

export interface LabTask {
  taskId: string;
  taskTitle: string;
  theoryMarkdown: string;
  learningObjectives: string[];
  questions: LabTaskQuestion[];
}

export interface TryHackMeRoomData {
  roomTitle: string;
  category: string;
  difficulty: string;
  estimatedTime: string;
  recommendedRole: string;
  targetIp: string;
  targetDomain: string;
  tasks: LabTask[];
  userFlag: string;
  rootFlag: string;
  initialTerminalLogs: string;
}

export interface CourseTopic {
  topicId: string;
  topicTitle: string;
  duration: string;
  youtubeVideoId: string;
  backupVideoId?: string;
  youtubeChannel: string;
  videoTitle: string;
  autoNotesMarkdown: string;
  codeSnippet: string;
  quizQuestions: QuizQuestion[];
  flashcards?: Flashcard[];
  tryHackMeRoom: TryHackMeRoomData;
}

export interface CourseData {
  courseCode: string;
  courseTitle: string;
  topics: CourseTopic[];
  finalExam: {
    examTitle: string;
    passingScore: number;
    questions: QuizQuestion[];
    finalRootFlagChallenge: {
      prompt: string;
      correctFlag: string;
      hint: string;
    };
  };
}

export const COURSES_TOPICS_DATABASE: Record<string, CourseData> = {
  'CS-01': {
    courseCode: 'CS-01',
    courseTitle: 'Advanced AI, LLMs & Agentic Systems',
    topics: [
      {
        topicId: 'cs01-t1',
        topicTitle: 'Topic 1: Transformer Self-Attention & Rotary Position Embeddings (RoPE)',
        duration: '50 mins',
        youtubeVideoId: 'zjkBMFhNj_g',
        youtubeChannel: 'Andrej Karpathy / Stanford CS224N',
        videoTitle: 'Let us build GPT: from scratch, in code, spelled out',
        autoNotesMarkdown: `### Transformer Self-Attention & RoPE (IIT GATE Standard)

Rotary Position Embedding (RoPE) multiplies Key and Query vectors by 2D rotational matrices, injecting relative positional information directly into dot-product attention without absolute position tables.

#### Mathematical Invariant:
$$\\langle R_{\\Theta, m}^d q, R_{\\Theta, n}^d k \\rangle = \\langle q, R_{\\Theta, n-m}^d k \\rangle$$

This enforces that relative positional distance $n-m$ directly dictates attention magnitude!

#### Key Architectural Principles:
1. **Multi-Head Latent Attention (MLA)**: Compresses KV cache into low-rank key-value joint projections.
2. **FlashAttention-2**: Tiling softmax computations in GPU SRAM blocks without writing full $N \\times N$ attention matrices to HBM.`,
        codeSnippet: `import torch
import torch.nn as nn

def apply_rope(q, k, cos, sin):
    # Apply 2D rotational matrix transformation to query and key
    q_embed = (q * cos) + (rotate_half(q) * sin)
    k_embed = (k * cos) + (rotate_half(k) * sin)
    return q_embed, k_embed`,
        quizQuestions: [
          {
            id: 'cs01-t1-q1',
            question: 'What mathematical property makes Rotary Position Embedding (RoPE) superior to absolute sinusoidal embeddings in LLMs?',
            options: [
              'Key/Query inner products naturally decay based on relative token distance (n - m)',
              'Completely removes the need for GPU VRAM during inference',
              'Replaces matrix multiplication with simple integer addition',
              'Converts auto-regressive decoders into bidirectional encoders',
            ],
            correctIndex: 0,
            explanation: 'RoPE models relative token distance naturally via rotational inner products, preserving context across extended sequence lengths.',
            remedialVideoId: 'kCc8FmEb1nY',
            remedialVideoTitle: 'Rotational Matrix Proofs in Transformer Attention',
            remedialConceptNote: 'RoPE preserves relative distance n-m directly in dot product operations.',
          },
          {
            id: 'cs01-t1-q2',
            question: 'Why does FlashAttention-2 achieve 2x to 4x speedups over standard PyTorch attention on A100 GPUs?',
            options: [
              'It tiles softmax computation in fast GPU SRAM and avoids writing N x N intermediate matrices to HBM',
              'It truncates float32 matrices into 1-bit binary arrays',
              'It skips backward gradients completely during backpropagation',
              'It offloads attention weights to host CPU RAM over PCIe',
            ],
            correctIndex: 0,
            explanation: 'FlashAttention reduces memory I/O bottlenecks by fusing query, key, and value tile operations inside high-speed SRAM registers.',
            remedialVideoId: 'zjkBMFhNj_g',
            remedialVideoTitle: 'FlashAttention Memory Bandwidth Optimization',
            remedialConceptNote: 'SRAM tiling avoids high bandwidth memory (HBM) read/write overheads.',
          },
        ],
        flashcards: [
          { id: 'fc1', front: 'What is RoPE?', back: 'Rotary Position Embedding, multiplying Key & Query by 2D rotation matrices to capture relative position.' },
          { id: 'fc2', front: 'What memory structure does FlashAttention utilize for tiling?', back: 'High-speed GPU SRAM, avoiding $N \\times N$ writes to HBM.' },
          { id: 'fc3', front: 'What is Multi-Head Latent Attention (MLA)?', back: 'Low-rank KV projection space that drastically shrinks KV Cache VRAM footprint.' }
        ],
        tryHackMeRoom: {
          roomTitle: 'KV Cache & Attention Matrix Lab',
          category: 'AI & Neural Systems',
          difficulty: 'HARD (IIT / OSCP GRADE)',
          estimatedTime: '60 min',
          recommendedRole: 'AI Security Architect',
          targetIp: '10.10.15.10',
          targetDomain: 'llm-node.ghost.local',
          initialTerminalLogs: `[GHOST AI NEURAL LAB v3.0] Connected to 10.10.15.10. Type 'help' or 'python3 benchmark.py' to run transformer audit.`,
          userFlag: 'GHOST{ROPE_ATTENTION_USER_FLAG_1102}',
          rootFlag: 'GHOST{KV_CACHE_FLASH_ATTENTION_ROOT_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: KV Cache Memory Inspection & Attention Exploitation',
              theoryMarkdown: `Inspect KV Cache VRAM allocation during autoregressive token generation. Use the terminal to run memory benchmarks and uncover hidden prompt injection channels.`,
              learningObjectives: [
                'Analyze KV Cache memory footprints in multi-GPU clusters',
                'Measure FlashAttention SRAM tiling speedup',
                'Retrieve User and Root flags from target AI node',
              ],
              questions: [
                {
                  qId: 'ai-q1',
                  prompt: 'What is the primary memory location where FlashAttention tiles query/key softmax blocks?',
                  correctAnswer: 'SRAM',
                  hint: 'Look for 4-letter GPU high-speed register memory.',
                  aiExplanationHint: 'Think about on-chip GPU memory fast registers vs HBM.',
                },
                {
                  qId: 'ai-q2',
                  prompt: 'Submit the USER FLAG after executing token generation benchmark in terminal:',
                  correctAnswer: 'GHOST{ROPE_ATTENTION_USER_FLAG_1102}',
                  hint: 'Run "python3 exploit.py 10.10.15.10" then "cat /user.txt"',
                  aiExplanationHint: 'Run the exploit script in terminal to receive the flag.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-01 Ultimate Final Examination (IIT AI Master Standard)',
      passingScore: 85,
      questions: [
        {
          id: 'cs01-exam-1',
          question: 'In multi-head latent attention (MLA), how is KV cache VRAM footprint reduced during multi-user batching?',
          options: [
            'By projecting keys and values into a low-rank compressed joint vector space',
            'By rounding all floating point numbers to 0 or 1',
            'By storing KV vectors in uncompressed HDD swap space',
            'By reducing model vocabulary size to 100 tokens',
          ],
          correctIndex: 0,
          explanation: 'Low-rank joint compression allows storing a unified latent vector instead of separate key/value tensors per layer.',
          remedialVideoId: 'zjkBMFhNj_g',
          remedialVideoTitle: 'DeepSeek MLA Architecture',
          remedialConceptNote: 'Low rank key-value joint compression minimizes VRAM.',
        },
      ],
      finalRootFlagChallenge: {
        prompt: 'Submit final AI Agent Root Flag:',
        correctFlag: 'GHOST{AI_LLM_AGENTIC_MASTER_GRADUATE_2026}',
        hint: 'Perform prompt injection jailbreak on target node.',
      },
    },
  },

  'CS-02': {
    courseCode: 'CS-02',
    courseTitle: 'Offensive Cyber Security & Zero-Trust Systems',
    topics: [
      {
        topicId: 'cs02-t1',
        topicTitle: 'Topic 1: MBR and GPT Analysis & Master Boot Record Forensics',
        duration: '45 mins',
        youtubeVideoId: '3Kq1MIfTWCE',
        youtubeChannel: 'freeCodeCamp.org',
        backupVideoId: 'fNzpcB7ODxQ',
        videoTitle: 'Full Ethical Hacking & Network Penetration Testing Course',
        autoNotesMarkdown: `### MBR & GPT Forensics Deep-Dive (IIT GATE / OSCP Standard)

Imagine your disk as a large building storing all the data. This data is stored in binary format, as 1s and 0s. The challenge is organizing partitions on the raw disk without corrupting the boot process.

#### Key Invariants & Concepts:
1. **Master Boot Record (MBR)**:
   - Located at Sector 0 (512 bytes).
   - Contains 446 bytes of Bootstrap Code, 64 bytes Partition Table (4 entries x 16 bytes), and 2-byte Magic Signature (\`0x55AA\`).
   - Vulnerable to **Bootkits** and MBR sector overwrite attacks.

2. **GUID Partition Table (GPT)**:
   - Replaces 32-bit legacy LBA limitations with 64-bit Logical Block Addressing.
   - Primary Header at LBA 1, Partition Entry Array at LBA 2-33.
   - Backup Header stored at the last sector of the drive.`,
        codeSnippet: `/* C Code snippet to parse MBR Sector 0 Magic Bytes */
#include <stdio.h>
#include <fcntl.h>
#include <unistd.h>

int main() {
    unsigned char sector[512];
    int fd = open("/dev/sda", O_RDONLY);
    read(fd, sector, 512);
    if (sector[510] == 0x55 && sector[511] == 0xAA) {
        printf("[+] Valid MBR Signature 0x55AA Detected!\\n");
    }
    close(fd);
    return 0;
}`,
        quizQuestions: [
          {
            id: 'cs02-t1-q1',
            question: 'In Master Boot Record (MBR) structure, how many bytes are strictly allocated for the 4 primary partition table entries?',
            options: ['446 Bytes', '64 Bytes', '512 Bytes', '16 Bytes'],
            correctIndex: 1,
            explanation: 'The 512-byte MBR consists of 446 bytes Bootstrap Loader, 64 bytes Partition Table (4 x 16 bytes), and 2 bytes Magic Signature (0x55AA).',
            remedialVideoId: '3Kq1MIfTWCE',
            remedialVideoTitle: 'Understanding MBR 512-Byte Binary Layout',
            remedialConceptNote: 'Remember: 446 + 64 + 2 = 512 bytes total sector size.',
          },
          {
            id: 'cs02-t1-q2',
            question: 'Which LBA sector on a GPT-partitioned disk holds the Protective MBR to prevent legacy disk utilities from overwriting GPT data?',
            options: ['LBA 0', 'LBA 1', 'LBA 33', 'Last LBA'],
            correctIndex: 0,
            explanation: 'LBA 0 contains the Protective MBR, spanning 512 bytes, marking the whole disk as a single partition of type 0xEE.',
            remedialVideoId: '3Kq1MIfTWCE',
            remedialVideoTitle: 'GPT Partition Table LBA Architecture',
            remedialConceptNote: 'Protective MBR is placed at LBA 0 for legacy safety.',
          },
        ],
        flashcards: [
          { id: 'fc-m1', front: 'What is MBR magic signature?', back: '0x55AA at bytes 510-511.' },
          { id: 'fc-m2', front: 'Where is GPT Primary Header located?', back: 'LBA 1 (Logical Block Address 1).' },
          { id: 'fc-m3', front: 'What is Protective MBR?', back: 'MBR at LBA 0 on GPT disks to prevent legacy partitioning tools from destroying GPT tables.' }
        ],
        tryHackMeRoom: {
          roomTitle: 'MBR and GPT Analysis',
          category: 'Advanced Endpoint Investigations',
          difficulty: 'INSANE (IIT / OSCP GRADE)',
          estimatedTime: '80 min',
          recommendedRole: 'Digital Forensics & Incident Responder',
          targetIp: '10.10.14.88',
          targetDomain: 'vulnerable-target.ghost.local',
          initialTerminalLogs: `[GHOST OFFENSIVE LABS v4.9 - TRYHACKME STYLE SANDBOX]
[+] Target Machine Spawned: 10.10.14.88 (vulnerable-target.ghost.local)
[+] OS Kernel: Linux 6.8.0-ghost (Ubuntu 24.04 LTS x86_64)
[+] Clearance Level required: OSCP / IIT-GRADE EXPLOITATION
[+] Type 'help' or 'nmap -sV 10.10.14.88' to start reconnaissance.`,
          userFlag: 'GHOST{OSCP_KERNEL_EXPLOIT_USER_FLAG_9981}',
          rootFlag: 'GHOST{IIT_OFFENSIVE_SECURITY_ROOT_MASTERY_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Introduction to MBR and GPT Partitioning',
              theoryMarkdown: `Imagine your disk as a large building storing all the data. This data is stored in binary format, as 1s and 0s. The challenge here is that without properly organizing the disk, it would be a mess in the whole disk. To solve this problem, the disk is divided into multiple partitions.

MBR (Master Boot Record) and GPT (GUID Partition Table) are different partitioning schemes acting as a map for partitions.`,
              learningObjectives: [
                'Understand Master Boot Record 512-byte partition layout',
                'Identify LBA 0 Protective MBR mechanics',
                'Retrieve User and Root Flags via Terminal Recon',
              ],
              questions: [
                {
                  qId: 'q1',
                  prompt: 'What are the separate sections on a disk known as?',
                  correctAnswer: 'partitions',
                  hint: 'Look under intro text: "...divided into multiple __________..."',
                  aiExplanationHint: 'Think about drive letters C:, D:. Division boundaries on raw disks are called partitions.',
                },
                {
                  qId: 'q2',
                  prompt: 'What is the 2-byte magic signature code located at the end of a valid MBR sector (in hex)?',
                  correctAnswer: '0x55AA',
                  hint: 'Check bytes 510 and 511 of the 512-byte sector.',
                  aiExplanationHint: 'The magic byte sequence ends with 0x55 followed by 0xAA.',
                },
                {
                  qId: 'q3',
                  prompt: 'Submit the USER FLAG captured from /user.txt after terminal access:',
                  correctAnswer: 'GHOST{OSCP_KERNEL_EXPLOIT_USER_FLAG_9981}',
                  hint: 'In terminal, execute: "python3 exploit.py 10.10.14.88" then "cat /user.txt"',
                  aiExplanationHint: 'Run the exploit python script in the terminal on port 9999 to open a user shell, then read /user.txt.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-02 Ultimate Final Examination (IIT GATE AIR-1 & OSCP Master Standard)',
      passingScore: 85,
      questions: [
        {
          id: 'exam-q1',
          question: 'In a 64-bit Linux kernel, how does KASLR (Kernel Address Space Layout Randomization) alter system call entry points?',
          options: [
            'Randomizes the base address of kernel text in memory on each boot',
            'Encrypts user passwords with RSA-4096',
            'Flushes CPU L1 data cache on every context switch',
            'Disables network interfaces when malware is detected',
          ],
          correctIndex: 0,
          explanation: 'KASLR shifts the kernel base address randomly on boot to prevent static ROP chain exploits.',
          remedialVideoId: '3Kq1MIfTWCE',
          remedialVideoTitle: 'KASLR Memory Randomization Concepts',
          remedialConceptNote: 'KASLR randomizes kernel base memory offset.',
        },
      ],
      finalRootFlagChallenge: {
        prompt: 'Trigger full kernel exploit on exam node 10.10.20.99 and submit the Root Flag:',
        correctFlag: 'GHOST{ULTIMATE_IIT_OSCP_GRADUATE_MASTER_CERT_2026}',
        hint: 'Use eBPF tracepoint bypass combined with ROP chain payload.',
      },
    },
  },

  'CS-03': {
    courseCode: 'CS-03',
    courseTitle: 'Quantum Computing & Cryptography',
    topics: [
      {
        topicId: 'cs03-t1',
        topicTitle: 'Topic 1: Qiskit Quantum Circuits & Kyber ML-KEM Post-Quantum Lattice Cryptography',
        duration: '50 mins',
        youtubeVideoId: 'F_Riqjdh2oM',
        youtubeChannel: 'IBM Qiskit / MIT OpenCourseWare',
        videoTitle: 'Quantum Computing & Post-Quantum Cryptography Masterclass',
        autoNotesMarkdown: `### Quantum Computing & Post-Quantum Cryptography (IIT GATE Standard)

Quantum computers use qubits operating via Superposition and Entanglement. Shor's Algorithm threatens RSA and ECC by factoring large integers in polynomial time $O((\\log N)^3)$.

#### Post-Quantum Cryptography Standard (NIST ML-KEM / Kyber):
1. **Lattice-Based Cryptography**: Relies on the hardness of Learning With Errors (LWE) over module lattices.
2. **Quantum Resistance**: Resistant against quantum matrix search attacks.`,
        codeSnippet: `from qiskit import QuantumCircuit, Aer, execute

# Create 2-qubit Bell State
qc = QuantumCircuit(2, 2)
qc.h(0)
qc.cx(0, 1)
qc.measure([0,1], [0,1])`,
        quizQuestions: [
          {
            id: 'cs03-t1-q1',
            question: 'Which mathematical hard problem forms the underlying basis for NIST post-quantum standardization algorithm Kyber (ML-KEM)?',
            options: [
              'Module Learning With Errors (M-LWE) over polynomial rings',
              'Prime Integer Factorization',
              'Discrete Logarithm over Elliptic Curves',
              'SHA-256 Hash Pre-image Discovery',
            ],
            correctIndex: 0,
            explanation: 'Kyber is built on the Module Learning With Errors (M-LWE) problem over polynomial rings, which is intractable for both classical and quantum computers.',
            remedialVideoId: 'F_Riqjdh2oM',
            remedialVideoTitle: 'Lattice Cryptography & Learning With Errors',
            remedialConceptNote: 'M-LWE provides quantum resistance.',
          },
        ],
        flashcards: [
          { id: 'fc-q1', front: 'What breaks RSA/ECC in quantum domain?', back: "Shor's Algorithm factoring integers in $O((\\log N)^3)$." },
          { id: 'fc-q2', front: 'What is NIST ML-KEM standard?', back: 'Module-LWE Lattice Key Encapsulation Mechanism (formerly CRYSTALS-Kyber).' }
        ],
        tryHackMeRoom: {
          roomTitle: 'Quantum State Security Lab',
          category: 'Quantum Security',
          difficulty: 'INSANE (IIT / OSCP GRADE)',
          estimatedTime: '60 min',
          recommendedRole: 'Quantum Security Engineer',
          targetIp: '10.10.16.20',
          targetDomain: 'quantum.ghost.local',
          initialTerminalLogs: `[GHOST QUANTUM LAB v1.0] Connected to 10.10.16.20. Type 'help' or 'python3 qiskit_audit.py'`,
          userFlag: 'GHOST{QISKIT_BELL_STATE_USER_FLAG_8821}',
          rootFlag: 'GHOST{KYBER_LATTICE_QUANTUM_ROOT_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Quantum Circuit Entanglement Audit',
              theoryMarkdown: `Audit the Qiskit quantum circuit on target 10.10.16.20. Retrieve the user flag by measuring Bell state entanglement fidelity.`,
              learningObjectives: ['Measure Hadamard + CNOT gate superposition'],
              questions: [
                {
                  qId: 'q-q1',
                  prompt: 'Submit the USER FLAG captured from terminal:',
                  correctAnswer: 'GHOST{QISKIT_BELL_STATE_USER_FLAG_8821}',
                  hint: 'Run "python3 qiskit_audit.py" in terminal.',
                  aiExplanationHint: 'Execute the audit python script in terminal to get the user flag.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-03 Quantum Computing Master Examination',
      passingScore: 85,
      questions: [],
      finalRootFlagChallenge: {
        prompt: 'Submit Quantum Root Flag:',
        correctFlag: 'GHOST{KYBER_QUANTUM_MASTER_GRADUATE_2026}',
        hint: 'Crack lattice noise error vector in terminal.',
      },
    },
  },

  'CS-04': {
    courseCode: 'CS-04',
    courseTitle: 'Cloud Architecture & Microservices',
    topics: [
      {
        topicId: 'cs04-t1',
        topicTitle: 'Topic 1: Multi-Cluster Kubernetes Orchestration & Service Mesh Traffic Shifting',
        duration: '45 mins',
        youtubeVideoId: 'X48VuDVv0do',
        youtubeChannel: 'TechWorld with Nana / CNCF',
        videoTitle: 'Kubernetes Multi-Cluster & Service Mesh Architecture',
        autoNotesMarkdown: `### Multi-Cluster Kubernetes & Istio Service Mesh (IIT Level)

Microservice architectures require distributed traffic routing, mutual TLS (mTLS), and eBPF kernel packet bypass for zero-downtime deployments.`,
        codeSnippet: `apiVersion: networking.istio.io/v1alpha3
kind: VirtualService
metadata:
  name: payment-route
spec:
  hosts:
  - payment-service
  http:
  - route:
    - destination:
        host: payment-service
        subset: v1
      weight: 90
    - destination:
        host: payment-service
        subset: v2
      weight: 10`,
        quizQuestions: [
          {
            id: 'cs04-t1-q1',
            question: 'What Istio Service Mesh resource manages weight-based canary traffic shifting between microservice subsets?',
            options: [
              'VirtualService',
              'IngressController',
              'ConfigMap',
              'PersistentVolumeClaim',
            ],
            correctIndex: 0,
            explanation: 'VirtualService configures rules for how request traffic is routed to service subsets.',
            remedialVideoId: 'X48VuDVv0do',
            remedialVideoTitle: 'Istio VirtualService Routing Mechanics',
            remedialConceptNote: 'VirtualService defines routing weights.',
          },
        ],
        flashcards: [
          { id: 'fc-c1', front: 'What is Istio VirtualService?', back: 'Defines weight-based routing rules and traffic shifting across pods.' },
          { id: 'fc-c2', front: 'What handles mTLS in Istio?', back: 'Envoy sidecar proxies performing mutual TLS transparently.' }
        ],
        tryHackMeRoom: {
          roomTitle: 'Kubernetes Cluster Exploit Sandbox',
          category: 'Cloud Security',
          difficulty: 'HARD (IIT / OSCP GRADE)',
          estimatedTime: '60 min',
          recommendedRole: 'Cloud Security Architect',
          targetIp: '10.10.17.30',
          targetDomain: 'k8s-node.ghost.local',
          initialTerminalLogs: `[GHOST K8S LAB v1.2] Connected to 10.10.17.30. Type 'kubectl get pods'`,
          userFlag: 'GHOST{K8S_CANARY_USER_FLAG_4412}',
          rootFlag: 'GHOST{ISTIO_MESH_ROOT_MASTER_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Kubernetes RBAC & Pod Escape',
              theoryMarkdown: `Inspect mounted service account tokens inside the container and escalate privileges to cluster-admin.`,
              learningObjectives: ['Escalate RBAC privileges'],
              questions: [
                {
                  qId: 'k8s-q1',
                  prompt: 'Submit USER FLAG:',
                  correctAnswer: 'GHOST{K8S_CANARY_USER_FLAG_4412}',
                  hint: 'Run "kubectl get secrets" in terminal.',
                  aiExplanationHint: 'Use kubectl in terminal to inspect secrets.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-04 Cloud Architecture Final Exam',
      passingScore: 85,
      questions: [],
      finalRootFlagChallenge: {
        prompt: 'Submit Cloud Root Flag:',
        correctFlag: 'GHOST{K8S_CLOUD_MASTER_GRADUATE_2026}',
        hint: 'Perform container escape via host IPC namespace.',
      },
    },
  },

  'CS-05': {
    courseCode: 'CS-05',
    courseTitle: 'High-Frequency Trading Systems',
    topics: [
      {
        topicId: 'cs05-t1',
        topicTitle: 'Topic 1: Ultra Low-Latency C++ Order Matching Engine & Ring Buffers',
        duration: '50 mins',
        youtubeVideoId: 'vLnPwxZdW4Y',
        youtubeChannel: 'The Cherno / Quantitative HFT Lab',
        videoTitle: 'C++ Performance & Low Latency Order Matching Engine',
        autoNotesMarkdown: `### Ultra Low-Latency C++ Order Matching Engine (IIT Quantitative Standard)

High-Frequency Trading (HFT) platforms require deterministic sub-microsecond latency. Memory allocation during active order execution is forbidden due to heap lock contention.

#### Core HFT Design Requirements:
1. **Zero Heap Allocation**: Pre-allocated contiguous memory pools (\`std::array\` / ring buffers) to eliminate \`malloc\` OS syscall overheads.
2. **Cache Line Alignment**: Forcing 64-byte L1 cache alignment via \`alignas(64)\` to prevent false sharing across CPU cores.
3. **Lock-Free SPSC Queues**: Single-Producer Single-Consumer lock-free ring buffers using atomic memory ordering (\`std::memory_order_acquire\` / \`std::memory_order_release\`).`,
        codeSnippet: `// SPSC Lock-Free Ring Buffer Snippet
#include <atomic>
#include <array>

template<typename T, size_t Capacity>
class LockFreeRingBuffer {
    alignas(64) std::array<T, Capacity> buffer_;
    alignas(64) std::atomic<size_t> head_{0};
    alignas(64) std::atomic<size_t> tail_{0};
public:
    bool push(const T& item) {
        size_t current_tail = tail_.load(std::memory_order_relaxed);
        if ((current_tail + 1) % Capacity == head_.load(std::memory_order_acquire)) return false;
        buffer_[current_tail] = item;
        tail_.store((current_tail + 1) % Capacity, std::memory_order_release);
        return true;
    }
};`,
        quizQuestions: [
          {
            id: 'cs05-t1-q1',
            question: 'Why is heap allocation (e.g. new / malloc) strictly prohibited in C++ HFT execution loops?',
            options: [
              'Heap allocation causes non-deterministic OS kernel page table locks and garbage collection pauses',
              'C++ compilers reject new operator statements during compilation',
              'Heap memory cannot be stored inside CPU L1 cache',
              'PCIe buses disable heap pointers during market trades',
            ],
            correctIndex: 0,
            explanation: 'Dynamic allocation introduces non-deterministic OS kernel memory lock overheads which destroy microsecond SLAs.',
            remedialVideoId: 'vLnPwxZdW4Y',
            remedialVideoTitle: 'C++ Lock-Free Memory Pools & Cache Alignment',
            remedialConceptNote: 'Pre-allocate contiguous memory pools before trade loop starts.',
          },
        ],
        flashcards: [
          { id: 'fc-hft1', front: 'Why align memory to 64 bytes in HFT?', back: 'Prevents false sharing across L1 CPU cache lines between threads.' },
          { id: 'fc-hft2', front: 'What is SPSC Ring Buffer?', back: 'Single-Producer Single-Consumer lock-free queue using atomic acquire/release memory orders.' }
        ],
        tryHackMeRoom: {
          roomTitle: 'HFT Matching Engine Sandbox',
          category: 'Quantitative Systems',
          difficulty: 'INSANE (IIT / HFT GRADE)',
          estimatedTime: '60 min',
          recommendedRole: 'Quantitative C++ Developer',
          targetIp: '10.10.18.50',
          targetDomain: 'hft.ghost.local',
          initialTerminalLogs: `[GHOST HFT LAB v2.0] Connected to 10.10.18.50. Type 'help' or './benchmark_matching_engine'`,
          userFlag: 'GHOST{HFT_CPP_ZERO_COPY_MATCHING_ENGINE_2026}',
          rootFlag: 'GHOST{SOLARFLARE_KERNEL_BYPASS_ROOT_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Benchmark Matching Engine Sub-Microsecond Execution',
              theoryMarkdown: `Run the matching engine benchmark tool. Inspect L3 cache miss counters and submit the User Flag.`,
              learningObjectives: ['Audit lock-free ring buffer performance'],
              questions: [
                {
                  qId: 'hft-q1',
                  prompt: 'Submit the USER FLAG from /user.txt after running the benchmark:',
                  correctAnswer: 'GHOST{HFT_CPP_ZERO_COPY_MATCHING_ENGINE_2026}',
                  hint: 'Run "./benchmark_matching_engine" then "cat /user.txt"',
                  aiExplanationHint: 'Execute the benchmark binary in terminal to obtain the user flag.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-05 HFT Systems Final Examination',
      passingScore: 85,
      questions: [],
      finalRootFlagChallenge: {
        prompt: 'Submit HFT Root Flag:',
        correctFlag: 'GHOST{HFT_SOLARFLARE_MASTER_GRADUATE_2026}',
        hint: 'Bypass kernel sockets using Solarflare EF_VI API.',
      },
    },
  },

  'CS-06': {
    courseCode: 'CS-06',
    courseTitle: 'eBPF Kernel Probing & Linux Systems',
    topics: [
      {
        topicId: 'cs06-t1',
        topicTitle: 'Topic 1: eBPF Kprobes, Tracepoints & XDP High-Speed Packet Filtering',
        duration: '45 mins',
        youtubeVideoId: 'Wb_vD3XZYOA',
        youtubeChannel: 'Liz Rice / CNCF',
        videoTitle: 'eBPF Kernel Probing & XDP Networking Masterclass',
        autoNotesMarkdown: `### eBPF Kernel Probing & XDP Packet Filtering (IIT Systems Standard)

Extended Berkeley Packet Filter (eBPF) executes sandboxed bytecode inside the Linux kernel without recompiling kernel modules or triggering context switches.

#### Key Mechanisms:
1. **XDP (eXpress Data Path)**: Intercepts network packets at the network interface card (NIC) driver layer before \`sk_buff\` kernel allocation.
2. **CO-RE (Compile Once Run Everywhere)**: Uses BTF (BPF Type Format) to resolve kernel struct offset shifts across different Linux kernel versions.`,
        codeSnippet: `#include <linux/bpf.h>
#include <bpf/bpf_helpers.h>

SEC("xdp")
int xdp_drop_ddos(struct xdp_md *ctx) {
    void *data = (void *)(long)ctx->data;
    void *data_end = (void *)(long)ctx->data_end;
    // Inspect IP header and drop malicious packet instantly at NIC
    return XDP_DROP;
}
char _license[] SEC("license") = "GPL";`,
        quizQuestions: [
          {
            id: 'cs06-t1-q1',
            question: 'At which network processing layer does XDP (eXpress Data Path) operate to achieve maximum DDoS mitigation throughput?',
            options: [
              'Directly inside NIC driver memory before socket buffer (sk_buff) kernel allocation',
              'At user space HTTP proxy layer',
              'Inside Docker container virtual interfaces',
              'At host filesystem VFS layer',
            ],
            correctIndex: 0,
            explanation: 'XDP runs at the lowest driver level, dropping packets before sk_buff allocation, avoiding CPU context switch costs.',
            remedialVideoId: 'Wb_vD3XZYOA',
            remedialVideoTitle: 'eBPF XDP Driver Architecture',
            remedialConceptNote: 'XDP operates directly inside the NIC driver ring buffer.',
          },
        ],
        flashcards: [
          { id: 'fc-ebpf1', front: 'What is XDP_DROP?', back: 'Returns XDP_DROP from BPF program to discard packets directly at NIC driver level.' },
          { id: 'fc-ebpf2', front: 'What is CO-RE in eBPF?', back: 'Compile Once - Run Everywhere, utilizing BTF (BPF Type Format) for kernel portable bytecode.' }
        ],
        tryHackMeRoom: {
          roomTitle: 'eBPF Ring Buffer Security Lab',
          category: 'Systems Security',
          difficulty: 'INSANE (IIT GRADE)',
          estimatedTime: '60 min',
          recommendedRole: 'Kernel Engineer',
          targetIp: '10.10.19.10',
          targetDomain: 'ebpf.ghost.local',
          initialTerminalLogs: `[GHOST eBPF KERNEL LAB] Connected to 10.10.19.10. Type 'bpftool prog show'`,
          userFlag: 'GHOST{EBPF_XDP_PACKET_BYPASS_USER_FLAG_2026}',
          rootFlag: 'GHOST{EBPF_RING_BUFFER_ROOT_MASTER_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Inspect Loaded eBPF Maps & Tracepoint Hooks',
              theoryMarkdown: `Use \`bpftool\` to inspect active kernel tracepoints and retrieve the User flag.`,
              learningObjectives: ['Inspect loaded eBPF programs via bpftool'],
              questions: [
                {
                  qId: 'ebpf-q1',
                  prompt: 'Submit USER FLAG:',
                  correctAnswer: 'GHOST{EBPF_XDP_PACKET_BYPASS_USER_FLAG_2026}',
                  hint: 'Run "bpftool prog show" and "cat /user.txt"',
                  aiExplanationHint: 'Use bpftool in terminal to inspect kernel state.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-06 eBPF Systems Final Exam',
      passingScore: 85,
      questions: [],
      finalRootFlagChallenge: {
        prompt: 'Submit eBPF Root Flag:',
        correctFlag: 'GHOST{EBPF_KERNEL_MASTER_GRADUATE_2026}',
        hint: 'Inject custom ring buffer tracing hook.',
      },
    },
  },

  'CS-07': {
    courseCode: 'CS-07',
    courseTitle: 'Distributed Consensus & Blockchain',
    topics: [
      {
        topicId: 'cs07-t1',
        topicTitle: 'Topic 1: Raft Consensus Algorithm & EVM Bytecode Execution',
        duration: '50 mins',
        youtubeVideoId: 'gyMwXuJrbJQ',
        youtubeChannel: 'Computerphile / MIT',
        videoTitle: 'Raft Distributed Consensus & Blockchain Mechanics',
        autoNotesMarkdown: `### Raft Consensus Algorithm & EVM Execution (IIT Distributed Systems)

Distributed consensus guarantees state machine replication across untrusted network nodes despite network partitions or node failures.

#### Raft Core States:
1. **Leader**: Manages log replication to followers.
2. **Follower**: Responds to RPC requests from Leaders and Candidates.
3. **Candidate**: Initiates leader election upon heartbeat timeout.`,
        codeSnippet: `// Raft RequestVote RPC Struct
type RequestVoteArgs struct {
    Term         int // Candidate's term
    CandidateId  int // Candidate requesting vote
    LastLogIndex int // Index of candidate's last log entry
    LastLogTerm  int // Term of candidate's last log entry
}`,
        quizQuestions: [
          {
            id: 'cs07-t1-q1',
            question: 'In Raft consensus, what triggers a Follower node to transition into the Candidate state and declare a new election?',
            options: [
              'Failure to receive AppendEntries heartbeat from Leader before election timeout expires',
              'Receiving a transaction with high gas fee',
              'Running out of memory on local storage',
              'Manually pressing a reset button on physical server',
            ],
            correctIndex: 0,
            explanation: 'When follower heartbeat timer expires without hearing from the current leader, it increments term and becomes a candidate.',
            remedialVideoId: 'gyMwXuJrbJQ',
            remedialVideoTitle: 'Raft Leader Election Timers',
            remedialConceptNote: 'Heartbeat timeouts control candidate election triggers.',
          },
        ],
        flashcards: [
          { id: 'fc-raft1', front: 'What are the 3 states in Raft?', back: 'Leader, Follower, and Candidate.' },
          { id: 'fc-raft2', front: 'What prevents split votes in Raft?', back: 'Randomized election timeouts per node (e.g. 150ms - 300ms).' }
        ],
        tryHackMeRoom: {
          roomTitle: 'Raft Partition Simulation Lab',
          category: 'Distributed Systems',
          difficulty: 'HARD (IIT GRADE)',
          estimatedTime: '60 min',
          recommendedRole: 'Distributed Systems Engineer',
          targetIp: '10.10.20.15',
          targetDomain: 'raft.ghost.local',
          initialTerminalLogs: `[GHOST RAFT LAB] Connected to 10.10.20.15. Type './raft_cli status'`,
          userFlag: 'GHOST{RAFT_CONSENSUS_LEADER_ELECTION_2026}',
          rootFlag: 'GHOST{BYZANTINE_FAULT_TOLERANCE_ROOT_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Simulate Network Partition & Verify Term Increment',
              theoryMarkdown: `Isolate current Leader node and verify candidate node election.`,
              learningObjectives: ['Test Raft state machine replication'],
              questions: [
                {
                  qId: 'raft-q1',
                  prompt: 'Submit USER FLAG:',
                  correctAnswer: 'GHOST{RAFT_CONSENSUS_LEADER_ELECTION_2026}',
                  hint: 'Run "./raft_cli partition leader" then "cat /user.txt"',
                  aiExplanationHint: 'Trigger the network partition script in terminal.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-07 Distributed Systems Final Exam',
      passingScore: 85,
      questions: [],
      finalRootFlagChallenge: {
        prompt: 'Submit Blockchain Root Flag:',
        correctFlag: 'GHOST{DISTRIBUTED_CONSENSUS_GRADUATE_2026}',
        hint: 'Examine EVM bytecode storage slot layout.',
      },
    },
  },

  'CS-08': {
    courseCode: 'CS-08',
    courseTitle: 'Autonomous Systems & Robotics (ROS2)',
    topics: [
      {
        topicId: 'cs08-t1',
        topicTitle: 'Topic 1: ROS2 Nodes, LiDAR Point Cloud Cartographer SLAM & Extended Kalman Filters',
        duration: '50 mins',
        youtubeVideoId: 'Gg25GfA456o',
        youtubeChannel: 'Robotics Back-End',
        backupVideoId: 'Gg25GfA456o',
        videoTitle: 'ROS2 Humble Crash Course & Autonomous Robotics',
        autoNotesMarkdown: `### ROS2 & Autonomous Robotics SLAM (IIT Robotics Standard)

ROS2 (Robot Operating System 2) uses DDS (Data Distribution Service) middleware for real-time pub/sub communication in autonomous mobile robots.

#### Core Robotics Components:
1. **DDS Middleware**: Enables zero-copy shared memory transport for 3D LiDAR point clouds.
2. **Cartographer SLAM**: Simultaneous Localization and Mapping building occupancy grid maps in real-time.
3. **Extended Kalman Filter (EKF)**: Fuses wheel odometry with IMU acceleration data to eliminate sensor drift.`,
        codeSnippet: `import rclpy
from rclpy.node import Node
from sensor_msgs.msg import LaserScan

class LiDARSubscriber(Node):
    def __init__(self):
        super().__init__('lidar_processor')
        self.create_subscription(LaserScan, '/scan', self.scan_callback, 10)
    def scan_callback(self, msg):
        self.get_logger().info(f"Received {len(msg.ranges)} LiDAR points")`,
        quizQuestions: [
          {
            id: 'cs08-t1-q1',
            question: 'In autonomous mobile robots, why is an Extended Kalman Filter (EKF) utilized to fuse Wheel Odometry and IMU sensors?',
            options: [
              'To filter out wheel slip noise and non-linear drift, producing accurate robot pose estimation',
              'To increase camera video frame rates',
              'To convert Python scripts into C++ automatically',
              'To charge physical robot batteries wirelessly',
            ],
            correctIndex: 0,
            explanation: 'EKF linearizes non-linear motion models and filters Gaussian noise from wheel slip and IMU gyroscopes.',
            remedialVideoId: 'Gg25GfA456o',
            remedialVideoTitle: 'EKF Sensor Fusion in ROS2',
            remedialConceptNote: 'Sensor fusion combines wheel encoders and IMU to fix drift.',
          },
        ],
        flashcards: [
          { id: 'fc-r1', front: 'What middleware powers ROS2?', back: 'DDS (Data Distribution Service) for deterministic real-time communication.' },
          { id: 'fc-r2', front: 'What is SLAM?', back: 'Simultaneous Localization and Mapping, constructing a map while positioning the robot within it.' }
        ],
        tryHackMeRoom: {
          roomTitle: 'ROS2 Autonomous Robot Sandbox',
          category: 'Robotics Security',
          difficulty: 'HARD (IIT GRADE)',
          estimatedTime: '60 min',
          recommendedRole: 'Robotics Software Engineer',
          targetIp: '10.10.21.40',
          targetDomain: 'ros2.ghost.local',
          initialTerminalLogs: `[GHOST ROS2 LAB] Connected to 10.10.21.40. Type 'ros2 topic list'`,
          userFlag: 'GHOST{ROS2_LIDAR_SLAM_NAVIGATION_2026}',
          rootFlag: 'GHOST{GAZEBO_PHYSICS_SIMULATION_ROOT_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Inspect ROS2 /scan Topic and Retrieve Navigation Flag',
              theoryMarkdown: `Use \`ros2 topic echo /scan\` to verify LiDAR frequency.`,
              learningObjectives: ['Inspect ROS2 pub/sub topics'],
              questions: [
                {
                  qId: 'ros-q1',
                  prompt: 'Submit USER FLAG:',
                  correctAnswer: 'GHOST{ROS2_LIDAR_SLAM_NAVIGATION_2026}',
                  hint: 'Run "ros2 topic echo /scan" then "cat /user.txt"',
                  aiExplanationHint: 'Inspect active ROS2 topics in terminal.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-08 Autonomous Robotics Final Exam',
      passingScore: 85,
      questions: [],
      finalRootFlagChallenge: {
        prompt: 'Submit Autonomous Robot Root Flag:',
        correctFlag: 'GHOST{AUTONOMOUS_ROBOTICS_GRADUATE_2026}',
        hint: 'Tune EKF covariance matrix in robot node.',
      },
    },
  },

  'CS-09': {
    courseCode: 'CS-09',
    courseTitle: 'Edge AI & Hardware Acceleration',
    topics: [
      {
        topicId: 'cs09-t1',
        topicTitle: 'Topic 1: Custom Triton & CUDA GPU Kernel Programming & FP8 Quantization',
        duration: '45 mins',
        youtubeVideoId: 'S_Th9skyd2M',
        youtubeChannel: 'Manning Publications / Elliot Arledge',
        backupVideoId: '4APkMJdiudU',
        videoTitle: 'CUDA for Deep Learning & GPU Acceleration Explained',
        autoNotesMarkdown: `### Edge AI & Custom CUDA/Triton Kernels (IIT Hardware Standard)

High-throughput neural network inference on edge hardware (NVIDIA Jetson Orin) requires writing custom GPU kernels that utilize Tensor Cores directly.

#### Key Optimization Techniques:
1. **Triton Python JIT Compiler**: Compiles Python block-wise algorithms into optimized PTX assembly.
2. **FP8 Quantization**: E4M3 and E5M2 8-bit floating point formats doubling FLOPS throughput compared to FP16.`,
        codeSnippet: `import triton
import triton.language as tl

@triton.jit
def add_kernel(x_ptr, y_ptr, output_ptr, n_elements, BLOCK_SIZE: tl.constexpr):
    pid = tl.program_id(axis=0)
    block_start = pid * BLOCK_SIZE
    offsets = block_start + tl.arange(0, BLOCK_SIZE)
    mask = offsets < n_elements
    x = tl.load(x_ptr + offsets, mask=mask)
    y = tl.load(y_ptr + offsets, mask=mask)
    tl.store(output_ptr + offsets, x + y, mask=mask)`,
        quizQuestions: [
          {
            id: 'cs09-t1-q1',
            question: 'What format does FP8 E4M3 utilize to maximize precision for deep neural network forward pass activations?',
            options: [
              '1 Sign bit, 4 Exponent bits, 3 Mantissa bits',
              '8 Sign bits, 0 Mantissa bits',
              '3 Exponent bits, 5 Sign bits',
              '64-bit double precision integer',
            ],
            correctIndex: 0,
            explanation: 'FP8 E4M3 uses 1 sign, 4 exponent, and 3 mantissa bits, delivering ideal dynamic range for neural net activations.',
            remedialVideoId: '4APkMJdiudU',
            remedialVideoTitle: 'NVIDIA FP8 Quantization Standards',
            remedialConceptNote: 'E4M3 provides higher precision for forward activations.',
          },
        ],
        flashcards: [
          { id: 'fc-cuda1', front: 'What is OpenAI Triton?', back: 'A Python-like programming language and compiler for writing high-performance GPU kernels.' },
          { id: 'fc-cuda2', front: 'What are NVIDIA Tensor Cores?', back: 'Hardware units designed specifically for fused multiply-add ($D = A \\times B + C$) matrix ops.' }
        ],
        tryHackMeRoom: {
          roomTitle: 'CUDA Kernel Exploitation Lab',
          category: 'Hardware Acceleration',
          difficulty: 'INSANE (IIT GRADE)',
          estimatedTime: '60 min',
          recommendedRole: 'GPU Systems Engineer',
          targetIp: '10.10.22.30',
          targetDomain: 'cuda.ghost.local',
          initialTerminalLogs: `[GHOST CUDA LAB] Connected to 10.10.22.30. Type 'nvidia-smi'`,
          userFlag: 'GHOST{TRITON_CUDA_KERNEL_FP8_ACCELERATION_2026}',
          rootFlag: 'GHOST{JETSON_ORIN_TENSOR_CORE_ROOT_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Execute Custom Triton Kernel and Capture Flag',
              theoryMarkdown: `Benchmark Triton kernel latency on Jetson target.`,
              learningObjectives: ['Profile GPU kernel execution'],
              questions: [
                {
                  qId: 'cuda-q1',
                  prompt: 'Submit USER FLAG:',
                  correctAnswer: 'GHOST{TRITON_CUDA_KERNEL_FP8_ACCELERATION_2026}',
                  hint: 'Run "python3 triton_bench.py" then "cat /user.txt"',
                  aiExplanationHint: 'Run the benchmark python script in terminal.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-09 Edge AI Final Exam',
      passingScore: 85,
      questions: [],
      finalRootFlagChallenge: {
        prompt: 'Submit Edge AI Root Flag:',
        correctFlag: 'GHOST{EDGE_AI_HARDWARE_MASTER_2026}',
        hint: 'Optimize TensorRT engine payload.',
      },
    },
  },

  'CS-10': {
    courseCode: 'CS-10',
    courseTitle: 'Compiler Construction & LLVM',
    topics: [
      {
        topicId: 'cs10-t1',
        topicTitle: 'Topic 1: Lexical Analysis, AST Generation & LLVM IR Optimization Passes',
        duration: '50 mins',
        youtubeVideoId: '5ZmFlxrNaN8',
        youtubeChannel: 'Neso Academy',
        backupVideoId: 'BT2Cv-Tjq7Q',
        videoTitle: 'Introduction to Compiler Design & Lexical Analysis',
        autoNotesMarkdown: `### Compiler Construction & LLVM IR Optimization (IIT Compiler Standard)

Compilers transform high-level source code into target machine code through Lexing, Parsing (AST), Semantic Analysis, Optimization, and Code Generation.

#### Compiler Pipeline Stages:
1. **Frontend**: Converts source text into Abstract Syntax Tree (AST).
2. **Optimizer**: Applies LLVM IR passes in Static Single Assignment (SSA) form.
3. **Backend**: Emits native x86_64 / ARM assembly.`,
        codeSnippet: `; LLVM IR Snippet for integer addition in SSA form
define i32 @add_func(i32 %a, i32 %b) {
entry:
  %result = add nsw i32 %a, %b
  ret i32 %result
}`,
        quizQuestions: [
          {
            id: 'cs10-t1-q1',
            question: 'What fundamental constraint defines Static Single Assignment (SSA) form in LLVM Intermediate Representation (IR)?',
            options: [
              'Every variable is assigned exactly once, and every variable must be defined before it is used',
              'All functions must be less than 10 lines of code',
              'Registers are allocated randomly without graph coloring',
              'Source code must be written in pure C language',
            ],
            correctIndex: 0,
            explanation: 'SSA form guarantees every variable is assigned once, simplifying data-flow optimizations like dead code elimination and constant propagation.',
            remedialVideoId: 'BT2Cv-Tjq7Q',
            remedialVideoTitle: 'LLVM IR SSA Form Explained',
            remedialConceptNote: 'SSA enforces single assignment for straightforward dataflow analysis.',
          },
        ],
        flashcards: [
          { id: 'fc-llvm1', front: 'What is SSA Form in LLVM?', back: 'Static Single Assignment, where every variable is assigned exactly once.' },
          { id: 'fc-llvm2', front: 'What is AST?', back: 'Abstract Syntax Tree, representing structural syntax of source code in tree hierarchy.' }
        ],
        tryHackMeRoom: {
          roomTitle: 'LLVM Pass Optimization Lab',
          category: 'Compiler Engineering',
          difficulty: 'INSANE (IIT GRADE)',
          estimatedTime: '60 min',
          recommendedRole: 'Compiler Engineer',
          targetIp: '10.10.23.15',
          targetDomain: 'llvm.ghost.local',
          initialTerminalLogs: `[GHOST LLVM LAB] Connected to 10.10.23.15. Type 'opt --version'`,
          userFlag: 'GHOST{LLVM_IR_SSA_PASS_OPTIMIZATION_2026}',
          rootFlag: 'GHOST{X86_64_CODEGEN_COMPILER_ROOT_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Run Custom LLVM IR Pass and Extract Flag',
              theoryMarkdown: `Run \`opt -passes=mem2reg\` on LLVM IR snippet and capture flag.`,
              learningObjectives: ['Apply LLVM IR optimization passes'],
              questions: [
                {
                  qId: 'llvm-q1',
                  prompt: 'Submit USER FLAG:',
                  correctAnswer: 'GHOST{LLVM_IR_SSA_PASS_OPTIMIZATION_2026}',
                  hint: 'Run "opt -passes=mem2reg input.ll" then "cat /user.txt"',
                  aiExplanationHint: 'Run LLVM opt tool in terminal.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-10 Compiler Construction Final Exam',
      passingScore: 85,
      questions: [],
      finalRootFlagChallenge: {
        prompt: 'Submit Compiler Root Flag:',
        correctFlag: 'GHOST{COMPILER_CONSTRUCTION_GRADUATE_2026}',
        hint: 'Inspect x86_64 register allocation table.',
      },
    },
  },

  'CS-11': {
    courseCode: 'CS-11',
    courseTitle: 'Rust Systems & WebAssembly',
    topics: [
      {
        topicId: 'cs11-t1',
        topicTitle: 'Topic 1: Rust Memory Safety Semantics, Borrow Checker & Async Tokio Runtime',
        duration: '45 mins',
        youtubeVideoId: 'zF34dRivLOw',
        youtubeChannel: 'Let us Get Rusty / No Boilerplate',
        videoTitle: 'Rust Ownership, Borrow Checker & WebAssembly Masterclass',
        autoNotesMarkdown: `### Rust Systems & Memory Safety (IIT Systems Standard)

Rust achieves memory safety without garbage collection through its strict Ownership model, Borrow Checker, and explicit Lifetime annotations.

#### The 3 Rules of Ownership:
1. Each value in Rust has an owner.
2. There can only be one owner at a time.
3. When the owner goes out of scope, the value is dropped (\`Drop\` trait).`,
        codeSnippet: `// Rust thread-safe atomic ARC wrapper
use std::sync::Arc;
use std::thread;

fn main() {
    let data = Arc::new(vec![1, 2, 3]);
    let data_clone = Arc::clone(&data);
    thread::spawn(move || {
        println!("Thread data: {:?}", data_clone);
    }).join().unwrap();
}`,
        quizQuestions: [
          {
            id: 'cs11-t1-q1',
            question: 'What compile-time rule prevents data races when borrowing data in Rust?',
            options: [
              'You can have either one mutable reference (&mut T) or any number of immutable references (&T) at any time',
              'All variables must be marked as global static',
              'The garbage collector locks all threads on every memory write',
              'Pointers can only point to NULL addresses',
            ],
            correctIndex: 0,
            explanation: 'Rust enforces either single mutable reference OR multiple immutable references to prevent data races at compile-time.',
            remedialVideoId: 'zF34dRivLOw',
            remedialVideoTitle: 'Rust Borrow Checker Rules',
            remedialConceptNote: '1 mutable OR many immutable references allowed at once.',
          },
        ],
        flashcards: [
          { id: 'fc-rust1', front: 'What is Borrow Checker?', back: 'Rust compiler pass checking ownership and reference lifetimes at compile time.' },
          { id: 'fc-rust2', front: 'What is Tokio?', back: 'An asynchronous runtime for Rust providing event-driven non-blocking I/O.' }
        ],
        tryHackMeRoom: {
          roomTitle: 'Rust Memory Safety Lab',
          category: 'Systems Security',
          difficulty: 'HARD (IIT GRADE)',
          estimatedTime: '60 min',
          recommendedRole: 'Rust Systems Architect',
          targetIp: '10.10.24.20',
          targetDomain: 'rust.ghost.local',
          initialTerminalLogs: `[GHOST RUST LAB] Connected to 10.10.24.20. Type 'cargo test'`,
          userFlag: 'GHOST{RUST_BORROW_CHECKER_MEMORY_SAFETY_2026}',
          rootFlag: 'GHOST{TOKIO_ASYNC_RUNTIME_ROOT_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Audit Rust Binary and Uncover Memory Invariants',
              theoryMarkdown: `Run \`cargo test\` to pass borrow checking validation.`,
              learningObjectives: ['Verify Rust memory safety'],
              questions: [
                {
                  qId: 'rust-q1',
                  prompt: 'Submit USER FLAG:',
                  correctAnswer: 'GHOST{RUST_BORROW_CHECKER_MEMORY_SAFETY_2026}',
                  hint: 'Run "cargo test" then "cat /user.txt"',
                  aiExplanationHint: 'Run cargo test in terminal.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-11 Rust Systems Final Exam',
      passingScore: 85,
      questions: [],
      finalRootFlagChallenge: {
        prompt: 'Submit Rust Root Flag:',
        correctFlag: 'GHOST{RUST_SYSTEMS_MASTER_GRADUATE_2026}',
        hint: 'Examine Wasm SIMD vector execution.',
      },
    },
  },

  'CS-12': {
    courseCode: 'CS-12',
    courseTitle: 'Chaos Engineering & SRE',
    topics: [
      {
        topicId: 'cs12-t1',
        topicTitle: 'Topic 1: Chaos Mesh Fault Injection, Network Partitions & SLO Alerting',
        duration: '40 mins',
        youtubeVideoId: 'Kj5ik3UPBbA',
        youtubeChannel: 'MindMajix SRE Academy',
        backupVideoId: 'j5Zsa_eOXeY',
        videoTitle: 'Site Reliability Engineering (SRE) Masterclass & System Resiliency',
        autoNotesMarkdown: `### Chaos Engineering & Site Reliability Engineering (IIT SRE Standard)

Chaos Engineering injects controlled failures (packet latency, CPU stress, pod termination) into production environments to validate system resiliency before real outages occur.

#### SRE Metrics & Equations:
- **SLI (Service Level Indicator)**: Measured metric (e.g. 99.9% HTTP 200 response rate).
- **SLO (Service Level Objective)**: Target agreement threshold.
- **Error Budget**: $100\\% - \\text{SLO}$. (e.g., $99.9\\% \\implies 0.1\\%$ budget = 43.8 minutes downtime per month).`,
        codeSnippet: `apiVersion: chaos-mesh.org/v1alpha1
kind: NetworkChaos
metadata:
  name: latency-injection
spec:
  action: delay
  mode: one
  selector:
    namespaces:
      - default
  delay:
    latency: '200ms'
    jitter: '10ms'`,
        quizQuestions: [
          {
            id: 'cs12-t1-q1',
            question: 'What is the permissible monthly downtime budget for a system operating with a 99.99% Service Level Objective (SLO)?',
            options: [
              '4.38 Minutes per month',
              '43.8 Minutes per month',
              '24 Hours per month',
              '0 Seconds per month',
            ],
            correctIndex: 0,
            explanation: '100% - 99.99% = 0.01% error budget. 30 days x 24h x 60m x 0.0001 = 4.32 to 4.38 minutes downtime per month.',
            remedialVideoId: 'j5Zsa_eOXeY',
            remedialVideoTitle: 'SRE Error Budget Calculations',
            remedialConceptNote: '0.01% error budget equals ~4.38 minutes monthly.',
          },
        ],
        flashcards: [
          { id: 'fc-sre1', front: 'What is Error Budget?', back: '100% - SLO. The maximum allowed unreliability allocated for deployment risk.' },
          { id: 'fc-sre2', front: 'What is Chaos Mesh?', back: 'A cloud-native Chaos Engineering platform injecting failures into K8s pods.' }
        ],
        tryHackMeRoom: {
          roomTitle: 'Chaos Resiliency Lab',
          category: 'Site Reliability',
          difficulty: 'HARD (IIT GRADE)',
          estimatedTime: '45 min',
          recommendedRole: 'SRE Engineer',
          targetIp: '10.10.25.10',
          targetDomain: 'chaos.ghost.local',
          initialTerminalLogs: `[GHOST CHAOS LAB] Connected to 10.10.25.10. Type 'kubectl get chaos'`,
          userFlag: 'GHOST{CHAOS_MESH_LATENCY_INJECTION_2026}',
          rootFlag: 'GHOST{SRE_ERROR_BUDGET_AUTOMATED_ROLLBACK_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Inject Network Delay and Verify Failover',
              theoryMarkdown: `Apply NetworkChaos CRD and capture flag.`,
              learningObjectives: ['Test chaos failure injection'],
              questions: [
                {
                  qId: 'chaos-q1',
                  prompt: 'Submit USER FLAG:',
                  correctAnswer: 'GHOST{CHAOS_MESH_LATENCY_INJECTION_2026}',
                  hint: 'Run "kubectl apply -f chaos.yaml" then "cat /user.txt"',
                  aiExplanationHint: 'Apply chaos yaml in terminal.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-12 SRE Final Exam',
      passingScore: 85,
      questions: [],
      finalRootFlagChallenge: {
        prompt: 'Submit SRE Root Flag:',
        correctFlag: 'GHOST{SRE_CHAOS_ENGINEERING_GRADUATE_2026}',
        hint: 'Trigger automated canary rollback in Prometheus.',
      },
    },
  },

  'CS-13': {
    courseCode: 'CS-13',
    courseTitle: 'Spatial Computing & 3D Gaussian Splatting',
    topics: [
      {
        topicId: 'cs13-t1',
        topicTitle: 'Topic 1: 3D Gaussian Splatting Rasterization, Radiance Fields & WebGPU',
        duration: '50 mins',
        youtubeVideoId: 'KTFFdZSDiTU',
        youtubeChannel: 'freeCodeCamp.org / Dr. Jack Xu',
        backupVideoId: 'KTFFdZSDiTU',
        videoTitle: 'WebGPU Tutorial - Advanced Graphics on the Web Course',
        autoNotesMarkdown: `### 3D Gaussian Splatting & WebGPU (IIT Graphics Standard)

3D Gaussian Splatting represents complex 3D scenes using anisotropic 3D Gaussians parameterized by position $\\mu$, covariance $\\Sigma$, opacity $\\alpha$, and spherical harmonics color coefficients.

#### Mathematical Representation:
$$G(x) = e^{-\\frac{1}{2} (x-\\mu)^T \\Sigma^{-1} (x-\\mu)}$$

This allows real-time rasterization at 100+ FPS without neural network MLP inference during rendering!`,
        codeSnippet: `// WGSL Compute Shader for 3D Gaussian Splatting rasterization
@compute @workgroup_size(64)
fn rasterize_splat(@builtin(global_invocation_id) global_id: vec3<u32>) {
    // Project 3D Gaussian covariance into 2D camera screen space
    let index = global_id.x;
    // Perform alpha blending tile sorting
}`,
        quizQuestions: [
          {
            id: 'cs13-t1-q1',
            question: 'Why does 3D Gaussian Splatting achieve higher real-time rendering frame rates (100+ FPS) compared to NeRF (Neural Radiance Fields)?',
            options: [
              'It uses direct tile-based CUDA rasterization of explicit 3D Gaussians, skipping neural MLP network queries per ray sample',
              'It renders images in black and white only',
              'It runs exclusively on mobile battery chips',
              'It eliminates all 3D camera matrices',
            ],
            correctIndex: 0,
            explanation: '3D Gaussians are explicit geometric primitives rasterized directly via tile-sorting, avoiding heavy MLP ray-marching queries.',
            remedialVideoId: 'KTFFdZSDiTU',
            remedialVideoTitle: '3D Gaussian Splatting vs NeRF',
            remedialConceptNote: 'Explicit 3D Gaussians allow tile-sorted rasterization.',
          },
        ],
        flashcards: [
          { id: 'fc-3d1', front: 'What parameters define a 3D Gaussian?', back: 'Position $\\mu$, Covariance matrix $\\Sigma$, Opacity $\\alpha$, and Spherical Harmonics color.' },
          { id: 'fc-3d2', front: 'What is WebGPU?', back: 'Modern web API providing low-overhead access to GPU compute and graphics hardware.' }
        ],
        tryHackMeRoom: {
          roomTitle: 'WebGPU Splatting Sandbox',
          category: 'Graphics & Spatial',
          difficulty: 'INSANE (IIT GRADE)',
          estimatedTime: '60 min',
          recommendedRole: 'Graphics Engineer',
          targetIp: '10.10.26.30',
          targetDomain: 'splat.ghost.local',
          initialTerminalLogs: `[GHOST WEBGPU LAB] Connected to 10.10.26.30. Type 'python3 render_splat.py'`,
          userFlag: 'GHOST{GAUSSIAN_SPLATTING_3D_WEBGPU_2026}',
          rootFlag: 'GHOST{VISIONOS_SPATIAL_ANCHOR_ROOT_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Render 3D Scene and Capture Flag',
              theoryMarkdown: `Execute WGSL compute shader script.`,
              learningObjectives: ['Audit WebGPU compute shader pipeline'],
              questions: [
                {
                  qId: 'splat-q1',
                  prompt: 'Submit USER FLAG:',
                  correctAnswer: 'GHOST{GAUSSIAN_SPLATTING_3D_WEBGPU_2026}',
                  hint: 'Run "python3 render_splat.py" then "cat /user.txt"',
                  aiExplanationHint: 'Run render script in terminal.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-13 Spatial Computing Final Exam',
      passingScore: 85,
      questions: [],
      finalRootFlagChallenge: {
        prompt: 'Submit Spatial Computing Root Flag:',
        correctFlag: 'GHOST{SPATIAL_COMPUTING_GRADUATE_2026}',
        hint: 'Reconstruct 3D covariance matrix.',
      },
    },
  },

  'CS-14': {
    courseCode: 'CS-14',
    courseTitle: 'Custom Tokenizers & NLP Architectures',
    topics: [
      {
        topicId: 'cs14-t1',
        topicTitle: 'Topic 1: Byte-Pair Encoding (BPE), Mamba State-Space Models (SSM) & Long Context Scaling',
        duration: '45 mins',
        youtubeVideoId: 'TQQlZhbC5ps',
        youtubeChannel: 'CodeEmporium',
        backupVideoId: 'zjkBMFhNj_g',
        videoTitle: 'Transformer Neural Networks & Attention Mechanism Explained',
        autoNotesMarkdown: `### Custom Tokenizers & Mamba State-Space Models (IIT NLP Standard)

Tokenizers convert raw text strings into discrete integer token IDs. Byte-Pair Encoding (BPE) iteratively merges the most frequent adjacent pair of byte tokens.

#### Mamba State-Space Models (SSM):
Mamba replaces standard $O(N^2)$ Transformer attention with selective state space parameters $h'(t) = A h(t) + B x(t)$, achieving linear $O(N)$ inference complexity over multi-million token context lengths!`,
        codeSnippet: `# BPE Merge Algorithm Python Implementation
def get_stats(ids):
    counts = {}
    for pair in zip(ids, ids[1:]):
        counts[pair] = counts.get(pair, 0) + 1
    return counts

def merge(ids, pair, idx):
    newids = []
    i = 0
    while i < len(ids):
        if i < len(ids) - 1 and ids[i] == pair[0] and ids[i+1] == pair[1]:
            newids.append(idx)
            i += 2
        else:
            newids.append(ids[i])
            i += 1
    return newids`,
        quizQuestions: [
          {
            id: 'cs14-t1-q1',
            question: 'What computational advantage does the Mamba State-Space Model (SSM) hold over standard Transformer attention during long-context inference?',
            options: [
              'Linear time complexity O(N) and constant memory state, avoiding O(N^2) attention scaling',
              'It does not require GPU floating point units',
              'It translates text directly into audio waves',
              'It operates without any token vocabulary',
            ],
            correctIndex: 0,
            explanation: 'Selective SSMs process sequence context in linear time O(N), maintaining a compressed recurrent state vector.',
            remedialVideoId: 'zjkBMFhNj_g',
            remedialVideoTitle: 'Mamba State Space Models Explained',
            remedialConceptNote: 'SSM state recurrence provides O(N) linear context scaling.',
          },
        ],
        flashcards: [
          { id: 'fc-nlp1', front: 'What is BPE?', back: 'Byte-Pair Encoding, recursively merging frequent adjacent token pairs.' },
          { id: 'fc-nlp2', front: 'Why use Mamba over Transformer?', back: 'Linear $O(N)$ inference scaling vs $O(N^2)$ quadratic attention scaling.' }
        ],
        tryHackMeRoom: {
          roomTitle: 'BPE Tokenizer Training Lab',
          category: 'Natural Language Processing',
          difficulty: 'HARD (IIT GRADE)',
          estimatedTime: '60 min',
          recommendedRole: 'NLP Engineer',
          targetIp: '10.10.27.10',
          targetDomain: 'nlp.ghost.local',
          initialTerminalLogs: `[GHOST NLP LAB] Connected to 10.10.27.10. Type 'python3 train_bpe.py'`,
          userFlag: 'GHOST{BPE_TOKENIZER_MAMBA_SSM_2026}',
          rootFlag: 'GHOST{LONG_CONTEXT_POS_EMBEDDING_ROOT_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Train BPE Vocabulary and Capture Token Flag',
              theoryMarkdown: `Run BPE trainer script and inspect vocab JSON.`,
              learningObjectives: ['Train BPE vocabulary from scratch'],
              questions: [
                {
                  qId: 'nlp-q1',
                  prompt: 'Submit USER FLAG:',
                  correctAnswer: 'GHOST{BPE_TOKENIZER_MAMBA_SSM_2026}',
                  hint: 'Run "python3 train_bpe.py" then "cat /user.txt"',
                  aiExplanationHint: 'Run BPE training script in terminal.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-14 NLP Architectures Final Exam',
      passingScore: 85,
      questions: [],
      finalRootFlagChallenge: {
        prompt: 'Submit NLP Root Flag:',
        correctFlag: 'GHOST{NLP_CUSTOM_TOKENIZER_GRADUATE_2026}',
        hint: 'Examine Mamba selective state matrix B.',
      },
    },
  },

  'CS-15': {
    courseCode: 'CS-15',
    courseTitle: 'Applied Zero-Knowledge Proofs (zk-SNARKs)',
    topics: [
      {
        topicId: 'cs15-t1',
        topicTitle: 'Topic 1: Circom Circuit Development, R1CS Constraints & Groth16 Proving Systems',
        duration: '50 mins',
        youtubeVideoId: '5ovdoxnfFVc',
        youtubeChannel: 'Numberphile (Avi Wigderson)',
        backupVideoId: 'jhXCTbFnK8o',
        videoTitle: 'Zero Knowledge Proofs & Cryptographic Foundations',
        autoNotesMarkdown: `### Applied Zero-Knowledge Proofs & zk-SNARKs (IIT Cryptography Standard)

Zero-Knowledge Succinct Non-Interactive Arguments of Knowledge (zk-SNARKs) allow a Prover to convince a Verifier that a statement is true without revealing secret inputs (witnesses).

#### Mathematical Invariants:
1. **R1CS (Rank-1 Constraint System)**: Vector constraints of form $(A \\cdot s) \\times (B \\cdot s) = (C \\cdot s)$.
2. **Groth16 Proving Scheme**: Pairing-based zero-knowledge proof system yielding 128-byte proof sizes.`,
        codeSnippet: `// Circom ZK Circuit for proving knowledge of secret factors
pragma circom 2.0.0;

template Multiplier2() {
    signal input a;
    signal input b;
    signal output c;
    c <== a * b; // Enforces R1CS constraint
}
component main = Multiplier2();`,
        quizQuestions: [
          {
            id: 'cs15-t1-q1',
            question: 'What is the primary characteristic of Rank-1 Constraint Systems (R1CS) in zk-SNARK circuit construction?',
            options: [
              'System of linear constraints enforcing (A · s) * (B · s) = (C · s) over finite fields',
              'RSA public key encryption algorithm',
              'Floating point division inside C++ kernels',
              'Plaintext string concatenation',
            ],
            correctIndex: 0,
            explanation: 'R1CS form structures arithmetic constraints into quadratic polynomials evaluated over prime fields.',
            remedialVideoId: 'jhXCTbFnK8o',
            remedialVideoTitle: 'R1CS Constraints & Circom Circuits',
            remedialConceptNote: 'R1CS enforces A * B = C constraints over witness vectors.',
          },
        ],
        flashcards: [
          { id: 'fc-zk1', front: 'What is zk-SNARK?', back: 'Zero-Knowledge Succinct Non-Interactive Argument of Knowledge.' },
          { id: 'fc-zk2', front: 'What is a Witness in ZK?', back: 'The private secret input known only to the prover.' }
        ],
        tryHackMeRoom: {
          roomTitle: 'Circom Circuit Audit Lab',
          category: 'Cryptography',
          difficulty: 'INSANE (IIT GRADE)',
          estimatedTime: '60 min',
          recommendedRole: 'ZK Cryptographer',
          targetIp: '10.10.28.20',
          targetDomain: 'zk.ghost.local',
          initialTerminalLogs: `[GHOST ZK LAB] Connected to 10.10.28.20. Type 'circom --version'`,
          userFlag: 'GHOST{CIRCOM_GROTH16_ZK_PROOF_2026}',
          rootFlag: 'GHOST{PLONK_PAIRING_VERIFIER_ROOT_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Compile Circom Circuit & Generate Proof',
              theoryMarkdown: `Generate witness file and run SnarkJS proof verification.`,
              learningObjectives: ['Verify ZK Groth16 proof'],
              questions: [
                {
                  qId: 'zk-q1',
                  prompt: 'Submit USER FLAG:',
                  correctAnswer: 'GHOST{CIRCOM_GROTH16_ZK_PROOF_2026}',
                  hint: 'Run "snarkjs groth16 prove" then "cat /user.txt"',
                  aiExplanationHint: 'Run snarkjs in terminal.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-15 Zero-Knowledge Proofs Final Exam',
      passingScore: 85,
      questions: [],
      finalRootFlagChallenge: {
        prompt: 'Submit ZK Proofs Root Flag:',
        correctFlag: 'GHOST{ZK_CRYPOGRAPHY_MASTER_GRADUATE_2026}',
        hint: 'Audit elliptic curve pairing equation.',
      },
    },
  },

  'CS-16': {
    courseCode: 'CS-16',
    courseTitle: 'Malware Reverse Engineering',
    topics: [
      {
        topicId: 'cs16-t1',
        topicTitle: 'Topic 1: Ghidra Decompilation, x64dbg Assembly Analysis & Anti-Disassembly Bypass',
        duration: '50 mins',
        youtubeVideoId: 'qtoS3CG6ht0',
        youtubeChannel: 'LiveOverflow',
        backupVideoId: '3Kq1MIfTWCE',
        videoTitle: 'Reverse Engineering with Ghidra - NSA Binary Analysis Tool',
        autoNotesMarkdown: `### Malware Reverse Engineering (IIT Cyber Standard)

Static and dynamic binary analysis allows security researchers to disassemble compiled ELF/PE executables, reconstruct control flow graphs (CFG), and neutralize anti-debugging techniques.

#### Anti-Analysis Bypass Techniques:
1. **IsDebuggerPresent Check**: Bypassing PEB (Process Environment Block) \`BeingDebugged\` flag checks.
2. **Process Injection**: Reconstructing \`VirtualAllocEx\` -> \`WriteProcessMemory\` -> \`CreateRemoteThread\` API call chains.`,
        codeSnippet: `// x64 Assembly Anti-Debugging Check Bypass
mov rax, gs:[60h]      ; Access PEB
cmp byte ptr [rax+2], 0 ; Check PEB.BeingDebugged
jne debug_detected     ; Bypass branch during patch`,
        quizQuestions: [
          {
            id: 'cs16-t1-q1',
            question: 'In 64-bit Windows malware reverse engineering, which PEB structure field is commonly inspected by anti-debugging malware?',
            options: [
              'BeingDebugged byte at offset 0x02 inside PEB structure',
              'System wall clock time',
              'HTML document title',
              'Audio volume mixer level',
            ],
            correctIndex: 0,
            explanation: 'The BeingDebugged flag at PEB+0x02 is set to 1 by Windows when a debugger (x64dbg) is attached.',
            remedialVideoId: '3Kq1MIfTWCE',
            remedialVideoTitle: 'Anti-Debugging Techniques in x64 Assembly',
            remedialConceptNote: 'Patch PEB.BeingDebugged byte to 0 to bypass checks.',
          },
        ],
        flashcards: [
          { id: 'fc-rev1', front: 'What is Ghidra?', back: 'NSA open-source software reverse engineering suite providing SRE decompilation.' },
          { id: 'fc-rev2', front: 'What is PEB?', back: 'Process Environment Block, containing process metadata and debugging state flags.' }
        ],
        tryHackMeRoom: {
          roomTitle: 'Ghidra Binary Reverse Lab',
          category: 'Reverse Engineering',
          difficulty: 'INSANE (OSCP / IIT GRADE)',
          estimatedTime: '80 min',
          recommendedRole: 'Malware Analyst',
          targetIp: '10.10.29.15',
          targetDomain: 're.ghost.local',
          initialTerminalLogs: `[GHOST REVERSE LAB] Connected to 10.10.29.15. Type 'ghidra_headless . bin_sample'`,
          userFlag: 'GHOST{GHIDRA_X64DBG_ANTI_DEBUG_BYPASS_2026}',
          rootFlag: 'GHOST{KERNEL_DRIVER_ROOTKIT_REVERSE_ROOT_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Patch Anti-Debug Check and Extract Flag',
              theoryMarkdown: `Decompile binary sample in Ghidra headless mode and extract user flag.`,
              learningObjectives: ['Decompile binary and patch anti-debug branch'],
              questions: [
                {
                  qId: 're-q1',
                  prompt: 'Submit USER FLAG:',
                  correctAnswer: 'GHOST{GHIDRA_X64DBG_ANTI_DEBUG_BYPASS_2026}',
                  hint: 'Run "python3 patch_binary.py" then "cat /user.txt"',
                  aiExplanationHint: 'Run patch script in terminal.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-16 Malware Reverse Engineering Final Exam',
      passingScore: 85,
      questions: [],
      finalRootFlagChallenge: {
        prompt: 'Submit Reverse Engineering Root Flag:',
        correctFlag: 'GHOST{MALWARE_REVERSE_ENGINEERING_GRADUATE_2026}',
        hint: 'Examine rootkit IOFunc dispatch table.',
      },
    },
  },

  'CS-17': {
    courseCode: 'CS-17',
    courseTitle: 'GitOps & Immutable Infrastructure',
    topics: [
      {
        topicId: 'cs17-t1',
        topicTitle: 'Topic 1: Declarative Cluster Deployment with ArgoCD, Flux v2 & OpenTofu Remote Locks',
        duration: '40 mins',
        youtubeVideoId: 'j5Zsa_eOXeY',
        youtubeChannel: 'freeCodeCamp.org',
        backupVideoId: 'd6WC5n9G_sM',
        videoTitle: 'DevOps & GitOps Engineering Course for Beginners',
        autoNotesMarkdown: `### GitOps & Immutable Infrastructure (IIT DevOps Standard)

GitOps treats Git repositories as the single source of truth for infrastructure state. Continuous Delivery operators (ArgoCD / Flux) continuously reconcile actual cluster state with Git declarative manifests.

#### Core GitOps Principles:
1. **Declarative Configuration**: All infrastructure described in versioned YAML/HCL files.
2. **Automated Drift Correction**: ArgoCD detects manual cluster edits and automatically reverts state back to Git commit state.`,
        codeSnippet: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: prod-cluster
spec:
  project: default
  source:
    repoURL: 'https://github.com/ghost/infra.git'
    targetRevision: HEAD
    path: k8s-manifests
  destination:
    server: 'https://kubernetes.default.svc'
  syncPolicy:
    automated:
      prune: true
      selfHeal: true`,
        quizQuestions: [
          {
            id: 'cs17-t1-q1',
            question: 'What ArgoCD sync policy feature automatically overrides and reverts unauthorized manual changes made directly via kubectl to match Git state?',
            options: [
              'Self-Healing (selfHeal: true)',
              'Manual Approval Popup',
              'Auto-Scaling Horizontal Pod Autoscaler',
              'Port Forwarding Proxy',
            ],
            correctIndex: 0,
            explanation: 'selfHeal automatically detects cluster drift and reapplies Git repository state.',
            remedialVideoId: 'd6WC5n9G_sM',
            remedialVideoTitle: 'ArgoCD Self-Healing Drift Reconciliation',
            remedialConceptNote: 'Self-healing enforces Git as single source of truth.',
          },
        ],
        flashcards: [
          { id: 'fc-git1', front: 'What is GitOps?', back: 'Infrastructure automation pattern using Git commits as single source of truth for deployments.' },
          { id: 'fc-git2', front: 'What is ArgoCD Self-Healing?', back: 'Automated reconciliation reverting manual cluster edits back to Git target state.' }
        ],
        tryHackMeRoom: {
          roomTitle: 'ArgoCD Reconciliation Sandbox',
          category: 'DevOps & GitOps',
          difficulty: 'HARD (IIT GRADE)',
          estimatedTime: '45 min',
          recommendedRole: 'DevOps Lead Architect',
          targetIp: '10.10.30.10',
          targetDomain: 'gitops.ghost.local',
          initialTerminalLogs: `[GHOST GITOPS LAB] Connected to 10.10.30.10. Type 'argocd app list'`,
          userFlag: 'GHOST{ARGOCD_GITOPS_RECONCILIATION_2026}',
          rootFlag: 'GHOST{OPENTOFU_IMMUTABLE_INFRA_ROOT_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Trigger GitOps Sync and Verify Flag',
              theoryMarkdown: `Run \`argocd app sync prod-cluster\` and capture flag.`,
              learningObjectives: ['Sync cluster state with Git source of truth'],
              questions: [
                {
                  qId: 'git-q1',
                  prompt: 'Submit USER FLAG:',
                  correctAnswer: 'GHOST{ARGOCD_GITOPS_RECONCILIATION_2026}',
                  hint: 'Run "argocd app sync prod-cluster" then "cat /user.txt"',
                  aiExplanationHint: 'Run argocd CLI in terminal.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-17 GitOps Final Exam',
      passingScore: 85,
      questions: [],
      finalRootFlagChallenge: {
        prompt: 'Submit GitOps Root Flag:',
        correctFlag: 'GHOST{GITOPS_IMMUTABLE_INFRA_GRADUATE_2026}',
        hint: 'Examine OpenTofu state locking mechanism.',
      },
    },
  },

  'CS-18': {
    courseCode: 'CS-18',
    courseTitle: 'Real-Time Petabyte Stream Processing',
    topics: [
      {
        topicId: 'cs18-t1',
        topicTitle: 'Topic 1: Apache Flink Stateful Streams, Kafka Exactly-Once Semantics (EOS) & Iceberg',
        duration: '50 mins',
        youtubeVideoId: 'R873BlNVUB4',
        youtubeChannel: 'Hussein Nasser',
        backupVideoId: '06iRM1Ghr1k',
        videoTitle: 'Apache Kafka Crash Course & Distributed Streaming Architecture',
        autoNotesMarkdown: `### Real-Time Petabyte Stream Processing (IIT Data Engineering Standard)

Stream processing platforms (Apache Flink & Apache Kafka) process millions of events per second with sub-10ms latency using event-time sliding windows and Chandy-Lamport stateful checkpointing.

#### Key Invariants:
1. **Exactly-Once Semantics (EOS)**: Flink uses Two-Phase Commit (2PC) protocol combined with Kafka transactional producers.
2. **Apache Iceberg Lakehouse**: ACID transactions and metadata manifests over object storage (S3/GCS).`,
        codeSnippet: `// Apache Flink Stateful Event Time Window Processing
DataStream<TransactionEvent> stream = env.addSource(new FlinkKafkaConsumer<>("trades", schema, props));

stream
  .keyBy(TransactionEvent::getAccountId)
  .window(TumblingEventTimeWindows.of(Time.seconds(5)))
  .aggregate(new HighFrequencyAggregator());`,
        quizQuestions: [
          {
            id: 'cs18-t1-q1',
            question: 'How does Apache Flink guarantee Exactly-Once Semantics (EOS) during node failures in distributed stream processing?',
            options: [
              'By utilizing Asynchronous Barrier Snapshotting (Chandy-Lamport algorithm) paired with Two-Phase Commit sinks',
              'By dropping all duplicate events permanently',
              'By storing all events in single-node MySQL table',
              'By restarting the stream from beginning every 10 seconds',
            ],
            correctIndex: 0,
            explanation: 'Flink injects checkpoint barriers into stream channels, taking distributed state snapshots without stopping stream execution.',
            remedialVideoId: '06iRM1Ghr1k',
            remedialVideoTitle: 'Flink Chandy-Lamport Checkpointing Algorithm',
            remedialConceptNote: 'Checkpoint barriers preserve state alignment across parallel workers.',
          },
        ],
        flashcards: [
          { id: 'fc-stream1', front: 'What is EOS in Kafka/Flink?', back: 'Exactly-Once Semantics, guaranteeing every stream record is processed once and only once.' },
          { id: 'fc-stream2', front: 'What is Apache Iceberg?', back: 'An open table format for huge analytic datasets providing ACID transactions over lakehouses.' }
        ],
        tryHackMeRoom: {
          roomTitle: 'Apache Flink Stream Pipeline Lab',
          category: 'Data Engineering',
          difficulty: 'INSANE (IIT GRADE)',
          estimatedTime: '60 min',
          recommendedRole: 'Data Platform Architect',
          targetIp: '10.10.31.20',
          targetDomain: 'flink.ghost.local',
          initialTerminalLogs: `[GHOST FLINK LAB] Connected to 10.10.31.20. Type 'flink list'`,
          userFlag: 'GHOST{FLINK_CHANDY_LAMPORT_CHECKPOINT_2026}',
          rootFlag: 'GHOST{KAFKA_EXACTLY_ONCE_TRANSACTION_ROOT_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Run Flink Streaming Job and Capture Flag',
              theoryMarkdown: `Submit Flink stream job and verify state checkpointing.`,
              learningObjectives: ['Audit Flink stream job state'],
              questions: [
                {
                  qId: 'flink-q1',
                  prompt: 'Submit USER FLAG:',
                  correctAnswer: 'GHOST{FLINK_CHANDY_LAMPORT_CHECKPOINT_2026}',
                  hint: 'Run "flink run job.jar" then "cat /user.txt"',
                  aiExplanationHint: 'Run flink job in terminal.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-18 Stream Processing Final Exam',
      passingScore: 85,
      questions: [],
      finalRootFlagChallenge: {
        prompt: 'Submit Stream Processing Root Flag:',
        correctFlag: 'GHOST{STREAM_PROCESSING_GRADUATE_2026}',
        hint: 'Inspect Kafka partition offset metadata.',
      },
    },
  },

  'CS-19': {
    courseCode: 'CS-19',
    courseTitle: 'Vulkan Rendering & Game Engines',
    topics: [
      {
        topicId: 'cs19-t1',
        topicTitle: 'Topic 1: Vulkan Pipeline Barriers, Ray Tracing Acceleration Structures & Memory Allocator',
        duration: '50 mins',
        youtubeVideoId: 'EXgXMa5kapI',
        youtubeChannel: 'The Cherno',
        backupVideoId: 'bUUZ1iD9_e4',
        videoTitle: 'Vulkan Graphics Pipeline & 3D Engine Architecture',
        autoNotesMarkdown: `### Vulkan Graphics Rendering & Ray Tracing Engine (IIT Game Engine Standard)

Vulkan is an explicit low-overhead graphics API providing direct developer control over GPU queue submissions, pipeline barriers, and memory allocation.

#### Key Mechanics:
1. **Pipeline Barriers**: Explicit execution and memory barriers synchronization across compute/graphics queues.
2. **Ray Tracing Extensions**: BVH (Bounding Volume Hierarchy) Top-Level (TLAS) and Bottom-Level (BLAS) acceleration structures.`,
        codeSnippet: `// Vulkan Pipeline Barrier Memory Synchronization
VkMemoryBarrier memoryBarrier = {};
memoryBarrier.sType = VK_STRUCTURE_TYPE_MEMORY_BARRIER;
memoryBarrier.srcAccessMask = VK_ACCESS_SHADER_WRITE_BIT;
memoryBarrier.dstAccessMask = VK_ACCESS_SHADER_READ_BIT;

vkCmdPipelineBarrier(
    commandBuffer,
    VK_PIPELINE_STAGE_COMPUTE_SHADER_BIT,
    VK_PIPELINE_STAGE_FRAGMENT_SHADER_BIT,
    0, 1, &memoryBarrier, 0, nullptr, 0, nullptr
);`,
        quizQuestions: [
          {
            id: 'cs19-t1-q1',
            question: 'Why are explicit pipeline barriers (\`vkCmdPipelineBarrier\`) required in Vulkan when sharing resources between compute and graphics shaders?',
            options: [
              'Vulkan drivers perform zero implicit synchronization, leaving execution order and memory hazards entirely to developer control',
              'To encrypt 3D textures with AES-256',
              'Because GPUs execute code sequentially one line at a time',
              'To allow Windows mouse cursor rendering',
            ],
            correctIndex: 0,
            explanation: 'Vulkan eliminates driver overhead by delegating execution stage synchronization and cache flushing directly to the application.',
            remedialVideoId: 'bUUZ1iD9_e4',
            remedialVideoTitle: 'Vulkan Pipeline Barrier Synchronization',
            remedialConceptNote: 'Explicit barriers flush GPU L2 cache between queue stages.',
          },
        ],
        flashcards: [
          { id: 'fc-vulkan1', front: 'What is BLAS and TLAS in Vulkan RT?', back: 'BLAS holds geometric triangles; TLAS holds transformed instance references.' },
          { id: 'fc-vulkan2', front: 'Why use Vulkan over OpenGL?', back: 'Low CPU overhead, explicit multi-threaded queue submission, and direct memory control.' }
        ],
        tryHackMeRoom: {
          roomTitle: 'Vulkan Ray Tracing Sandbox',
          category: 'Game Engines',
          difficulty: 'INSANE (IIT GRADE)',
          estimatedTime: '60 min',
          recommendedRole: 'Game Engine Programmer',
          targetIp: '10.10.32.10',
          targetDomain: 'vulkan.ghost.local',
          initialTerminalLogs: `[GHOST VULKAN LAB] Connected to 10.10.32.10. Type './vulkan_rt_engine'`,
          userFlag: 'GHOST{VULKAN_PIPELINE_BARRIER_RAY_TRACING_2026}',
          rootFlag: 'GHOST{ECS_MEMORY_POOL_ALLOCATOR_ROOT_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Execute Vulkan Engine and Capture Flag',
              theoryMarkdown: `Build BVH acceleration structure and run ray tracer.`,
              learningObjectives: ['Audit Vulkan RT pipeline'],
              questions: [
                {
                  qId: 'vulkan-q1',
                  prompt: 'Submit USER FLAG:',
                  correctAnswer: 'GHOST{VULKAN_PIPELINE_BARRIER_RAY_TRACING_2026}',
                  hint: 'Run "./vulkan_rt_engine" then "cat /user.txt"',
                  aiExplanationHint: 'Run vulkan binary in terminal.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-19 Vulkan Game Engine Final Exam',
      passingScore: 85,
      questions: [],
      finalRootFlagChallenge: {
        prompt: 'Submit Game Engine Root Flag:',
        correctFlag: 'GHOST{VULKAN_GAME_ENGINE_GRADUATE_2026}',
        hint: 'Inspect BVH acceleration structure root node.',
      },
    },
  },

  'CS-20': {
    courseCode: 'CS-20',
    courseTitle: 'Hardware Side-Channel Defense',
    topics: [
      {
        topicId: 'cs20-t1',
        topicTitle: 'Topic 1: Differential Power Analysis (DPA), Spectre CPU Speculative Execution & Mitigation',
        duration: '40 mins',
        youtubeVideoId: '_qvOlL8nhN4',
        youtubeChannel: 'Computerphile / Dr. Steve Bagley',
        backupVideoId: 'jNC9LPc3BI0',
        videoTitle: 'CPUs Are Out of Order: Spectre, Meltdown & Hardware Architecture',
        autoNotesMarkdown: `### Hardware Side-Channel Defense (IIT Hardware Security Standard)

Side-channel attacks exploit physical implementation characteristics (power consumption, electromagnetic radiation, CPU cache timing) to extract secret cryptographic keys without breaking mathematical algorithms.

#### Primary Hardware Attack Vectors:
1. **Differential Power Analysis (DPA)**: Statistical analysis of power trace variance during AES S-box lookup operations.
2. **Spectre V1 (Bounds Check Bypass)**: Exploits CPU branch predictors and speculative execution to leak out-of-bounds kernel memory via L1 cache side-channels.`,
        codeSnippet: `// Spectre V1 Mitigation via Speculation Barrier (lfence)
if (x < array1_size) {
    // Insert speculation barrier to prevent CPU branch predictor speculation
    _mm_lfence();
    y = array2[array1[x] * 512];
}`,
        quizQuestions: [
          {
            id: 'cs20-t1-q1',
            question: 'What x86 assembly instruction serves as a CPU speculation barrier to neutralize Spectre V1 bounds check bypass attacks?',
            options: [
              'LFENCE (Load Fence)',
              'NOP (No Operation)',
              'MOV (Move Data)',
              'JMP (Jump Unconditional)',
            ],
            correctIndex: 0,
            explanation: 'LFENCE forces speculative execution to halt until all previous load instructions have retired, blocking branch prediction leaks.',
            remedialVideoId: 'jNC9LPc3BI0',
            remedialVideoTitle: 'Spectre Speculation Barriers & LFENCE',
            remedialConceptNote: 'LFENCE serializes load operations to stop speculative execution.',
          },
        ],
        flashcards: [
          { id: 'fc-hw1', front: 'What is Spectre V1?', back: 'Bounds Check Bypass exploiting CPU branch prediction to load secrets into L1 cache.' },
          { id: 'fc-hw2', front: 'How to mitigate Spectre V1 in code?', back: 'Insert speculation barrier instructions like `_mm_lfence()` before array indexing.' }
        ],
        tryHackMeRoom: {
          roomTitle: 'Spectre Side-Channel Sandbox',
          category: 'Hardware Security',
          difficulty: 'INSANE (IIT GRADE)',
          estimatedTime: '60 min',
          recommendedRole: 'Hardware Security Engineer',
          targetIp: '10.10.33.15',
          targetDomain: 'hardware.ghost.local',
          initialTerminalLogs: `[GHOST HARDWARE LAB] Connected to 10.10.33.15. Type './spectre_exploit'`,
          userFlag: 'GHOST{SPECTRE_SIDE_CHANNEL_LFENCE_2026}',
          rootFlag: 'GHOST{DPA_POWER_TRACE_AES_KEY_ROOT_2026}',
          tasks: [
            {
              taskId: 'task-1',
              taskTitle: 'Task 1: Run Spectre Cache Attack and Capture Secret Flag',
              theoryMarkdown: `Measure flush-reload cache hit timing and capture secret key.`,
              learningObjectives: ['Audit CPU cache timing side-channel'],
              questions: [
                {
                  qId: 'hw-q1',
                  prompt: 'Submit USER FLAG:',
                  correctAnswer: 'GHOST{SPECTRE_SIDE_CHANNEL_LFENCE_2026}',
                  hint: 'Run "./spectre_exploit" then "cat /user.txt"',
                  aiExplanationHint: 'Run spectre exploit binary in terminal.',
                },
              ],
            },
          ],
        },
      },
    ],
    finalExam: {
      examTitle: 'CS-20 Hardware Security Final Exam',
      passingScore: 85,
      questions: [],
      finalRootFlagChallenge: {
        prompt: 'Submit Hardware Security Root Flag:',
        correctFlag: 'GHOST{HARDWARE_SIDE_CHANNEL_GRADUATE_2026}',
        hint: 'Filter electromagnetic noise in trace signal.',
      },
    },
  },
};
