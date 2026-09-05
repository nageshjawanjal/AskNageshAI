const {
    gemini,
  } = require("../../config/llm");
  
  const {
    SYSTEM_PROMPT,
    buildUserPrompt,
  } = require("./prompt");
  
  async function streamGemini({
    context,
    message,
    history = [],
    onDelta,
  }) {
    const responseStream =
      await gemini.models.generateContentStream(
        {
          model:
            "gemini-3.6-flash",
  
          contents:
            buildUserPrompt(
              context,
              message,
              history
            ),
  
          config: {
            systemInstruction:
              SYSTEM_PROMPT,
          },
        }
      );
  
    for await (
      const chunk of responseStream
    ) {
      const text = chunk.text;
  
      if (text) {
        onDelta(text);
      }
    }
  }
  
  module.exports = streamGemini;