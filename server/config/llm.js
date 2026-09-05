const OpenAI = require("openai");
const { GoogleGenAI } = require("@google/genai");

const env = require("./env");

// OpenAI
const openai = new OpenAI({
  apiKey: env.openaiApiKey,
});

// xAI
const xai = new OpenAI({
  apiKey: env.xaiApiKey,
  baseURL: "https://api.x.ai/v1",
});

// Gemini
const gemini = new GoogleGenAI({
  apiKey: env.geminiApiKey,
});

module.exports = {
  openai,
  gemini,
  xai,
};