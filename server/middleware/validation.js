const VALID_PROVIDERS = ["gemini", "openai", "xai"];

function validateChatRequest(req, res, next) {
  const { message, provider = "gemini" } = req.body;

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

  if (!VALID_PROVIDERS.includes(provider)) {
    return res.status(400).json({
      error: "Invalid LLM provider",
    });
  }

  next();
}

module.exports = {
  validateChatRequest,
  VALID_PROVIDERS,
};