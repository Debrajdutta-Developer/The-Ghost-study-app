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
 * AI Quiz Generator Engine using Gemini 3.6 Flash
 * Generates 5 timed MCQs + 1 Coding Challenge for Faculty
 */
export async function generateAiQuiz(topicTitle, courseCode = 'CS-901') {
  try {
    const ai = getAiClient();
    if (!ai) {
      return getFallbackQuiz(topicTitle);
    }

    const prompt = `You are a Principal Computer Science Professor generating an institutional quiz for the topic: "${topicTitle}".
Generate exactly 4 Multiple Choice Questions (MCQs) and 1 Coding Challenge in valid JSON format matching this exact schema:
{
  "title": "Timed Examination: ${topicTitle}",
  "topic": "${topicTitle}",
  "durationMinutes": 15,
  "totalPoints": 100,
  "questions": [
    {
      "type": "MCQ",
      "question_text": "Detailed technical question 1...",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct_option_index": 0,
      "points": 20
    },
    ... (total 4 MCQs)
    {
      "type": "CODING_CHALLENGE",
      "question_text": "Write a function to solve...",
      "starter_code": "function solution() {\\n  // TODO\\n}",
      "points": 20
    }
  ]
}
Return ONLY valid raw JSON with no markdown syntax.`;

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
    return getFallbackQuiz(topicTitle);
  }
}

function getFallbackQuiz(topicTitle) {
  return {
    title: `Timed Examination: ${topicTitle}`,
    topic: topicTitle,
    durationMinutes: 15,
    totalPoints: 100,
    questions: [
      {
        type: "MCQ",
        question_text: `What is the foundational architectural constraint of ${topicTitle}?`,
        options: [
          "Zero-trust isolation with strict invariant verification",
          "Unencrypted HTTP communication",
          "Synchronous blocking polling loops",
          "Relying on hardcoded memory pointers"
        ],
        correct_option_index: 0,
        points: 20
      },
      {
        type: "MCQ",
        question: "How does this protocol maintain high-throughput execution under extreme concurrency?",
        options: [
          "By utilizing non-blocking asynchronous event loops and eBPF/XDP kernel acceleration",
          "By increasing disk I/O seek time",
          "By dropping all client requests without acknowledgment",
          "By forcing manual human intervention for each byte"
        ],
        correct_option_index: 0,
        points: 20
      },
      {
        type: "MCQ",
        question: "In distributed consensus, what primary problem does this design mitigate?",
        options: [
          "Split-brain scenarios during network partition events",
          "Monolithic CPU cache line thrashing",
          "Unbounded client-side CSS recalculations",
          "Overwriting static asset files"
        ],
        correct_option_index: 0,
        points: 20
      },
      {
        type: "MCQ",
        question: "Which cryptographic standard ensures authenticity of payload state transitions?",
        options: [
          "SHA-256 HMAC & RSA-4096 Digital Signatures",
          "Base64 plain encoding",
          "Caesar Cipher with offset 3",
          "MD5 hash without salt"
        ],
        correct_option_index: 0,
        points: 20
      },
      {
        type: "CODING_CHALLENGE",
        question_text: `Write an algorithm in JavaScript or Python to validate state checksums for ${topicTitle}.`,
        starter_code: "function validateChecksum(payload, expectedHash) {\n  // Implementation here\n  return true;\n}",
        points: 20
      }
    ]
  };
}
