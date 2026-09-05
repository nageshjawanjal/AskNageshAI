import { API_URL } from "../config/env";
import { parseSSEEvent } from "../utils/sseParser";

function processSSEEvent(event, callbacks) {
    const data = parseSSEEvent(event);

    if (!data) {
        return;
    }

    const { onDelta, onDone, onError } = callbacks;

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

    const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            message,
            provider,
        }),
    });

    if (!response.ok) {
        let data = {};

        try {
            data = await response.json();
        } catch {
            // Ignore JSON parse failure.
        }

        throw new Error(
            data.error ||
                `Request failed with status ${response.status}`
        );
    }

    if (!response.body) {
        throw new Error(
            "Streaming is not supported by this response."
        );
    }

    const reader = response.body.getReader();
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

            const events = buffer.split(/\r?\n\r?\n/);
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