require("dotenv").config();

const env = {
  port: process.env.PORT || 5001,

  openaiApiKey: process.env.OPENAI_API_KEY,
  geminiApiKey: process.env.GEMINI_API_KEY,
  xaiApiKey: process.env.XAI_API_KEY,

  allowedOrigins: [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://192.168.1.8:5173",
    "https://ask-nagesh-ai.vercel.app",
  ],
};

module.exports = env;