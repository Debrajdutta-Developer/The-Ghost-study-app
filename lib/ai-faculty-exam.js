import { GoogleGenAI } from '@google/genai';

/**
 * DYNAMIC AI FACULTY QUALIFICATION EXAM ENGINE
 * Synthesizes a unique 10-question stream-tailored evaluation exam per applicant/IP using Gemini.
 */

let aiClient = null;
function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY || process.env.KEY || process.env.GEMINI_KEY || process.env.API_KEY;
  if (!aiClient && apiKey) {
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

const STREAM_TITLES = {
  AI_ML: 'Advanced AI, LLMs & Agentic Systems (CS-01)',
  CYBER_SEC: 'Offensive Cyber Security & Zero-Trust Architecture (CS-02)',
  QUANTUM_COMP: 'Quantum Computing & Post-Quantum Cryptography (CS-03)',
  CLOUD_K8S: 'Cloud Architecture, Microservices & Distributed Kubernetes (CS-04)',
  HFT_SYSTEMS: 'High-Frequency Trading & Ultra-Low Latency C++ Systems (CS-05)',
  EBPF_LINUX: 'eBPF Kernel Probing & Linux Systems Performance (CS-06)',
  COMPILERS: 'Compiler Construction, LLVM & Program Analysis (CS-10)',
  CUSTOM: 'Custom Specialization Track',
};

function getFallbackQuestions(streamType = 'AI_ML', customCourseName = '') {
  const normalizedStream = (streamType || 'AI_ML').toUpperCase();

  if (normalizedStream === 'CYBER_SEC') {
    return [
      {
        id: 1,
        question: 'What is the primary architectural principle of a Zero-Trust Network Architecture (ZTNA)?',
        options: [
          'Never trust, always verify every request regardless of origin or network location',
          'Trust all traffic originating inside the corporate firewall',
          'Use WPA2 WiFi passwords for all internal server racks',
          'Disable SSL certificates for internal microservices to improve speed'
        ],
        correctIndex: 0
      },
      {
        id: 2,
        question: 'In modern offensive security, how does a Return-Oriented Programming (ROP) attack bypass Data Execution Prevention (DEP/NX)?',
        options: [
          'Chains existing executable code snippets (gadgets) ending in ret instructions within valid memory',
          'Injects raw shellcode into the stack and executes it directly',
          'Brute-forces the SSH private key using GPU clusters',
          'Sends malicious HTTP GET requests to overwrite kernel drivers'
        ],
        correctIndex: 0
      },
      {
        id: 3,
        question: 'Which SPIFFE/SPIRE component is responsible for attesting node identity in Kubernetes zero-trust environments?',
        options: [
          'SPIRE Agent running as a DaemonSet on each node',
          'Standard Nginx ingress controller',
          'Docker container entrypoint shell script',
          'Self-signed TLS certificate in browser cookies'
        ],
        correctIndex: 0
      },
      {
        id: 4,
        question: 'How does Address Space Layout Randomization (ASLR) mitigate buffer overflow exploits?',
        options: [
          'Randomizes key data area locations (stack, heap, libraries) in process address space',
          'Encrypts CPU cache memory using AES-256',
          'Blocks external IP addresses after 3 failed login attempts',
          'Deletes binary files upon execution completion'
        ],
        correctIndex: 0
      },
      {
        id: 5,
        question: 'In OAuth 2.0 / OIDC security, what vulnerability does the PKCE (Proof Key for Code Exchange) extension prevent?',
        options: [
          'Authorization code interception attacks on public clients',
          'SQL injection in database queries',
          'Cross-Site Scripting (XSS) in DOM elements',
          'Distributed Denial of Service (DDoS) traffic amplification'
        ],
        correctIndex: 0
      },
      {
        id: 6,
        question: 'What is the primary function of eBPF XDP (eXpress Data Path) in DDoS mitigation?',
        options: [
          'Drops malicious packets directly in network driver DMA memory before kernel socket buffer allocation',
          'Compresses incoming UDP packets using GZIP',
          'Reroutes traffic to Google DNS servers',
          'Sends email alerts to system administrators'
        ],
        correctIndex: 0
      },
      {
        id: 7,
        question: 'Which cryptographic mechanism provides Forward Secrecy in TLS 1.3 key exchange?',
        options: [
          'Ephemeral Diffie-Hellman (ECDHE)',
          'Static RSA private keys stored on disk',
          'MD5 hashing of session tokens',
          'Preshared plaintext passwords'
        ],
        correctIndex: 0
      },
      {
        id: 8,
        question: 'What type of vulnerability occurs when an application parses untrusted XML input with external entity references enabled?',
        options: [
          'XML External Entity (XXE) injection leading to SSRF or file disclosure',
          'Cross-Site Request Forgery (CSRF)',
          'Server-Side Template Injection (SSTI)',
          'Heap Spraying Execution'
        ],
        correctIndex: 0
      },
      {
        id: 9,
        question: 'In Kerberos authentication, what ticket does a client request from the KDC to access a specific network service?',
        options: [
          'Service Ticket (ST) obtained using a Ticket Granting Ticket (TGT)',
          'Public RSA Certificate',
          'JWT Access Token',
          'SAML Response Assertion'
        ],
        correctIndex: 0
      },
      {
        id: 10,
        question: 'How does DNS over HTTPS (DoH) protect user privacy during domain resolution?',
        options: [
          'Encrypts DNS queries and responses within HTTPS sessions to prevent ISP snooping',
          'Disables domain name lookups and uses IP addresses only',
          'Stores all IP addresses in local host files',
          'Replaces IPv4 with IPv6 addresses'
        ],
        correctIndex: 0
      }
    ];
  }

  if (normalizedStream === 'QUANTUM_COMP') {
    return [
      {
        id: 1,
        question: 'How does Kyber (ML-KEM) lattice-based cryptography resist quantum attacks?',
        options: [
          'Relies on the computational hardness of the Module Learning With Errors (M-LWE) problem',
          'Uses 8192-bit RSA prime factorization',
          'Requires physical fiber optic quantum key distribution (QKD) hardware',
          'Uses SHA-256 hashing for all asymmetric keys'
        ],
        correctIndex: 0
      },
      {
        id: 2,
        question: 'What is the function of Shor\'s Algorithm on a fault-tolerant quantum computer?',
        options: [
          'Solves prime factorization and discrete logarithms in polynomial time, breaking RSA & ECC',
          'Speeds up database search from O(N) to O(log N)',
          'Simulates weather patterns on classical supercomputers',
          'Encrypts files using quantum entanglement'
        ],
        correctIndex: 0
      },
      {
        id: 3,
        question: 'In quantum error correction, what is a Surface Code?',
        options: [
          'A 2D lattice of physical qubits that encodes logical qubits to tolerate physical gate errors below threshold',
          'A web browser stylesheet for quantum simulators',
          'An operating system kernel written in Q#',
          'A compression algorithm for quantum state vectors'
        ],
        correctIndex: 0
      },
      {
        id: 4,
        question: 'How does Grover\'s Search Algorithm impact symmetric key cryptography (like AES-256)?',
        options: [
          'Provides quadratic speedup O(√N), reducing effective security of AES-128 to 64 bits (mitigated by AES-256)',
          'Instantly breaks AES-256 in 1 step',
          'Has zero impact on symmetric ciphers',
          'Replaces AES with Caesar ciphers'
        ],
        correctIndex: 0
      },
      {
        id: 5,
        question: 'What is Quantum Teleportation in quantum information theory?',
        options: [
          'Transfer of an unknown quantum state using shared entanglement and classical communication channels',
          'Instantaneous faster-than-light physical matter transportation',
          'Streaming video files via quantum satellites',
          'Copying a qubit without destroying the original'
        ],
        correctIndex: 0
      },
      {
        id: 6,
        question: 'Why is the No-Cloning Theorem fundamental to quantum mechanics?',
        options: [
          'Proves it is impossible to create an identical copy of an arbitrary unknown quantum state',
          'Forbids using quantum computers for commercial cloud services',
          'Prevents quantum computers from running classical algorithms',
          'Requires all qubits to be cooled to absolute zero'
        ],
        correctIndex: 0
      },
      {
        id: 7,
        question: 'Which NIST Post-Quantum Cryptography (PQC) standard is designated for Digital Signatures?',
        options: [
          'Dilithium (ML-DSA) / Falcon (FN-DSA)',
          'RSA-4096',
          'ECDSA P-384',
          'AES-GCM-256'
        ],
        correctIndex: 0
      },
      {
        id: 8,
        question: 'What is the role of a Hadamard Gate (H) in a quantum circuit?',
        options: [
          'Puts a basis state qubit (|0⟩ or |1⟩) into an equal superposition state (|0⟩ + |1⟩)/√2',
          'Measures the qubit value and outputs a classical bit',
          'Applies a 90-degree phase shift along the Z-axis',
          'Deletes the qubit from the quantum register'
        ],
        correctIndex: 0
      },
      {
        id: 9,
        question: 'In Variational Quantum Eigensolver (VQE) algorithms, what is the role of the classical optimizer?',
        options: [
          'Iteratively adjusts quantum circuit parameters (ansatz) to minimize expected energy evaluation',
          'Compiles Python code into machine code',
          'Generates random seed values for classical pseudo-random number generators',
          'Controls GPU fan speeds'
        ],
        correctIndex: 0
      },
      {
        id: 10,
        question: 'What is Quantum Decoherence?',
        options: [
          'Loss of quantum coherence caused by unwanted environmental interactions and noise',
          'The process of turning on a quantum processor',
          'Connecting quantum computers via WiFi',
          'A hardware upgrade for superconducting transmons'
        ],
        correctIndex: 0
      }
    ];
  }

  // Default / AI_ML / Other
  return [
    {
      id: 1,
      question: 'In FlashAttention v2, how are GPU SRAM memory bottlenecks mitigated during QKV matrix multiplication?',
      options: [
        'Tiling attention computation into SRAM blocks without writing full N x N matrices to HBM',
        'Converting float16 matrices into float64 double precision',
        'Storing attention matrices in Redis distributed cluster',
        'Executing attention in CPU RAM via PCIe bus'
      ],
      correctIndex: 0
    },
    {
      id: 2,
      question: 'What is the primary advantage of eBPF XDP (eXpress Data Path) over traditional iptables packet filtering?',
      options: [
        'Packet processing occurs directly in the network driver before kernel socket allocation',
        'XDP bypasses CPU execution by running on sound card hardware',
        'XDP compresses packets using zip compression',
        'XDP replaces TCP with HTTP 1.1'
      ],
      correctIndex: 0
    },
    {
      id: 3,
      question: 'How does Kyber ML-KEM lattice-based key encapsulation protect against quantum computing attacks?',
      options: [
        'Relies on the hardness of Learning With Errors (LWE) over module lattices',
        'Uses classical RSA 4096-bit prime factorization',
        'Requires physical optical fiber connections',
        'Encrypts data using 128-bit Caesar cipher'
      ],
      correctIndex: 0
    },
    {
      id: 4,
      question: 'In Raft consensus protocol, what happens when a follower node experiences an election timeout?',
      options: [
        'Transitions to Candidate state, increments term, and requests votes from peers',
        'Shuts down the node immediately',
        'Wipes the cluster state database',
        'Promotes itself to cluster root without voting'
      ],
      correctIndex: 0
    },
    {
      id: 5,
      question: 'What is the purpose of Rotary Position Embeddings (RoPE) in modern LLM decoders?',
      options: [
        'Encodes relative position by rotating Query and Key vectors in complex space',
        'Generates random numbers for model initialization',
        'Compresses vocabulary size from 32k to 100 tokens',
        'Filters out offensive profanity'
      ],
      correctIndex: 0
    },
    {
      id: 6,
      question: 'Which zero-trust component provides workload identity attestation in cloud-native environments?',
      options: [
        'SPIFFE / SPIRE attestation agent',
        'Standard Basic HTTP Auth',
        'Self-signed cookie in local storage',
        'Hardcoded API keys in environment variables'
      ],
      correctIndex: 0
    },
    {
      id: 7,
      question: 'In zero-knowledge proofs (zk-SNARKs), what is the function of the proving key?',
      options: [
        'Allows the prover to generate a succinct proof without revealing secret inputs',
        'Decrypts the user payload into plaintext',
        'Acts as a master database password',
        'Measures network bandwidth speed'
      ],
      correctIndex: 0
    },
    {
      id: 8,
      question: 'What mechanism prevents lock contention in high-performance lock-free queues?',
      options: [
        'Atomic Compare-And-Swap (CAS) instructions',
        'Global Mutex locks on every read operation',
        'Single-threaded event loop with sleep delays',
        'Writing state to disk after every message'
      ],
      correctIndex: 0
    },
    {
      id: 9,
      question: 'In LLVM compiler backend architecture, what role does Intermediate Representation (IR) perform?',
      options: [
        'Provides a strongly-typed, target-independent representation for optimization passes',
        'Translates C++ directly into Python bytecode',
        'Renders HTML web graphics',
        'Parses user input from web forms'
      ],
      correctIndex: 0
    },
    {
      id: 10,
      question: 'How does PageAttention in vLLM prevent VRAM fragmentation during LLM serving?',
      options: [
        'Partitions KV cache memory into paged virtual memory blocks similar to OS paging',
        'Deletes KV cache after every single word generated',
        'Increases GPU clock speed dynamically',
        'Stores KV cache on external USB drives'
      ],
      correctIndex: 0
    }
  ];
}

function seedRandom(seedStr) {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = ((hash << 5) - hash) + seedStr.charCodeAt(i);
    hash |= 0;
  }
  return function() {
    hash = (hash * 9301 + 49297) % 233280;
    return Math.abs(hash / 233280);
  };
}

