const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const fs = require("fs");
const path = require("path");

const OpenAI = require("openai");
const { GoogleGenAI } = require("@google/genai");

const app = express();
const PORT = process.env.PORT || 5001;

// ===============================
// LLM Clients
// ===============================

// xAI client
const xai = new OpenAI({
  apiKey: process.env.XAI_API_KEY,
  baseURL: "https://api.x.ai/v1",
});

// OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Gemini client
const gemini = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// ===============================
// Middleware
// ===============================

// Security headers
app.use(helmet());

// CORS
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://ask-nagesh-ai.vercel.app",
    ],
  }),
);

// JSON body size limit 10kb
app.use(express.json({ limit: "10kb" }));

// ===============================
// Health Check
// ===============================

app.get("/", (req, res) => {
  res.json({
    message: "Ask Nagesh AI Backend is running 🚀",
  });
});

// ===============================
// Simple RAG Retrieval
// ===============================

function retrieveContext(query) {
  const filePath = path.join(__dirname, "data", "resume.md");

  const resume = fs.readFileSync(filePath, "utf-8");

  const normalizedQuery = query.toLowerCase();

  // Split resume into ## sections
  const sections = resume
    .split(/\n(?=\*\*## |## )/)
    .map((section) => section.trim())
    .filter(Boolean);

  const sectionRules = {
    experience: {
      keywords: [
        "experience",
        "work",
        "worked",
        "working",
        "company",
        "companies",
        "employer",
        "employers",
        "career",
        "job",
        "jobs",
        "role",
        "roles",
        "current",
        "currently",
        "present",
        "project",
        "projects",
      ],
      headings: [
        "professional experience",
        "current role",
        "previous experience",
      ],
    },

    skills: {
      keywords: [
        "skill",
        "skills",
        "technology",
        "technologies",
        "tech",
        "tools",
        "framework",
        "frameworks",
        "library",
        "libraries",
        "frontend",
        "backend",
        "javascript",
        "typescript",
        "react",
        "node",
        "graphql",
        "redux",
        "zustand",
      ],
      headings: [
        "technical skills",
        "core skills",
        "current technology stack",
      ],
    },

    education: {
      keywords: [
        "education",
        "degree",
        "college",
        "university",
        "study",
        "studied",
        "qualification",
        "qualifications",
        "mca",
        "bca",
      ],
      headings: ["education"],
    },

    ai: {
      keywords: [
        "ai",
        "artificial intelligence",
        "llm",
        "genai",
        "generative ai",
        "copilot",
        "prompt",
        "prompting",
      ],
      headings: [
        "ai and professional development",
        "ai experience",
      ],
    },

    languages: {
      keywords: [
        "language",
        "languages",
        "english",
        "hindi",
        "marathi",
        "german",
      ],
      headings: ["languages"],
    },

    profile: {
      keywords: [
        "about",
        "profile",
        "summary",
        "introduction",
        "background",
        "who",
      ],
      headings: ["professional profile"],
    },
  };

  const scoredSections = sections.map((section) => {
    const lowerSection = section.toLowerCase();

    // Extract section heading
    const headingMatch = lowerSection.match(
      /(?:\*\*)?##\s+(.+?)(?:\*\*)?(?:\n|$)/
    );

    const heading = headingMatch
      ? headingMatch[1].trim()
      : "";

    let score = 0;

    for (const rule of Object.values(sectionRules)) {
      const queryMatchesRule = rule.keywords.some((keyword) =>
        normalizedQuery.includes(keyword)
      );

      if (!queryMatchesRule) {
        continue;
      }

      // Strong match when the section heading matches the topic
      if (
        rule.headings.some((headingKeyword) =>
          heading.includes(headingKeyword)
        )
      ) {
        score += 10;
      }

      // Additional score for matching words inside the section
      for (const keyword of rule.keywords) {
        if (
          normalizedQuery.includes(keyword) &&
          lowerSection.includes(keyword)
        ) {
          score += 1;
        }
      }
    }

    return {
      section,
      score,
    };
  });

  const relevantSections = scoredSections
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (relevantSections.length > 0) {
    return relevantSections
      .map((item) => item.section)
      .join("\n\n");
  }

  // If nothing relevant is found, return the full resume.
  return resume;
}

// ===============================
// Rate Limiting
// ===============================

const chatRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests. Please try again later.",
  },
});

// ===============================
// Streaming Helpers
// ===============================

function setupSSE(res) {
  res.status(200);

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  if (typeof res.flushHeaders === "function") {
    res.flushHeaders();
  }
}

