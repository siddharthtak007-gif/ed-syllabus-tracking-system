import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const port = process.env.PORT || 3000;

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const examPatterns = {
  "SSC CHSL": {
    reasoning: [
      "alphabet series",
      "blood relation",
      "coding-decoding",
      "direction sense",
      "embedded figure"
    ],
    aptitude: [
      "percentage",
      "ratio and proportion",
      "simple interest",
      "time and work",
      "data interpretation"
    ]
  },
  "SSC CGL": {
    reasoning: [
      "matrix analogy",
      "statement conclusion",
      "syllogism",
      "seating arrangement",
      "non-verbal reasoning"
    ],
    aptitude: [
      "profit and loss",
      "average",
      "number system",
      "geometry",
      "mensuration"
    ]
  },
  UPSC: {
    reasoning: [
      "analytical reasoning",
      "critical reasoning",
      "logical deduction",
      "decision making",
      "reading-based inference"
    ],
    aptitude: [
      "CSAT numeracy",
      "permutation and combination",
      "probability",
      "graphs and charts",
      "mixed arithmetic sets"
    ]
  }
};

const fallbackQuestionBank = [
  {
    type: "Logical Reasoning",
    stem:
      "In a certain code, GOVERNMENT is written as HPWFS_ONFOU after shifting each letter one step forward. Using the same pattern, how will CHAIRMAN be written?",
    options: ["DIBJSNBO", "DIBJSNAN", "DIBKSNBO", "EIBJSNBO"],
    answer: "DIBJSNBO",
    explanation:
      "Each letter is shifted forward by one place in the alphabet. C becomes D, H becomes I, and so on."
  },
  {
    type: "Quantitative Aptitude",
    stem:
      "A student completes 24% of a syllabus in 6 days at a steady pace. How much of the syllabus will be completed in 20 days at the same pace?",
    options: ["72%", "76%", "80%", "84%"],
    answer: "80%",
    explanation:
      "Daily completion rate is 24/6 = 4%. Over 20 days, completion is 20 x 4% = 80%."
  },
  {
    type: "Logical Reasoning",
    stem:
      "Five students P, Q, R, S, and T sit in a row facing north. Q is immediately to the right of P. R is immediately to the right of Q. S is at one end. Who sits in the middle?",
    options: ["P", "Q", "R", "T"],
    answer: "Q",
    explanation:
      "If S is at one end, the consecutive block P-Q-R must occupy positions 2, 3, and 4, so Q is in the middle."
  },
  {
    type: "Quantitative Aptitude",
    stem:
      "The ratio of study hours for Quant and Reasoning is 5:3. If a learner spends 32 hours in total, how many hours are spent on Reasoning?",
    options: ["10", "12", "14", "15"],
    answer: "12",
    explanation:
      "Total parts = 8. Each part = 32/8 = 4 hours. Reasoning = 3 x 4 = 12 hours."
  }
];

function buildFallbackQuestions({ exam, topic, focusArea, count, difficulty }) {
  return Array.from({ length: count }, (_, index) => {
    const base = fallbackQuestionBank[index % fallbackQuestionBank.length];
    return {
      id: `${exam}-${topic}-${focusArea}-${index + 1}`.replace(/\s+/g, "-").toLowerCase(),
      ...base,
      stem: `${base.stem} [${exam} | ${topic} | ${difficulty}]`,
      sourceMode: "fallback"
    };
  });
}

function extractJsonBlock(text) {
  const match = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
  return match ? match[0] : null;
}

async function generateWithOpenAI(payload) {
  const { exam, topic, focusArea, difficulty, count } = payload;
  const patterns = examPatterns[exam] ?? examPatterns["SSC CHSL"];
  const patternHints = patterns[focusArea.toLowerCase()] ?? [];

  const prompt = `
You are generating practice content for Indian competitive government exams.
Return valid JSON only with this shape:
{
  "questions": [
    {
      "id": "string",
      "type": "Logical Reasoning or Quantitative Aptitude",
      "stem": "string",
      "options": ["string", "string", "string", "string"],
      "answer": "string",
      "explanation": "string"
    }
  ]
}

Constraints:
- Exam: ${exam}
- Topic: ${topic}
- Focus area: ${focusArea}
- Difficulty: ${difficulty}
- Number of questions: ${count}
- Mirror common patterns from previous year papers.
- Use fresh wording, not copied paper text.
- Exactly 4 options for each question.
- Make explanations concise and student-friendly.
- Include a balanced mix using these pattern hints when relevant: ${patternHints.join(", ")}.
`;

  const response = await client.responses.create({
    model: process.env.OPENAI_MODEL || "gpt-5.4-mini",
    input: prompt
  });

  const raw = response.output_text || "";
  const jsonBlock = extractJsonBlock(raw);
  if (!jsonBlock) {
    throw new Error("Model did not return JSON");
  }

  const parsed = JSON.parse(jsonBlock);
  if (!Array.isArray(parsed.questions)) {
    throw new Error("Invalid questions payload");
  }

  return parsed.questions.map((question, index) => ({
    id: question.id || `${exam}-${topic}-${index + 1}`.replace(/\s+/g, "-").toLowerCase(),
    type: question.type,
    stem: question.stem,
    options: question.options,
    answer: question.answer,
    explanation: question.explanation,
    sourceMode: "openai"
  }));
}

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    aiConfigured: Boolean(process.env.OPENAI_API_KEY),
    model: process.env.OPENAI_MODEL || "gpt-5.4-mini"
  });
});

app.post("/api/practice/generate", async (req, res) => {
  const payload = {
    exam: req.body?.exam || "SSC CHSL",
    topic: req.body?.topic || "General Intelligence",
    focusArea: req.body?.focusArea || "Reasoning",
    difficulty: req.body?.difficulty || "Medium",
    count: Math.min(Math.max(Number(req.body?.count) || 5, 1), 10)
  };

  try {
    const questions = client
      ? await generateWithOpenAI(payload)
      : buildFallbackQuestions(payload);

    res.json({
      mode: client ? "openai" : "fallback",
      metadata: payload,
      questions
    });
  } catch (error) {
    res.json({
      mode: "fallback",
      metadata: payload,
      warning: "OpenAI generation was unavailable, so fallback questions were used.",
      questions: buildFallbackQuestions(payload)
    });
  }
});

app.use((_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(port, () => {
  console.log(`EdTech MVP running at http://localhost:${port}`);
});
