const {
    openai,
    gemini,
    xai,
  } = require("../../config/llm");
  
  const MAX_FOLLOW_UPS = 3;
  
  function buildFollowUpPrompt({
    context,
    message,
    response,
    history = [],
  }) {
    const recentHistory =
      history
        .slice(-6)
        .map(
          (item) =>
            `${item.role.toUpperCase()}: ${item.content}`
        )
        .join("\n\n");
  
    return `
  You are generating follow-up questions for Ask Nagesh AI.
  
  The goal is to suggest useful questions that a recruiter,
  hiring manager, or visitor may naturally ask next.
  
  RESUME CONTEXT:
  ${context}
  
  RECENT CONVERSATION:
  ${recentHistory || "None"}
  
  LATEST USER QUESTION:
  ${message}
  
  LATEST AI RESPONSE:
  ${response}
  
  Generate exactly 3 short follow-up questions.
  
  Rules:
  - Questions must be directly related to the latest answer.
  - Questions must be answerable using the provided resume context.
  - Do not introduce facts that are not in the resume context.
  - Avoid repeating the user's latest question.
  - Avoid generic questions such as "Tell me more".
  - Make the questions feel natural and useful.
  - Prefer specific questions about experience, role, project, technology, skills, education, or AI work when relevant.
  - Return JSON only.
  - The response must be a JSON array containing exactly 3 strings.
  
  Example:
  [
    "What technologies does he use in this project?",
    "What is his role in the project?",
    "How does this project relate to his previous experience?"
  ]
  `;
  }
  
  function cleanQuestions(value) {
    if (!Array.isArray(value)) {
      return [];
    }
  
    return value
      .filter(
        (question) =>
          typeof question ===
            "string" &&
          question.trim()
      )
      .map((question) =>
        question
          .trim()
          .replace(/^["'`]+/, "")
          .replace(/["'`]+$/, "")
      )
      .filter(Boolean)
      .slice(0, MAX_FOLLOW_UPS);
  }
  
  function parseQuestions(text) {
    if (
      typeof text !== "string" ||
      !text.trim()
    ) {
      return [];
    }
  
    try {
      const parsed =
        JSON.parse(text);
  
      return cleanQuestions(
        parsed
      );
    } catch {
      /*
       * Some providers may wrap JSON in
       * markdown fences. Try extracting
       * the JSON array.
       */
      const match =
        text.match(
          /\[[\s\S]*\]/
        );
  
      if (!match) {
        return [];
      }
  
      try {
        return cleanQuestions(
          JSON.parse(
            match[0]
          )
        );
      } catch {
        return [];
      }
    }
  }
  
  async function generateOpenAIFollowUps(
    prompt
  ) {
    const response =
      await openai.responses.create(
        {
          model: "gpt-5.6-luna",
  
          input: [
            {
              role: "system",
              content:
                "Generate concise, context-aware follow-up questions. Return valid JSON only.",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
        }
      );
  
    return parseQuestions(
      response.output_text
    );
  }
  
  async function generateXAIFollowUps(
    prompt
  ) {
    const response =
      await xai.responses.create(
        {
          model: "grok-4.6",
  
          input: [
            {
              role: "system",
              content:
                "Generate concise, context-aware follow-up questions. Return valid JSON only.",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
        }
      );
  
    return parseQuestions(
      response.output_text
    );
  }
  
  async function generateGeminiFollowUps(
    prompt
  ) {
    const response =
      await gemini.models.generateContent(
        {
          model:
            "gemini-3.6-flash",
  
          contents: prompt,
  
          config: {
            systemInstruction:
              "Generate concise, context-aware follow-up questions. Return valid JSON only.",
          },
        }
      );
  
    return parseQuestions(
      response.text
    );
  }
  
  async function generateFollowUps({
    provider,
    context,
    message,
    response,
    history = [],
  }) {
    if (!response?.trim()) {
      return [];
    }
  
    const prompt =
      buildFollowUpPrompt({
        context,
        message,
        response,
        history,
      });
  
    if (provider === "openai") {
      return generateOpenAIFollowUps(
        prompt
      );
    }
  
    if (provider === "gemini") {
      return generateGeminiFollowUps(
        prompt
      );
    }
  
    if (provider === "xai") {
      return generateXAIFollowUps(
        prompt
      );
    }
  
    return [];
  }
  
  module.exports = {
    generateFollowUps,
  };