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
  processQuery,
} = require("../services/query/queryService");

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
     * Determine whether this query can be
     * answered from structured resume data
     * without using an LLM.
     */
    const queryResult =
      processQuery(message);

    setupSSE(res);

    sendSSE(res, {
      type: "start",
      provider,
    });

    /*
     * Deterministic path:
     *
     * No retrieval call.
     * No LLM API call.
     * No follow-up LLM call.
     *
     * The frontend already handles streamed
     * deltas, so sending the answer as one
     * delta preserves the existing typing
     * experience through the frontend's
     * streaming queue.
     */
    if (
      queryResult.route ===
      "deterministic"
    ) {
      sendSSE(res, {
        type: "delta",
        text: queryResult.answer,
      });

      sendSSE(res, {
        type: "done",
      });

      return res.end();
    }

    /*
     * Existing LLM path.
     *
     * Complex questions continue through
     * the existing retrieval + provider
     * + follow-up flow.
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
