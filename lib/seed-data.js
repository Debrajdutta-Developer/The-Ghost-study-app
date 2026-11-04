/**
 * THE GHOST ACADEMIC REGISTRY - PRE-LOADED 20 MODERN CS TRACKS
 * Seed Data Engine for Institutional LMS with Real Educational Video Embeds,
 * Markdown Reading Articles, Daily Quizzes, and Assignments.
 */

export const CS_TRACKS_SEED = [
  {
    courseCode: "CS-01",
    trackCode: "AI_ML",
    title: "Advanced AI, LLMs & Agentic Systems",
    durationWeeks: 12,
    totalHours: 60,
    description: "Deep Transformer Architectures, KV Cache Optimization, Vector Databases, Rotary Position Embeddings (RoPE), and Autonomous Agentic Systems.",
    weeklySchedule: "Mon, Wed, Fri • 18:00 - 20:00 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-ai-agentic-stream",
    facultyName: "Prof. Sunil Saren (Academic Dean)",
    assignedFacultyId: "FAC-CS-101",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "Attention Is All You Need & Transformer Foundations",
        topics: ["Self-Attention Mechanics", "Multi-Head Attention", "Positional Encoding", "Query-Key-Value Projections"],
        durationMinutes: 90,
        embedUrl: "https://www.youtube.com/embed/aircAruvnKk",
        readingArticle: `# Attention Mechanics & Transformer Foundations\n\nThe Transformer architecture replaced recurrent architectures by enabling parallel computation across full token sequences. The core engine is Multi-Head Self-Attention:\n\n$$\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V$$\n\n### Key Concepts\n1. **Query, Key, Value Projections**: Input embeddings are projected into three distinct spaces.\n2. **Scaled Dot-Product**: Scaling by $\\sqrt{d_k}$ prevents gradient vanishing during softmax.\n3. **Multi-Head Decomposition**: Splitting dimensions across multiple heads captures distinct contextual relationships.`,
        quiz: [
          {
            question: "Why is dot-product attention scaled by sqrt(d_k)?",
            options: ["To prevent softmax gradient saturation for large dimensions", "To eliminate GPU memory usage", "To convert floating point numbers to integers", "To force causal masking"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Implement Self-Attention Layer in PyTorch",
          description: "Write a complete single-head attention layer from scratch using raw matrix operations in PyTorch or NumPy.",
          starterCode: "import torch\nimport torch.nn as nn\n\nclass SingleHeadAttention(nn.Module):\n    def __init__(self, d_model, d_k):\n        super().__init__()\n        self.q = nn.Linear(d_model, d_k)\n        self.k = nn.Linear(d_model, d_k)\n        self.v = nn.Linear(d_model, d_k)\n        self.d_k = d_k\n\n    def forward(self, x):\n        # TODO: Calculate Q, K, V and scaled dot-product attention\n        pass"
        }
      }
    ]
  },
  {
    courseCode: "CS-02",
    trackCode: "CYBER_SEC",
    title: "Offensive Cyber Security & Zero-Trust Systems",
    durationWeeks: 16,
    totalHours: 80,
    description: "Offensive Kernel Exploitation, eBPF Telemetry Probes, XDP Packet Filtering, Mutual TLS, and Zero-Trust Mesh Architectures.",
    weeklySchedule: "Tue, Thu • 19:00 - 21:30 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-cyber-offensive-stream",
    facultyName: "Prof. Marcus Brody",
    assignedFacultyId: "FAC-SEC-202",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "eBPF Kernel Probing & Zero-Trust Telemetry",
        topics: ["Linux Kernel Tracepoints", "XDP Driver-Level Filtering", "Ring Buffer Maps", "Kernel Security Hooks"],
        durationMinutes: 100,
        embedUrl: "https://www.youtube.com/embed/3Kq1MIfTWCE",
        readingArticle: `# eBPF Kernel Architecture & Zero-Trust Security\n\neBPF (Extended Berkeley Packet Filter) allows running sandboxed programs in the Linux kernel without changing kernel source code or loading kernel modules.\n\n### Key Principles\n- **Safety Invariants**: The in-kernel verifier ensures programs cannot crash the system or loop infinitely.\n- **XDP Packet Filtering**: Express Data Path executes eBPF at the network driver level before sk_buff memory allocation.`,
        quiz: [
          {
            question: "Where does XDP execute relative to the Linux networking stack?",
            options: ["At the lowest layer in the network driver before memory allocation", "Inside user-space web servers", "Inside container root filesystems", "At the DNS resolution layer"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Write an eBPF Tracepoint Program for Execve Syscalls",
          description: "Develop C eBPF code attached to tracepoint/syscalls/sys_enter_execve to log process execution attempts.",
          starterCode: "#include <vmlinux.h>\n#include <bpf/bpf_helpers.h>\n\nSEC(\"tracepoint/syscalls/sys_enter_execve\")\nint bpf_prog(void *ctx) {\n    // TODO: Send event to ring buffer\n    return 0;\n}\nchar LICENSE[] SEC(\"license\") = \"GPL\";"
        }
      }
    ]
  },
  {
    courseCode: "CS-03",
    trackCode: "QUANTUM_COMP",
    title: "Quantum Computing & Post-Quantum Cryptography",
    durationWeeks: 10,
    totalHours: 50,
    description: "Qiskit Quantum Circuits, Kyber ML-KEM Lattice Cryptography, Dilithium Signatures, and Shor's Algorithm Mitigation Strategies.",
    weeklySchedule: "Mon, Thu • 17:00 - 19:30 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-quantum-pqc-stream",
    facultyName: "Dr. Helena Rostova",
    assignedFacultyId: "FAC-QC-303",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "Qubit Mechanics & Superposition State",
        topics: ["Bloch Sphere Vector Geometry", "Hadamard Gates", "Entanglement Circuits", "Quantum Phase Estimation"],
        durationMinutes: 90,
        embedUrl: "https://www.youtube.com/embed/F_Riqjdh2oM",
        readingArticle: `# Quantum Computing & Lattice-Based PQC\n\nQuantum algorithms like Shor's factor large integers in polynomial time, breaking RSA and ECC. NIST has standardized ML-KEM (Kyber) based on Learning With Errors (LWE) over module lattices.`,
        quiz: [
          {
            question: "Which mathematical hardness problem underpins ML-KEM (Kyber)?",
            options: ["Module Learning With Errors (M-LWE)", "Integer Factorization", "Discrete Logarithms over Elliptic Curves", "SHA-256 Hash Collisions"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Build a Bell State Entanglement Circuit in Qiskit",
          description: "Create a 2-qubit circuit in Python with Hadamard and CNOT gates to produce maximally entangled Bell states.",
          starterCode: "from qiskit import QuantumCircuit\n\ndef create_bell_state():\n    qc = QuantumCircuit(2, 2)\n    # TODO: Apply Hadamard on qubit 0 and CNOT between 0 and 1\n    return qc"
        }
      }
    ]
  },
  {
    courseCode: "CS-04",
    trackCode: "CLOUD_K8S",
    title: "High-Scale Cloud Systems & Kubernetes",
    durationWeeks: 12,
    totalHours: 60,
    description: "Multi-Cluster Orchestration, Istio Service Mesh Traffic Shifting, eBPF CNI Plugins, and Zero-Downtime Infrastructure.",
    weeklySchedule: "Wed, Sat • 16:00 - 18:30 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-k8s-cloud-stream",
    facultyName: "Prof. Sunil Saren (Academic Dean)",
    assignedFacultyId: "FAC-CS-101",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "Kubernetes Control Plane & Raft Consensus",
        topics: ["etcd Distributed Key-Value Store", "Kube-Scheduler Mechanics", "Custom Resource Definitions (CRDs)", "Operator SDK"],
        durationMinutes: 95,
        embedUrl: "https://www.youtube.com/embed/X48VuDVv0do",
        readingArticle: `# Kubernetes Architecture & Operator Patterns\n\nThe Kubernetes control plane maintains declarative cluster state using etcd and reconciliation loops. Custom Resource Definitions (CRDs) extend the API for domain-specific automation.`,
        quiz: [
          {
            question: "What protocol does etcd use for distributed consensus?",
            options: ["Raft Consensus Algorithm", "Paxos", "Proof of Work", "BGP Path Selection"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Write a Custom Kubernetes Operator Reconciliation Loop",
          description: "Define a Go controller loop that reconciles state for a custom database resource.",
          starterCode: "package main\n\ntype DatabaseReconciler struct{}\n\nfunc (r *DatabaseReconciler) Reconcile() error {\n    // TODO: Compare desired state with actual cluster state\n    return nil\n}"
        }
      }
    ]
  },
  {
    courseCode: "CS-05",
    trackCode: "FULLSTACK_WEB",
    title: "Full-Stack Web Engineering & React Internals",
    durationWeeks: 12,
    totalHours: 60,
    description: "React Virtual DOM Reconciliation, Server-Side Rendering, Express Middlewares, and Production Vite Pipelines.",
    weeklySchedule: "Mon, Tue, Thu • 15:00 - 17:00 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-web-fullstack-stream",
    facultyName: "Prof. Sarah Jenkins",
    assignedFacultyId: "FAC-WEB-505",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "Modern Full-Stack Architecture & Fiber Reconciler",
        topics: ["React 19 Fiber Architecture", "Hydration Mechanics", "Express Backend API Proxying", "TypeScript Strict Mode"],
        durationMinutes: 90,
        embedUrl: "https://www.youtube.com/embed/bMknfKXIFA8",
        readingArticle: `# React Fiber Architecture & Full-Stack Systems\n\nReact Fiber enables incremental rendering by splitting render work into chunks across animation frames.`,
        quiz: [
          {
            question: "What is the main innovation of React Fiber over the stack reconciler?",
            options: ["Incremental work splitting and priority-based scheduling", "Direct manipulation of real DOM elements without virtual DOM", "Eliminating JavaScript in favor of WebAssembly", "Synchronous blocking renders"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Build a Custom State Hook with LocalStorage Sync",
          description: "Create a generic TypeScript custom hook `usePersistentState` that synchronizes state seamlessly.",
          starterCode: "import { useState, useEffect } from 'react';\n\nexport function usePersistentState<T>(key: string, initialValue: T) {\n    // TODO: Implement state initialization and syncing\n}"
        }
      }
    ]
  },
  {
    courseCode: "CS-06",
    trackCode: "RUST_SYS",
    title: "Systems Programming in Rust & C++23",
    durationWeeks: 12,
    totalHours: 60,
    description: "Ownership & Borrowing Semantics, Zero-Cost Abstractions, Lock-Free Concurrency, and Memory Safety Invariants.",
    weeklySchedule: "Wed, Fri • 17:00 - 19:30 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-rust-systems-stream",
    facultyName: "Dr. Alexander Wright",
    assignedFacultyId: "FAC-SYS-606",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "Rust Memory Safety Mechanics & Lifetime Annotations",
        topics: ["Borrow Checker Invariants", "RAII & Drop Semantics", "Unsafe Rust Boundaries", "Thread Safety Traits (Send/Sync)"],
        durationMinutes: 100,
        embedUrl: "https://www.youtube.com/embed/zF34dRivLOw",
        readingArticle: `# Rust Memory Invariants & Zero-Cost Abstractions\n\nRust guarantees memory and thread safety at compile time without a garbage collector through explicit ownership rules.`,
        quiz: [
          {
            question: "Which pair of traits in Rust denotes thread safety for data sharing and transferring?",
            options: ["Send and Sync", "Clone and Copy", "Deref and Drop", "Iterator and IntoIterator"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Implement a Thread-Safe Lock-Free Ring Buffer in Rust",
          description: "Build an atomic lock-free single-producer single-consumer queue in Rust using std::sync::atomic.",
          starterCode: "use std::sync::atomic::{AtomicUsize, Ordering};\n\npub struct RingBuffer<T> {\n    // TODO: Implement atomic head/tail pointers and buffer storage\n}"
        }
      }
    ]
  },
  {
    courseCode: "CS-07",
    trackCode: "DATA_ENG",
    title: "Data Engineering & Distributed Pipelines",
    durationWeeks: 12,
    totalHours: 60,
    description: "Apache Spark Execution Graphs, Kafka Partitioning, Iceberg Lakehouse Architecture, and Real-Time Stream Joining.",
    weeklySchedule: "Tue, Thu • 18:00 - 20:00 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-data-pipeline-stream",
    facultyName: "Prof. Marcus Brody",
    assignedFacultyId: "FAC-SEC-202",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "Distributed Log Streams with Apache Kafka",
        topics: ["Log-Structured Storage", "Partitioning & Consumer Groups", "Exactly-Once Processing", "Schema Registry Integration"],
        durationMinutes: 90,
        embedUrl: "https://www.youtube.com/embed/R873BlNVUB4",
        readingArticle: `# Distributed Streaming & Event Log Architectures\n\nKafka uses an append-only commit log on disk with sequential I/O to achieve sub-millisecond event streaming across distributed clusters.`,
        quiz: [
          {
            question: "How does Kafka achieve high I/O throughput on disk storage?",
            options: ["Sequential disk writes and OS page-cache zero-copy transfers", "Random disk seeks across multiple files", "Encrypting log files into JSON objects", "Storing all events exclusively in CPU L1 cache"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Write a Partition-Aware Event Consumer in Python/Java",
          description: "Create a Kafka consumer that handles partition rebalancing gracefully without event loss.",
          starterCode: "def process_kafka_stream(broker_url, topic):\n    # TODO: Connect consumer and process log batches\n    pass"
        }
      }
    ]
  },
  {
    courseCode: "CS-08",
    trackCode: "COMP_PROG",
    title: "Advanced Data Structures & Algorithmic Optimization",
    durationWeeks: 14,
    totalHours: 70,
    description: "Segment Trees, Fenwick Trees, Tarjan Strongly Connected Components, Network Flow Algorithms, and Dynamic Programming.",
    weeklySchedule: "Sat, Sun • 14:00 - 17:00 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-algo-mastery-stream",
    facultyName: "Prof. Sunil Saren (Academic Dean)",
    assignedFacultyId: "FAC-CS-101",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "Segment Trees & Range Query Optimization",
        topics: ["Point Updates & Range Queries", "Lazy Propagation", "Persistent Segment Trees", "2D Range Trees"],
        durationMinutes: 110,
        embedUrl: "https://www.youtube.com/embed/RBSGKlAvoiM",
        readingArticle: `# Segment Trees & Lazy Propagation\n\nA Segment Tree is a tree data structure used for storing information about intervals or segments. It allows querying which of the stored segments contain a given point in O(log N) time.`,
        quiz: [
          {
            question: "What is the time complexity of range sum query with lazy propagation on a Segment Tree?",
            options: ["O(log N)", "O(N)", "O(1)", "O(N^2)"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Implement a Range Minimum Query Segment Tree with Lazy Updates",
          description: "Implement a Segment Tree class supporting range add and range minimum queries in C++ or Python.",
          starterCode: "class SegmentTree:\n    def __init__(self, arr):\n        self.n = len(arr)\n        # TODO: Build segment tree\n    def update_range(self, l, r, val):\n        pass"
        }
      }
    ]
  },
  {
    courseCode: "CS-09",
    trackCode: "BLOCKCHAIN",
    title: "Blockchain, Smart Contracts & Zero-Knowledge Proofs",
    durationWeeks: 12,
    totalHours: 60,
    description: "Solidity Assembly (Yul), EVM Bytecode Execution, Groth16 Proving Systems, Circom Circuits, and zk-Rollup Architecture.",
    weeklySchedule: "Mon, Wed • 19:00 - 21:00 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-blockchain-zk-stream",
    facultyName: "Dr. Helena Rostova",
    assignedFacultyId: "FAC-QC-303",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "EVM Memory Layout & Yul Assembly Optimization",
        topics: ["Storage Layout & Slot Packing", "Call Data vs Memory Buffers", "Zero-Knowledge Circuit Constraints", "Circom DSL"],
        durationMinutes: 95,
        embedUrl: "https://www.youtube.com/embed/gyMwXuJrbJQ",
        readingArticle: `# EVM Internals & Zero-Knowledge Proofs\n\nEthereum Virtual Machine (EVM) operates on 256-bit words. Gas optimization requires understanding Yul inline assembly and storage slot packing.`,
        quiz: [
          {
            question: "Which gas optimization technique minimizes expensive EVM SSTORE operations?",
            options: ["Packing multiple variable values into a single 32-byte storage slot", "Increasing contract bytecode size", "Using string concatenation for state updates", "Making all functions payable"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Write a Circom Circuit verifying a Hash Preimage",
          description: "Write a zero-knowledge circuit in Circom that proves knowledge of secret x such that Hash(x) = y without revealing x.",
          starterCode: "template HashChecker() {\n    signal input secret;\n    signal output hash;\n    // TODO: Add Poseidon hash constraint\n}"
        }
      }
    ]
  },
  {
    courseCode: "CS-10",
    trackCode: "MOBILE_DEV",
    title: "Cross-Platform Mobile Engineering",
    durationWeeks: 10,
    totalHours: 50,
    description: "React Native TurboModules, JSI Bridge Architecture, Flutter Skia Engine, and Native iOS/Android Performance Tuning.",
    weeklySchedule: "Tue, Thu • 16:00 - 18:00 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-mobile-eng-stream",
    facultyName: "Prof. Sarah Jenkins",
    assignedFacultyId: "FAC-WEB-505",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "React Native New Architecture & JavaScript Interface (JSI)",
        topics: ["JSI C++ Bindings", "Fabric Renderer", "TurboModules", "Hermes JS Engine Optimization"],
        durationMinutes: 85,
        embedUrl: "https://www.youtube.com/embed/VPvVD8t02U8",
        readingArticle: `# React Native New Architecture\n\nThe JavaScript Interface (JSI) replaces the asynchronous JSON bridge with synchronous C++ host objects, allowing JS code to invoke native methods directly.`,
        quiz: [
          {
            question: "What major performance advantage does JSI provide over the legacy bridge?",
            options: ["Direct C++ reference holding and synchronous native invocation", "Converting JavaScript into Objective-C automatically", "Replacing native views with HTML canvas", "Eliminating native threads completely"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Write a Custom JSI C++ Native Module for React Native",
          description: "Implement a C++ JSI module exposing high-speed cryptographic calculation functions directly to JS.",
          starterCode: "#include <jsi/jsi.h>\n\nusing namespace facebook::jsi;\n\nvoid installCustomJsi(Runtime& runtime) {\n    // TODO: Register host function\n}"
        }
      }
    ]
  },
  {
    courseCode: "CS-11",
    trackCode: "DB_INTERNALS",
    title: "Modern Database Internals & Storage Engines",
    durationWeeks: 12,
    totalHours: 60,
    description: "B+ Tree Indexes, LSM-Trees, Write-Ahead Logging (WAL), Multi-Version Concurrency Control (MVCC), and Distributed SQL Query Engines.",
    weeklySchedule: "Mon, Fri • 17:00 - 19:00 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-db-internals-stream",
    facultyName: "Dr. Alexander Wright",
    assignedFacultyId: "FAC-SYS-606",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "LSM-Tree Mechanics & Write-Ahead Logging",
        topics: ["MemTable In-Memory Buffers", "SSTable Immutable Files", "Compaction Strategies (Leveled vs Size-Tiered)", "WAL Crash Recovery"],
        durationMinutes: 100,
        embedUrl: "https://www.youtube.com/embed/HubezKbFL7E",
        readingArticle: `# Storage Engine Internals: LSM-Trees vs B+ Trees\n\nLog-Structured Merge-Trees optimize write performance by sequentially writing all mutations to an in-memory MemTable and Write-Ahead Log before flushing to SSTables on disk.`,
        quiz: [
          {
            question: "Why do LSM-Tree storage engines outperform B+ Trees on high-throughput write workloads?",
            options: ["They transform random disk writes into sequential append-only disk I/O", "They do not use secondary disk storage", "They automatically compress relational queries into single bits", "They avoid lock acquisition completely"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Build a Mini LSM-Tree Engine with MemTable & SSTable Flush in Python",
          description: "Implement an append-only WAL, sorted MemTable, and SSTable flush mechanism.",
          starterCode: "class MiniLSM:\n    def __init__(self, wal_path):\n        self.memtable = {}\n        # TODO: Initialize WAL and flush thresholds\n    def put(self, key, value):\n        pass"
        }
      }
    ]
  },
  {
    courseCode: "CS-12",
    trackCode: "MLOPS_INFRA",
    title: "MLOps, LLMOps & Production AI Pipelines",
    durationWeeks: 12,
    totalHours: 60,
    description: "vLLM PagedAttention, TensorRT-LLM Optimizations, Prometheus Model Metrics, Feature Stores, and Model Distillation.",
    weeklySchedule: "Wed, Sat • 15:00 - 17:30 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-mlops-infra-stream",
    facultyName: "Prof. Sunil Saren (Academic Dean)",
    assignedFacultyId: "FAC-CS-101",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "PagedAttention & High-Throughput Model Serving with vLLM",
        topics: ["Virtual Memory Paging for KV Cache", "Continuous Batching", "Quantization (AWQ/FP8)", "Model Parallel Inference"],
        durationMinutes: 90,
        embedUrl: "https://www.youtube.com/embed/Kj5ik3UPBbA",
        readingArticle: `# Production Serving: vLLM & PagedAttention\n\nStandard KV Caches suffer from memory fragmentation up to 60-80%. PagedAttention applies OS virtual memory paging ideas to KV cache management, boosting throughput by 2-4x.`,
        quiz: [
          {
            question: "How does PagedAttention eliminate KV cache VRAM fragmentation?",
            options: ["By allocating non-contiguous physical memory blocks managed via page tables", "By writing all KV tensors to local disk", "By forcing token lengths to remain fixed at 128", "By deleting attention heads during generation"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Benchmarking Model Serving Throughput with Continuous Batching",
          description: "Set up a model serving benchmark script measuring requests per second and TTFT (Time to First Token).",
          starterCode: "import time\nimport asyncio\n\nasync def benchmark_inference_endpoint(url, prompt):\n    # TODO: Send async requests and calculate latency metrics\n    pass"
        }
      }
    ]
  },
  {
    courseCode: "CS-13",
    trackCode: "NETWORKING",
    title: "Advanced Computer Networking & SDN",
    durationWeeks: 12,
    totalHours: 60,
    description: "TCP BGP Congestion Control, Software-Defined Networking (OpenFlow), QUIC Protocol Implementations, and Packet Interception.",
    weeklySchedule: "Tue, Thu • 17:00 - 19:00 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-networking-stream",
    facultyName: "Prof. Marcus Brody",
    assignedFacultyId: "FAC-SEC-202",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "QUIC Protocol Internals & HTTP/3 Transport Layer",
        topics: ["UDP Transport Wrappers", "0-RTT Handshakes", "Connection IDs & IP Roaming", "TLS 1.3 Encryption Integration"],
        durationMinutes: 95,
        embedUrl: "https://www.youtube.com/embed/qiQR5rTSshw",
        readingArticle: `# QUIC Transport Protocol & HTTP/3\n\nQUIC solves head-of-line blocking in TCP by multiplexing independent streams over UDP with built-in TLS 1.3 handshakes.`,
        quiz: [
          {
            question: "Why does QUIC eliminate HTTP/2 head-of-line blocking at the transport layer?",
            options: ["Packet loss on one stream does not block delivery on other multiplexed streams", "It replaces IP addresses with MAC addresses", "It removes packet loss retransmission entirely", "It requires 10 Gbps physical fiber connections"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Build a Custom UDP Packet Multiplexer in C/Go",
          description: "Write a UDP server that handles multi-stream framing and packet sequence checking.",
          starterCode: "package main\n\nimport \"net\"\n\nfunc startQuicFrameServer() {\n    // TODO: Create UDP socket and unpack frames\n}"
        }
      }
    ]
  },
  {
    courseCode: "CS-14",
    trackCode: "OS_KERNEL",
    title: "Operating System Kernel Architecture",
    durationWeeks: 14,
    totalHours: 70,
    description: "Process Schedulers (CFS), Virtual Memory Page Fault Handling, Device Driver Development, and Interrupt Descriptor Tables.",
    weeklySchedule: "Mon, Wed • 18:00 - 20:30 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-os-kernel-stream",
    facultyName: "Dr. Alexander Wright",
    assignedFacultyId: "FAC-SYS-606",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "Linux Completely Fair Scheduler (CFS) & Red-Black Trees",
        topics: ["Virtual Runtime (vruntime) Accounting", "Interrupt Handling & Bottom Halves", "Page Table Walk Mechanics", "Kernel Memory Allocation (Slab/Slub)"],
        durationMinutes: 105,
        embedUrl: "https://www.youtube.com/embed/tc4ROCJYbm0",
        readingArticle: `# Linux CFS Scheduler & Memory Allocation\n\nThe CFS scheduler models an ideal multi-tasking CPU on hardware by maintaining task execution time using a Red-Black Tree sorted by vruntime.`,
        quiz: [
          {
            question: "Which data structure does the Linux CFS scheduler use to select the next process to execute?",
            options: ["Red-Black Tree sorted by vruntime", "First-In-First-Out Queue", "Hash Map keyed by PID", "Singly Linked List"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Write a Kernel Module allocating Memory via kmalloc/kmem_cache",
          description: "Develop a loadable C Linux kernel module creating a custom slab cache allocator.",
          starterCode: "#include <linux/module.h>\n#include <linux/kernel.h>\n#include <linux/slab.h>\n\nstatic int __init init_custom_slab(void) {\n    // TODO: Create kmem_cache and allocate objects\n    return 0;\n}\nmodule_init(init_custom_slab);"
        }
      }
    ]
  },
  {
    courseCode: "CS-15",
    trackCode: "COMPILER_DESIGN",
    title: "Compiler Design & LLVM Infrastructure",
    durationWeeks: 12,
    totalHours: 60,
    description: "Lexical Lexing, Abstract Syntax Trees (AST), LLVM Intermediate Representation (IR), Dead Code Elimination, and Native Codegen.",
    weeklySchedule: "Tue, Thu • 19:00 - 21:00 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-compiler-llvm-stream",
    facultyName: "Dr. Alexander Wright",
    assignedFacultyId: "FAC-SYS-606",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "AST Construction & LLVM IR Optimization Passes",
        topics: ["Recursive Descent Parsing", "Static Single Assignment (SSA) Form", "LLVM Pass Manager", "Target Machine Register Allocation"],
        durationMinutes: 100,
        embedUrl: "https://www.youtube.com/embed/5ZmFlxrNaN8",
        readingArticle: `# Compiler Optimization & SSA Form\n\nStatic Single Assignment (SSA) form requires that every variable is assigned exactly once. This dramatically simplifies data-flow analysis and optimizations like dead code elimination.`,
        quiz: [
          {
            question: "What is the defining property of Static Single Assignment (SSA) form in compiler IR?",
            options: ["Every variable is assigned exactly once", "All functions are compiled into assembly loops", "Variables can be reassigned infinitely in registers", "Memory addresses are hardcoded at compile time"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Build an AST-to-LLVM-IR Code Generator in C++ or Python",
          description: "Write an LLVM IR generator that compiles basic mathematical expressions into valid SSA IR.",
          starterCode: "class IRGenerator:\n    def __init__(self):\n        pass\n    def visit_binary_expr(self, node):\n        # TODO: Generate LLVM add/sub instructions\n        pass"
        }
      }
    ]
  },
  {
    courseCode: "CS-16",
    trackCode: "SPATIAL_3D",
    title: "Spatial Computing, AR/VR & WebGPU Graphics",
    durationWeeks: 10,
    totalHours: 50,
    description: "WebGPU Shading Language (WGSL), 3D Gaussian Splatting, Ray Marching, Matrix Transformations, and Spatial Anchors.",
    weeklySchedule: "Mon, Thu • 16:00 - 18:00 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-3d-spatial-stream",
    facultyName: "Prof. Sarah Jenkins",
    assignedFacultyId: "FAC-WEB-505",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "WebGPU Pipeline Setup & WGSL Compute Shaders",
        topics: ["Render Pipelines & Bind Groups", "WGSL Shader Syntax", "3D Projection Matrices", "Ray Marching Distance Fields"],
        durationMinutes: 90,
        embedUrl: "https://www.youtube.com/embed/KTFFdZSDiTU",
        readingArticle: `# WebGPU Pipeline & WGSL Compute Shaders\n\nWebGPU provides modern low-overhead access to GPU hardware, replacing WebGL's state machine model with explicit command buffers and bind groups.`,
        quiz: [
          {
            question: "What shading language is natively used by the WebGPU specification?",
            options: ["WGSL (WebGPU Shading Language)", "GLSL", "HLSL", "Cg"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Write a WGSL Compute Shader for Parallel Particle Physics",
          description: "Create a WebGPU compute shader updating 100,000 particle position vectors in parallel.",
          starterCode: "@group(0) @binding(0) var<storage, read_write> particles: array<vec4<f32>>;\n\n@compute @workgroup_size(64)\nfn main(@builtin(global_invocation_id) GlobalInvocationID : vec3<u32>) {\n    // TODO: Update particle positions\n}"
        }
      }
    ]
  },
  {
    courseCode: "CS-17",
    trackCode: "EMBEDDED_IOT",
    title: "Embedded Systems & Real-Time Operating Systems (RTOS)",
    durationWeeks: 10,
    totalHours: 50,
    description: "FreeRTOS Task Scheduling, Hardware Interrupt Priority Inversion, SPI/I2C Driver Protocols, and Low-Power Microcontrollers.",
    weeklySchedule: "Wed, Fri • 17:00 - 19:00 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-embedded-rtos-stream",
    facultyName: "Dr. Alexander Wright",
    assignedFacultyId: "FAC-SYS-606",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "FreeRTOS Mutex Mechanics & Priority Inheritance",
        topics: ["Preemptive Tick Schedulers", "Priority Inversion Mitigation", "Direct Task Notifications", "DMA Ring Buffers"],
        durationMinutes: 85,
        embedUrl: "https://www.youtube.com/embed/3cqu_xnuPnw",
        readingArticle: `# RTOS Scheduling & Priority Inheritance\n\nPriority inversion occurs when a low-priority task holds a mutex required by a high-priority task, while a medium-priority task preempts the low-priority task. Priority inheritance temporarily boosts the low-priority task priority to solve this.`,
        quiz: [
          {
            question: "How does priority inheritance resolve priority inversion in an RTOS?",
            options: ["Temporarily boosts mutex holder priority to match waiting high-priority task", "Kills the low-priority task immediately", "Disables interrupts permanently across the system", "Reboots the microcontroller"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Write a FreeRTOS Multi-Task Queue Communications Manager in C",
          description: "Implement two FreeRTOS tasks communicating via xQueueSend and xQueueReceive.",
          starterCode: "#include \"FreeRTOS.h\"\n#include \"task.h\"\n#include \"queue.h\"\n\nvoid vProducerTask(void *pvParameters) {\n    // TODO: Send data to queue\n}"
        }
      }
    ]
  },
  {
    courseCode: "CS-18",
    trackCode: "NLP_MODELS",
    title: "Natural Language Processing & Multimodal AI",
    durationWeeks: 12,
    totalHours: 60,
    description: "BPE Tokenizers, Multimodal Contrastive Learning (CLIP), Audio Tokenization (Whisper), and Cross-Attention Alignment.",
    weeklySchedule: "Mon, Wed • 18:00 - 20:00 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-nlp-multimodal-stream",
    facultyName: "Prof. Sunil Saren (Academic Dean)",
    assignedFacultyId: "FAC-CS-101",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "Byte-Pair Encoding (BPE) & Multimodal Projection Layers",
        topics: ["BPE Merging Algorithms", "CLIP Cross-Modal Embedding Alignments", "Linear Projection Layers", "Soft Prompt Tuning"],
        durationMinutes: 90,
        embedUrl: "https://www.youtube.com/embed/TQQlZhbC5ps",
        readingArticle: `# BPE Tokenization & Multimodal Embedding Alignment\n\nByte-Pair Encoding iteratively merges the most frequent pair of consecutive bytes or characters into new subword tokens, balancing vocabulary size and out-of-vocabulary coverage.`,
        quiz: [
          {
            question: "What is the primary benefit of subword tokenization algorithms like BPE over word-level tokenization?",
            options: ["Handles out-of-vocabulary words cleanly with compact vocabulary sizes", "Eliminates token embeddings completely", "Reduces sequence length to 1 token", "Encrypts input text before model ingestion"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Build a Custom BPE Tokenizer Trainer in Python",
          description: "Write a BPE algorithm that trains a vocabulary from raw corpus text.",
          starterCode: "class BPETokenizer:\n    def __init__(self, vocab_size=1000):\n        self.vocab_size = vocab_size\n    def train(self, text):\n        # TODO: Compute pair frequencies and merge iteratively\n        pass"
        }
      }
    ]
  },
  {
    courseCode: "CS-19",
    trackCode: "COMPUTER_VISION",
    title: "Computer Vision & Spatial AI",
    durationWeeks: 12,
    totalHours: 60,
    description: "Convolutional Neural Networks, Vision Transformers (ViT), YOLO Object Detection, Stereo Depth Estimation, and Point Cloud SLAM.",
    weeklySchedule: "Tue, Thu • 16:00 - 18:00 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-vision-spatial-stream",
    facultyName: "Dr. Helena Rostova",
    assignedFacultyId: "FAC-QC-303",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "Vision Transformers (ViT) & Image Patch Embeddings",
        topics: ["Patchification Projection", "Class Token Placement", "Spatial Self-Attention Maps", "Object Bounding Box Regression"],
        durationMinutes: 95,
        embedUrl: "https://www.youtube.com/embed/01sAkU_NvOY",
        readingArticle: `# Vision Transformers (ViT) Architecture\n\nVision Transformers treat 16x16 image patches as tokens, projecting them into linear embedding vectors passed directly to standard transformer encoder layers.`,
        quiz: [
          {
            question: "How does a Vision Transformer (ViT) convert a 2D image into sequence inputs for transformers?",
            options: ["Splits the image into non-overlapping 2D patches and flattens them into linear projections", "Scans pixels sequentially line-by-line as single scalar values", "Converts the image into audio frequency spectra", "Uses pure 2D convolutional kernels exclusively without attention"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Implement Vision Transformer Image Patchification Layer in PyTorch",
          description: "Write a PyTorch layer that takes an image tensor [B, C, H, W] and returns patch sequence embeddings.",
          starterCode: "import torch\nimport torch.nn as nn\n\nclass PatchEmbedding(nn.Module):\n    def __init__(self, in_channels=3, patch_size=16, embed_dim=768):\n        super().__init__()\n        # TODO: Conv2d with kernel_size=patch_size and stride=patch_size\n        pass"
        }
      }
    ]
  },
  {
    courseCode: "CS-20",
    trackCode: "ETHICS_GOV",
    title: "AI Ethics, Cyber Governance & Alignment Protocols",
    durationWeeks: 8,
    totalHours: 40,
    description: "Constitutional AI, RLHF Reward Modeling, Mechanistic Interpretability, Zero-Trust Access Policies, and Audit Verification.",
    weeklySchedule: "Mon, Fri • 15:00 - 17:00 UTC",
    googleMeetUrl: "https://meet.google.com/ghost-ethics-alignment-stream",
    facultyName: "Prof. Marcus Brody",
    assignedFacultyId: "FAC-SEC-202",
    modules: [
      {
        weekNumber: 1,
        moduleTitle: "RLHF Reward Model Alignment & Constitutional AI Rules",
        topics: ["Bradley-Terry Preference Pair Modeling", "Kullback-Leibler (KL) Divergence Penalty", "Mechanistic Interpretability", "Algorithmic Audit Trails"],
        durationMinutes: 80,
        embedUrl: "https://www.youtube.com/embed/IB1OvoCNnWY",
        readingArticle: `# AI Alignment & Constitutional RLHF Protocols\n\nRLHF aligns model outputs with human preferences by training a Reward Model on pair comparisons, then fine-tuning via PPO while penalizing KL divergence from the base reference policy.`,
        quiz: [
          {
            question: "Why is a KL divergence penalty included in PPO loss during RLHF fine-tuning?",
            options: ["To prevent policy drift too far from the initial unaligned base model", "To accelerate matrix multiplication speed", "To force the model to output empty strings", "To increase model hallucination rates"],
            correctIndex: 0
          }
        ],
        assignment: {
          title: "Lab 1: Implement Bradley-Terry Preference Loss Calculation in PyTorch",
          description: "Write a PyTorch function calculating pairwise loss for preferred vs non-preferred model outputs.",
          starterCode: "import torch\nimport torch.nn.functional as F\n\ndef compute_preference_loss(chosen_rewards, rejected_rewards):\n    # TODO: Implement -log(sigmoid(r_chosen - r_rejected))\n    pass"
        }
      }
    ]
  }
];

