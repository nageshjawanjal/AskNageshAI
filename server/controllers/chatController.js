const retrieveContext =
  require("../services/retrieval/retrieveContext");

const streamGemini =
  require("../services/ai/geminiService");

const streamOpenAI =
  require("../services/ai/openaiService");

const streamXAI =
  require("../services/ai/xaiService");

const {
  generateFollowUps,
} = require("../services/ai/followUpService");

const {
  setupSSE,
  sendSSE,
} = require("../utils/sse");

const providers = {
  gemini: streamGemini,
  openai: streamOpenAI,
  xai: streamXAI,
};

async function chatController(
  req,
  res
) {
  try {
    const {
      message,
      provider = "gemini",
      history = [],
    } = req.body;

    const streamProvider =
      providers[provider];

    if (!streamProvider) {
      return res.status(400).json({
        error:
          "Invalid LLM provider",
      });
    }

    /*
     * AI-FIRST MODE:
     *
     * Every request goes through the selected LLM provider.
     * The existing deterministic Smart Resume Engine remains
     * in the codebase but is intentionally bypassed here for now.
     *
     * Retrieval still runs before the LLM call so only resume data
     * relevant to the user's question is sent to the provider.
     */
    setupSSE(res);

    sendSSE(res, {
      type: "start",
      provider,
    });

    /*
     * LLM path.
     *
     * All questions use the existing retrieval + provider
     * + follow-up flow in AI-first mode.
     */
    const context =
      retrieveContext(
        message
      );

    /*
     * Collect the complete answer while
     * still streaming every delta to the
     * frontend.
     */
    let fullResponse = "";

    await streamProvider({
      context,
      message,
      history,

      onDelta: (text) => {
        fullResponse += text;

        sendSSE(res, {
          type: "delta",
          text,
        });
      },
    });

    /*
     * Generate contextual follow-ups
     * only after the main AI response
     * has completed.
     *
     * Failure here must never break the
     * already completed AI response.
     */
    try {
      const followUpQuestions =
        await generateFollowUps({
          provider,
          context,
          message,
          response:
            fullResponse,
          history,
        });

      if (
        followUpQuestions.length >
        0
      ) {
        sendSSE(res, {
          type: "followups",
          questions:
            followUpQuestions,
        });
      }
    } catch (followUpError) {
      console.error(
        "Follow-up generation failed:",
        followUpError
      );

      /*
       * Deliberately continue.
       * The main AI response is already
       * successful.
       */
    }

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

module.exports =
  chatController;
