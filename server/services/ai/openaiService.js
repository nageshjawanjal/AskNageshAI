const {
    openai,
  } = require("../../config/llm");
  
  const {
    SYSTEM_PROMPT,
    buildUserPrompt,
  } = require("./prompt");
  
  async function streamOpenAI({
    context,
    message,
    history = [],
    onDelta,
  }) {
    const responseStream =
      await openai.responses.create({
        model: "gpt-5.6-luna",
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
  
  module.exports = streamOpenAI;