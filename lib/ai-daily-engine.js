import { GoogleGenAI } from '@google/genai';

let aiInstance = null;

function getAiClient() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY || process.env.KEY || process.env.GEMINI_KEY || process.env.API_KEY;
    if (apiKey) {
      aiInstance = new GoogleGenAI({ apiKey });
    }
  }
  return aiInstance;
}

function safeJsonParse(jsonString) {
  if (!jsonString) return {};
  let clean = jsonString.replace(/```json/gi, '').replace(/```/g, '').trim();
  try {
    return JSON.parse(clean);
  } catch (err1) {
    try {
      let sanitized = '';
      let inString = false;
      let escaped = false;
      for (let i = 0; i < clean.length; i++) {
        const char = clean[i];
        if (char === '"' && !escaped) {
          inString = !inString;
          sanitized += char;
        } else if (inString) {
          if (char === '\n') sanitized += '\\n';
          else if (char === '\r') sanitized += '\\r';
          else if (char === '\t') sanitized += '\\t';
          else if (char === '\b') sanitized += '\\b';
          else if (char === '\f') sanitized += '\\f';
          else sanitized += char;
        } else {
          sanitized += char;
        }
        escaped = char === '\\' && !escaped;
      }
      return JSON.parse(sanitized);
    } catch (err2) {
      console.warn('Safe JSON parse failed:', err2.message);
      throw err1;
    }
  }
}

/**
 * Autonomous AI Daily Engine
 * Synthesizes study articles, reference implementations, and daily assignments
 */
export async function generateDailyTaskForTrack(trackCode, studentName) {
  try {
    const ai = getAiClient();
    if (!ai) {
      return getFallbackDailyTask(trackCode, studentName);
    }

    const prompt = `You are The Ghost Autonomous Academic AI Engine.
Generate a high-level daily study article and assignment for student "${studentName}" enrolled in track "${trackCode}".
Return ONLY valid raw JSON with this exact schema:
{
  "topicTitle": "Daily Masterclass: ...",
  "coreConcepts": ["Concept 1", "Concept 2", "Concept 3"],
  "codeSnippet": "// Production grade TypeScript/Python implementation code...",
  "interactiveExercise": "Clear instructions for hands-on execution...",
  "homeworkAssignment": {
    "title": "Assignment Title",
    "problemStatement": "In-depth problem statement...",
    "submissionRequirements": ["Requirement 1", "Requirement 2"],
    "points": 100
  }
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const text = response.text || '';
    return safeJsonParse(text);
  } catch (err) {
    // Graceful fallback when rate limited or unconfigured
    return getFallbackDailyTask(trackCode, studentName);
  }
}

function getFallbackDailyTask(trackCode, studentName) {
  const titles = {
    AI_ML: "Transformer KV Cache & Rotary Position Embeddings (RoPE)",
    CYBER_SEC: "Kernel eBPF Probing & XDP Driver Packet Filtering",
    QUANTUM_COMP: "Kyber ML-KEM Lattice Cryptography & PQC Migration",
    CLOUD_K8S: "Istio Service Mesh mTLS & Raft Consensus Mechanics"
  };

  const title = titles[trackCode] || "Advanced Distributed Computer Science Protocols";

  return {
    topicTitle: `Daily Masterclass: ${title}`,
    coreConcepts: [
      "Zero-copy memory management and register-level optimization",
      "Asynchronous non-blocking event-driven execution loops",
      "Cryptographic state verification using SHA-256 HMAC signatures"
    ],
    codeSnippet: `// The Ghost Cybernetic Engine - Reference Implementation\nexport function verifyStateTransition(payload: Record<string, any>, signature: string): boolean {\n  const computedHash = crypto.createHmac('sha256', process.env.JWT_SECRET)\n    .update(JSON.stringify(payload))\n    .digest('hex');\n  return computedHash === signature;\n}`,
    interactiveExercise: "Execute mock payload validation against the /api/webhooks/google-pubsub endpoint and verify HTTP 204 throughput.",
    homeworkAssignment: {
      title: "Implement Zero-Redirection Media Stream Engine",
      problemStatement: "Construct a proxy endpoint supporting HTTP 206 Partial Content headers to serve byte ranges for encrypted video assets without revealing external Drive source URLs.",
      submissionRequirements: [
        "Include HTTP Range header parsing",
        "Return HTTP 206 Partial Content status code",
        "Stream chunks without buffering full video file in RAM"
      ],
      points: 100
    }
  };
}
