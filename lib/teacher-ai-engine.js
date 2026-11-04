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

/**
 * Teacher Curriculum AI Engine
 * Powered by Gemini API (@google/genai)
 */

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
 * 1. Generates step-by-step lecture scripts, code snippets, and teaching outlines
 */
export async function generateLectureScript(topicTitle, courseCode = 'CS-901', courseTitle = 'Advanced Computer Science') {
  try {
    const ai = getAiClient();
    if (!ai) {
      return getFallbackScript(topicTitle, courseCode, courseTitle);
    }

    const prompt = `You are a World-Class Computer Science Professor and Curriculum Designer preparing a lecture for course "${courseCode}: ${courseTitle}" on the topic: "${topicTitle}".
Generate a structured JSON response containing:
1. "topicTitle": string
2. "courseCode": string
3. "learningObjectives": list of 3-4 string objectives
4. "lectureOutline": list of 4-5 key sections with "time": string, "sectionTitle": string, "keyPoints": list of strings
5. "lectureScript": string (a comprehensive step-by-step word-for-word lecture script explaining the core technical concepts, math, and code)
6. "codeSnippets": list of { "language": "python" | "cpp" | "rust" | "typescript", "title": string, "code": string, "explanation": string }
7. "discussionQuestions": list of 3 thought-provoking questions for the class.

Return ONLY raw valid JSON with no markdown formatting.`;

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
    console.warn('Gemini script generation fallback triggered:', err);
    return getFallbackScript(topicTitle, courseCode, courseTitle);
  }
}

/**
 * 2. Synthesizes instant 4-option multiple-choice questions for live polling
 */
export async function generateLiveQuestion(topicTitle, courseCode = 'CS-901') {
  try {
    const ai = getAiClient();
    if (!ai) {
      return getFallbackLiveQuestion(topicTitle);
    }

    const prompt = `You are an expert Professor creating an instant live-class multiple choice question (1-minute poll) for the topic "${topicTitle}" in course "${courseCode}".
Generate a JSON object matching this schema:
{
  "question": "Clear, concise technical question suitable for a 1-minute live poll...",
  "options": [
    "Option A: ...",
    "Option B: ...",
    "Option C: ...",
    "Option D: ..."
  ],
  "correctOptionIndex": 0,
  "explanation": "Brief 1-sentence explanation of why the correct option is right."
}
Return ONLY raw valid JSON with no markdown formatting.`;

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
    console.warn('Gemini live question generation fallback triggered:', err);
    return getFallbackLiveQuestion(topicTitle);
  }
}

function getFallbackScript(topicTitle, courseCode, courseTitle) {
  return {
    topicTitle: topicTitle || 'Transformer Memory Optimization & KV Cache Allocation',
    courseCode: courseCode || 'CS-AI-901',
    learningObjectives: [
      'Understand the mathematical memory bottleneck of autoregressive inference',
      'Derive Rotary Positional Embeddings (RoPE) matrix transformations',
      'Implement ring-buffer KV Cache tensor allocations in PyTorch',
      'Analyze FlashAttention tiling algorithms vs standard dot-product attention'
    ],
    lectureOutline: [
      {
        time: '00:00 - 10:00',
        sectionTitle: 'The Memory Bandwidth Wall in Autoregressive Models',
        keyPoints: ['HBM memory bandwidth vs SRAM computation speed', 'Why sequence length quadratic scaling breaks standard attention']
      },
      {
        time: '10:00 - 25:00',
        sectionTitle: 'Rotary Position Embeddings (RoPE) Deep Dive',
        keyPoints: ['2D rotation matrices for relative position encoding', 'Complex inner product preservation properties']
      },
      {
        time: '25:00 - 45:00',
        sectionTitle: 'KV Cache Tensor Buffer Allocations',
        keyPoints: ['Pre-allocating contiguous memory chunks for Key and Value heads', 'In-place updates to avoid garbage collection latency']
      }
    ],
    lectureScript: `Good day, Operatives. Today we analyze the foundational performance limiters in modern transformer models: the KV Cache memory bottleneck and Rotary Position Embeddings (RoPE). During autoregressive token generation, the model repeatedly computes Attention across previous tokens. Without caching, this causes O(N^3) repeated matrix multiplications. By caching Key and Value projections in contiguous SRAM/VRAM blocks, we reduce inference to O(N^2) memory reads. Let us review the PyTorch tensor allocation code snippet below.`,
    codeSnippets: [
      {
        language: 'python',
        title: 'Contiguous KV Cache Allocation in PyTorch',
        code: `import torch

class KVCache:
    def __init__(self, max_batch_size, max_seq_len, num_heads, head_dim):
        self.k_cache = torch.zeros((max_batch_size, num_heads, max_seq_len, head_dim), dtype=torch.float16, device="cuda")
        self.v_cache = torch.zeros((max_batch_size, num_heads, max_seq_len, head_dim), dtype=torch.float16, device="cuda")
    
    def update(self, keys, values, start_pos):
        seq_len = keys.shape[2]
        self.k_cache[:, :, start_pos : start_pos + seq_len, :] = keys
        self.v_cache[:, :, start_pos : start_pos + seq_len, :] = values
        return self.k_cache[:, :, : start_pos + seq_len, :], self.v_cache[:, :, : start_pos + seq_len, :]`,
        explanation: 'Pre-allocates float16 CUDA buffers for Key and Value tensors to ensure zero reallocation overhead during autoregressive decoding.'
      }
    ],
    discussionQuestions: [
      'What is the trade-off between Multi-Head Attention (MHA) and Grouped-Query Attention (GQA) regarding KV Cache size?',
      'How does PageAttention resolve VRAM fragmentation in large-scale multi-tenant deployments?',
      'In RoPE, why does rotating 2D token sub-vectors preserve relative distances across sequence positions?'
    ]
  };
}

function getFallbackLiveQuestion(topicTitle) {
  return {
    question: `In high-performance systems for ${topicTitle}, what is the main advantage of pre-allocated contiguous memory pools?`,
    options: [
      'Option A: Eliminates dynamic heap allocation overhead and prevents memory fragmentation',
      'Option B: Bypasses all CPU cache levels to write directly to magnetic disk',
      'Option C: Converts floating point math operations into integer string concats',
      'Option D: Automatically encrypts all network packets using base64'
    ],
    correctOptionIndex: 0,
    explanation: 'Pre-allocated memory pools prevent runtime heap allocation delays and cache line thrashing.'
  };
}
