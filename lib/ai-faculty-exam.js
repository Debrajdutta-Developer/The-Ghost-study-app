import { GoogleGenAI } from '@google/genai';

/**
 * DYNAMIC AI FACULTY QUALIFICATION EXAM ENGINE
 * Synthesizes a unique 10-question evaluation exam per applicant/IP using Gemini.
 */

let aiClient = null;
function getGenAI() {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
}

export async function generateFacultyExam(applicantData, ipAddress = '127.0.0.1') {
  const { fullName = 'Candidate', qualification = 'Ph.D. Computer Science' } = applicantData;
  const ai = getGenAI();

  if (!ai) {
    // Return high-grade fallback 10-question exam
    return {
      examId: `EXAM-${Math.floor(100000 + Math.random() * 900000)}`,
      ipAddress,
      generatedFor: fullName,
      questions: [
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
      ]
    };
  }

  try {
    const prompt = `Synthesize a rigorous 10-question multiple-choice qualification exam for a university faculty applicant in Computer Science & AI. 
Applicant Name: ${fullName}, Qualification: ${qualification}. 
Targeting high-level topics (Kernel eBPF, LLMs, Distributed Systems, Quantum, Security).
Return STRICT JSON format:
{
  "questions": [
    {
      "id": 1,
      "question": "string",
      "options": ["optionA", "optionB", "optionC", "optionD"],
      "correctIndex": 0
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const responseText = response.text || '';
    const cleanedJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanedJson);

    return {
      examId: `EXAM-${Math.floor(100000 + Math.random() * 900000)}`,
      ipAddress,
      generatedFor: fullName,
      questions: parsed.questions || [],
    };
  } catch (err) {
    console.warn('Gemini exam synthesis fallback:', err);
    return generateFacultyExam(applicantData, ipAddress);
  }
}
