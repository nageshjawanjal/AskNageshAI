const retrieveContext = require("../services/retrieval/retrieveContext");

const streamGemini = require("../services/ai/geminiService");
const streamOpenAI = require("../services/ai/openaiService");
const streamXAI = require("../services/ai/xaiService");

const {
  setupSSE,
  sendSSE,
} = require("../utils/sse");

const providers = {
  gemini: streamGemini,
  openai: streamOpenAI,
  xai: streamXAI,
};

async function chatController(req, res) {
  try {
    const {
      message,
      provider = "gemini",
      history = [],
    } = req.body;

    const context =
      retrieveContext(message);

    setupSSE(res);

    sendSSE(res, {
      type: "start",
      provider,
    });

    const streamProvider =
      providers[provider];

    if (!streamProvider) {
      return res.end();
    }

    await streamProvider({
      context,
      message,
      history,

      onDelta: (text) => {
        sendSSE(res, {
          type: "delta",
          text,
        });
      },
    });

    sendSSE(res, {
      type: "done",
    });

    return res.end();
  } catch (error) {
    console.error(
      "LLM API Error:",
      error
    );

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
}

module.exports = chatController;