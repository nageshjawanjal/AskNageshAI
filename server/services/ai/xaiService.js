const {
    xai,
  } = require("../../config/llm");
  
  const {
    SYSTEM_PROMPT,
    buildUserPrompt,
  } = require("./prompt");
  
  async function streamXAI({
    context,
    message,
    history = [],
    onDelta,
  }) {
    const responseStream =
      await xai.responses.create({
        model: "grok-4.6",
        stream: true,
  
        input: [
          {
            role: "system",
            content:
              SYSTEM_PROMPT,
          },
  
          ...history,
  
          {
            role: "user",
            content:
              buildUserPrompt(
                context,
                message
              ),
          },
        ],
      });
  
    for await (
      const event of responseStream
    ) {
      if (
        event.type ===
        "response.output_text.delta"
      ) {
        onDelta(event.delta);
      }
    }
  }
  
  module.exports = streamXAI;