function sendSSE(res, data) {
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

// ===============================
// Chat API
// ===============================

app.post("/api/chat", chatRateLimiter, async (req, res) => {
  try {
    const { message, provider = "gemini" } = req.body;

    // ===============================
    // Validate message
    // ===============================

    if (
      !message ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        error: "Message is required",
      });
    }

    if (message.length > 1000) {
      return res.status(400).json({
        error:
          "Message is too long. Please keep it under 1000 characters.",
      });
    }

    // ===============================
    // Validate provider
    // ===============================

    if (!["gemini", "openai", "xai"].includes(provider)) {
      return res.status(400).json({
        error: "Invalid LLM provider",
      });
    }

    // ===============================
    // Retrieve relevant context
    // ===============================

    const context = retrieveContext(message);

    // ===============================
    // Prepare SSE
    // ===============================

    setupSSE(res);

    sendSSE(res, {
      type: "start",
      provider,
    });

    // ===============================
    // Gemini
    // ===============================

    if (provider === "gemini") {
      const responseStream =
        await gemini.models.generateContentStream({
          model: "gemini-3.6-flash",

          contents: `
Use the following information about Nagesh to answer the user's question.

CONTEXT:
${context}

USER QUESTION:
${message}

Instructions:
- Answer using only the provided context.
- You may count, compare, summarize, and perform simple calculations using information in the context.
- When the user asks for a count, list, total, or comparison, derive the answer from the provided context.
- Do not invent information that is not present in the context.
- If the information is not available in the context, say that you don't have that information.
- Keep the answer professional and concise.
`,

          config: {
            systemInstruction:
              "You are Ask Nagesh AI, a professional AI assistant for Nagesh Jaunjal's portfolio.",
          },
        });

      for await (const chunk of responseStream) {
        const text = chunk.text;

        if (text) {
          sendSSE(res, {
            type: "delta",
            text,
          });
        }
      }

      sendSSE(res, {
        type: "done",
      });

      return res.end();
    }

    // ===============================
    // OpenAI
    // ===============================

    if (provider === "openai") {
      const responseStream = await openai.responses.create({
        model: "gpt-5.6-luna",

        stream: true,

        input: [
          {
            role: "system",
            content:
              "You are Ask Nagesh AI, a professional AI assistant for Nagesh Jaunjal's portfolio. Answer only using the provided resume context. Do not invent information.",
          },
          {
            role: "user",
            content: `
CONTEXT:
${context}

USER QUESTION:
${message}

Instructions:
- Answer using only the provided context.
- You may count, compare, summarize, and perform simple calculations using information in the context.
- When the user asks for a count, list, total, or comparison, derive the answer from the provided context.
- Do not invent information that is not present in the context.
- If the information is not available in the context, say that you don't have that information.
- Keep the answer professional and concise.
`,
          },
        ],
      });

      for await (const event of responseStream) {
        if (event.type === "response.output_text.delta") {
          sendSSE(res, {
            type: "delta",
            text: event.delta,
          });
        }
      }

      sendSSE(res, {
        type: "done",
      });

      return res.end();
    }

    // ===============================
    // xAI Grok
    // ===============================

    if (provider === "xai") {
      const responseStream = await xai.responses.create({
        model: "grok-4.6",

        stream: true,

        input: [
          {
            role: "system",
            content:
              "You are Ask Nagesh AI, a professional AI assistant for Nagesh Jaunjal's portfolio. Answer only using the provided resume context. Do not invent information.",
          },
          {
            role: "user",
            content: `
CONTEXT:
${context}

USER QUESTION:
${message}

Instructions:
- Answer using only the provided context.
- You may count, compare, summarize, and perform simple calculations using information in the context.
- When the user asks for a count, list, total, or comparison, derive the answer from the provided context.
- Do not invent information that is not present in the context.
- If the information is not available in the context, say that you don't have that information.
- Keep the answer professional and concise.
`,
          },
        ],
      });

      for await (const event of responseStream) {
        if (event.type === "response.output_text.delta") {
          sendSSE(res, {
            type: "delta",
            text: event.delta,
          });
        }
      }

      sendSSE(res, {
        type: "done",
      });

      return res.end();
    }
  } catch (error) {
    console.error("LLM API Error:", error);

    // If streaming has already started, send the error
    // through the stream instead of attempting another HTTP response.
    if (res.headersSent) {
      sendSSE(res, {
        type: "error",
        error:
          "The AI service is temporarily unavailable. Please try again later.",
      });

      return res.end();
    }

    return res.status(500).json({
      error:
        "The AI service is temporarily unavailable. Please try again later.",
    });
  }
});

// ===============================
// Start Server
// ===============================

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});