import { API_URL } from "../config/env";

function processSSEEvent(event, callbacks) {
  const {
    onDelta,
    onDone,
    onError,
  } = callbacks;

  const line = event
    .split("\n")
    .find((item) => item.startsWith("data: "));

  if (!line) {
    return;
  }

  const jsonData = line.replace("data: ", "");

  let data;

  try {
    data = JSON.parse(jsonData);
  } catch {
    return;
  }

  if (data.type === "delta" && data.text) {
    onDelta?.(data.text);
    return;
  }

  if (data.type === "error") {
    onError?.(
      data.error ||
        "The AI service is temporarily unavailable."
    );
    return;
  }

  if (data.type === "done") {
    onDone?.();
  }
}

export async function streamChat({
  message,
  provider,
  onDelta,
  onDone,
  onError,
}) {
  if (!API_URL) {
    throw new Error(
      "API URL is not configured. Please check the Vercel environment variable."
    );
  }

  const res = await fetch(`${API_URL}/api/chat`, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      message,
      provider,
    }),
  });

  if (!res.ok) {
    let data = {};

    try {
      data = await res.json();
    } catch {
      // Ignore JSON parse failure
    }

    throw new Error(
      data.error ||
        `Request failed with status ${res.status}`
    );
  }

  if (!res.body) {
    throw new Error(
      "Streaming is not supported by this response."
    );
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();

      if (done) {
        break;
      }

      buffer += decoder.decode(value, {
        stream: true,
      });

      const events = buffer.split("\n\n");

      buffer = events.pop() || "";

      for (const event of events) {
        processSSEEvent(event, {
          onDelta,
          onDone,
          onError,
        });
      }
    }

    buffer += decoder.decode();

    if (buffer.trim()) {
      processSSEEvent(buffer, {
        onDelta,
        onDone,
        onError,
      });
    }
  } finally {
    reader.releaseLock();
  }
}