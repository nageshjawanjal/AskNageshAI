const VALID_PROVIDERS = [
    "gemini",
    "openai",
    "xai",
  ];
  
  const MAX_HISTORY_MESSAGES = 6;
  const MAX_HISTORY_MESSAGE_LENGTH = 1500;
  
  function sanitizeHistory(history) {
    if (!Array.isArray(history)) {
      return [];
    }
  
    return history
      .filter(
        (item) =>
          item &&
          (item.role === "user" ||
            item.role === "assistant") &&
          typeof item.content ===
            "string" &&
          item.content.trim()
      )
      .slice(-MAX_HISTORY_MESSAGES)
      .map((item) => ({
        role: item.role,
  
        content: item.content
          .trim()
          .slice(
            0,
            MAX_HISTORY_MESSAGE_LENGTH
          ),
      }));
  }
  
  function validateChatRequest(
    req,
    res,
    next
  ) {
    const {
      message,
      provider = "gemini",
      history = [],
    } = req.body;
  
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
  
    if (
      !VALID_PROVIDERS.includes(
        provider
      )
    ) {
      return res.status(400).json({
        error: "Invalid LLM provider",
      });
    }
  
    if (!Array.isArray(history)) {
      return res.status(400).json({
        error:
          "Invalid conversation history",
      });
    }
  
    req.body.history =
      sanitizeHistory(history);
  
    next();
  }
  
  module.exports = {
    validateChatRequest,
    VALID_PROVIDERS,
    MAX_HISTORY_MESSAGES,
  };