function shuffleQuestionOptions(questions, rng = Math.random) {
  if (!Array.isArray(questions)) return [];
  
  // Clone and shuffle questions list
  const shuffledQuestions = [...questions];
  for (let i = shuffledQuestions.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffledQuestions[i], shuffledQuestions[j]] = [shuffledQuestions[j], shuffledQuestions[i]];
  }

  return shuffledQuestions.map((q, idx) => {
    const options = Array.isArray(q.options) ? [...q.options] : [];
    if (options.length < 4) return q;
    
    const correctIdx = typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex < options.length ? q.correctIndex : 0;
    const originalCorrectOption = options[correctIdx];

    // Fisher-Yates shuffle options
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }

    const newCorrectIndex = options.indexOf(originalCorrectOption);

    return {
      id: idx + 1,
      question: q.question,
      options,
      correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0,
    };
  });
}

export async function generateFacultyExam(applicantData = {}, ipAddress = '127.0.0.1') {
  const {
    fullName = 'Faculty Candidate',
    qualification = 'Ph.D. / M.Tech',
    streamType = 'AI_ML',
    customCourseName = '',
    userAgent = 'device',
  } = applicantData;

  const streamTitle = STREAM_TITLES[streamType] || customCourseName || streamType;
  const uniqueSeed = `${ipAddress}-${userAgent}-${fullName}-${Date.now()}-${Math.random()}`;
  const rng = seedRandom(uniqueSeed);

  const ai = getGenAI();

  if (!ai) {
    return {
      examId: `EXAM-${Math.floor(100000 + Math.random() * 900000)}`,
      ipAddress,
      generatedFor: fullName,
      streamType,
      streamTitle,
      questions: shuffleQuestionOptions(getFallbackQuestions(streamType, customCourseName), rng),
    };
  }

  try {
    const prompt = `You are a Senior Professor at Indian Institute of Technology (IIT) setting the Ph.D. & Faculty Qualification Exam for the discipline: "${streamTitle}".
Candidate Name: ${fullName}, Qualification: ${qualification}, Session IP: ${ipAddress}.

Create exactly 10 extremely challenging, IIT/GATE AIR 1 level, multi-step analytical multiple-choice questions in "${streamTitle}".
REQUIREMENTS:
1. Extremely hard, conceptual, code-tracing, memory-model, or algorithmic edge cases.
2. Anti-AI / Anti-surface search design: require multi-step reasoning or precise mathematical/architectural deduction.
3. Randomize the position of the correct answer across indices 0, 1, 2, and 3 for each question.
4. Provide 4 plausible options (1 correct, 3 highly convincing IIT-level distractors).

Return STRICT JSON format with NO markdown formatting or commentary:
{
  "questions": [
    {
      "id": 1,
      "question": "Ultra-hard IIT level problem statement or code snippet...",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 2
    }
  ]
}`;

    // Race Gemini against a 2200ms timeout for ultra-fast response
    const geminiPromise = ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
    });

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Gemini Exam Synthesis Timeout')), 2200)
    );

    const response = await Promise.race([geminiPromise, timeoutPromise]);

    const responseText = response.text || '';
    const cleanedJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanedJson);

    let questions = parsed.questions;
    if (!questions || questions.length !== 10) {
      questions = getFallbackQuestions(streamType, customCourseName);
    }

    return {
      examId: `EXAM-${Math.floor(100000 + Math.random() * 900000)}`,
      ipAddress,
      generatedFor: fullName,
      streamType,
      streamTitle,
      questions: shuffleQuestionOptions(questions, rng),
    };
  } catch (err) {
    console.warn('Fast exam generation notice (using device/IP unique exam pool):', err.message);
    return {
      examId: `EXAM-${Math.floor(100000 + Math.random() * 900000)}`,
      ipAddress,
      generatedFor: fullName,
      streamType,
      streamTitle,
      questions: shuffleQuestionOptions(getFallbackQuestions(streamType, customCourseName), rng),
    };
  }
}

