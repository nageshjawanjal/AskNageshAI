function buildConversationHistory(
    history = []
  ) {
    if (!history.length) {
      return "";
    }
  
    return history
      .map((item) => {
        const speaker =
          item.role === "assistant"
            ? "ASSISTANT"
            : "USER";
  
        return `${speaker}: ${item.content}`;
      })
      .join("\n\n");
  }
  
  function buildUserPrompt(
    context,
    message,
    history = []
  ) {
    const conversationHistory =
      buildConversationHistory(
        history
      );
  
    return `
  Use the following information about Nagesh to answer the user's question.
  
  CONTEXT:
  ${context}
  
  ${
    conversationHistory
      ? `RECENT CONVERSATION HISTORY:
  ${conversationHistory}
  
  `
      : ""
  }
  USER QUESTION:
  ${message}

  Instructions:
  - Answer using only the provided context.
  - CALCULATED FACTS are application-generated calculations from the resume's dated data. Treat them as authoritative for duration, count, total, and comparison questions.
  - When a CALCULATED FACT gives a duration, use that duration directly instead of saying that the exact duration is not specified.
  - Treat an employment period ending in "Present" as continuing through the current date used by the application.
  - Use recent conversation history to understand references such as "he", "his", "his current project", "that company", "there", or "the previous one".
  - Conversation history helps understand the user's intent, but it is not a source of new facts.
  - You may count, compare, summarize, and perform simple calculations using the provided context.
  - When the user asks for a count, list, total, or comparison, derive the answer from the provided context.
  - Do not invent information that is not present in the context.
  - If the information is not available in the context, say that you don't have that information.
  - Keep the answer professional and concise.
  `;
  }
  
  const SYSTEM_PROMPT =
    "You are Ask Nagesh AI, a professional AI assistant for Nagesh Jaunjal's portfolio.";
  
  module.exports = {
    SYSTEM_PROMPT,
    buildUserPrompt,
    buildConversationHistory,
  };