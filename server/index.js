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

  const queryWords = query
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word.length > 2);

  const sections = resume.split("\n## ");

  const scoredSections = sections.map((section) => {
    const lowerSection = section.toLowerCase();

    const score = queryWords.reduce((total, word) => {
      return total + (lowerSection.includes(word) ? 1 : 0);
    }, 0);

    return {
      section,
      score,
    };
  });

  const relevantSections = scoredSections
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return relevantSections.length > 0
    ? relevantSections.map((item) => item.section).join("\n## ")
    : resume;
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
    // Gemini
    // ===============================

    if (provider === "gemini") {
      const response = await gemini.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `
Use the following information about Nagesh to answer the user's question.

CONTEXT:
${context}

USER QUESTION:
${message}

Instructions:
- Answer using only the provided context.
- Do not invent information.
- If the information is not available in the context, say that you don't have that information.
- Keep the answer professional and concise.
`,
        config: {
          systemInstruction:
            "You are Ask Nagesh AI, a professional AI assistant for Nagesh Jaunjal's portfolio.",
        },
      });

      return res.json({
        provider: "gemini",
        reply: response.text,
      });
    }

    // ===============================
    // OpenAI
    // ===============================

    if (provider === "openai") {
      const response = await openai.responses.create({
        model: "gpt-5.6-luna",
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
- Do not invent information.
- If the information is not available in the context, say that you don't have that information.
- Keep the answer professional and concise.
`,
          },
        ],
      });

      return res.json({
        provider: "openai",
        reply: response.output_text,
      });
    }

    // ===============================
    // xAI Grok
    // ===============================

    if (provider === "xai") {
      const response = await xai.responses.create({
        model: "grok-4.6",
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
- Do not invent information.
- If the information is not available in the context, say that you don't have that information.
- Keep the answer professional and concise.
`,
          },
        ],
      });

      return res.json({
        provider: "xai",
        reply: response.output_text,
      });
    }
  } catch (error) {
    console.error("LLM API Error:", error);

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