export const PRELOADED_QUIZZES_SEED = [
  {
    quizId: "quiz-ai-901",
    courseCode: "CS-01",
    title: "Timed Examination: Transformer KV Cache & RoPE Embeddings",
    topic: "Rotary Position Embeddings & Multi-Head Attention",
    durationMinutes: 15,
    totalPoints: 100,
    questions: [
      {
        type: "MCQ",
        question: "What is the primary spatial benefit of Rotary Position Embedding (RoPE)?",
        options: [
          "Directly injects relative positional information into key/query dot products via rotational matrices",
          "Eliminates the need for GPU VRAM during model inference",
          "Converts autoregressive decoders into bidirectional encoders",
          "Replaces matrix multiplication with simple integer addition"
        ],
        correctIndex: 0,
        points: 20
      },
      {
        type: "MCQ",
        question: "Why is KV Cache optimization crucial during multi-batch autoregressive inference?",
        options: [
          "It avoids re-computing Key and Value vectors for previous tokens in auto-regressive generation",
          "It encrypts all network packets leaving the cluster",
          "It forces model weights to compress into 1-bit representations",
          "It replaces floating point math with integer addition"
        ],
        correctIndex: 0,
        points: 20
      },
      {
        type: "MCQ",
        question: "In FlashAttention v2, how are GPU SRAM memory bottlenecks mitigated?",
        options: [
          "By tiling soft-max computation into SRAM blocks without writing full N x N attention matrices to HBM",
          "By converting floating point 16 precision into float64 double precision",
          "By skipping backward propagation entirely during model training",
          "By storing attention weights in Redis cache"
        ],
        correctIndex: 0,
        points: 20
      },
      {
        type: "MCQ",
        question: "Which mechanism allows Agentic AI systems to execute external tools reliably?",
        options: [
          "Structured JSON schema outputs combined with function calling definitions",
          "Continuous beam search over raw byte tokens",
          "Direct execution of assembly code in kernel space",
          "Hardcoding execution paths in HTML templates"
        ],
        correctIndex: 0,
        points: 20
      },
      {
        type: "CODING_CHALLENGE",
        question: "Implement a Python function `rope_rotation(query, pos_idx)` that applies 2D 2x2 rotational matrix transformations to a query vector based on token position index.",
        starterCode: "def rope_rotation(query: list, pos_idx: int) -> list:\n    # Write Python code for Rotary Positional Rotation\n    pass",
        correctIndex: null,
        points: 20
      }
    ]
  }
];
