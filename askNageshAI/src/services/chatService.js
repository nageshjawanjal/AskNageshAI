import { API_URL } from "../config/env";
import { parseSSEEvent } from "../utils/sseParser";

const REQUEST_TIMEOUT = 60000;
const STREAM_INACTIVITY_TIMEOUT = 30000;

function processSSEEvent(event, callbacks) {
    const {
        onDelta,
        onDone,
        onFollowUps,
        onError,
    } = callbacks;

    const data = parseSSEEvent(event);

    if (!data) {
        return;
    }

    if (
        data.type === "delta" &&
        data.text
    ) {
        onDelta?.(data.text);
        return;
    }

    if (
        data.type === "followups" &&
        Array.isArray(data.questions)
    ) {
        onFollowUps?.(data.questions);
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

function createTimeoutError(type) {
    if (type === "inactivity") {
        return new Error(
            "The AI service stopped responding. Please try again."
        );
    }

    return new Error(
        "The AI service took too long to respond. Please try again."
    );
}

export async function streamChat({
    message,
    provider,
    history = [],
    onDelta,
    onDone,
    onFollowUps,
    onError,
}) {
    if (!API_URL) {
        throw new Error(
            "API URL is not configured. Please check the Vercel environment variable."
        );
    }

    const controller = new AbortController();

    let requestTimeoutId = null;
    let inactivityTimeoutId = null;

    const clearTimers = () => {
        if (requestTimeoutId) {
            window.clearTimeout(
                requestTimeoutId
            );
            requestTimeoutId = null;
        }

        if (inactivityTimeoutId) {
            window.clearTimeout(
                inactivityTimeoutId
            );
            inactivityTimeoutId = null;
        }
    };

    const abortForTimeout = (
        timeoutType
    ) => {
        controller.abort(
            createTimeoutError(
                timeoutType
            )
        );
    };

    requestTimeoutId =
        window.setTimeout(() => {
            abortForTimeout("request");
        }, REQUEST_TIMEOUT);

    const resetInactivityTimeout = () => {
        if (inactivityTimeoutId) {
            window.clearTimeout(
                inactivityTimeoutId
            );
        }

        inactivityTimeoutId =
            window.setTimeout(() => {
                abortForTimeout(
                    "inactivity"
                );
            }, STREAM_INACTIVITY_TIMEOUT);
    };

    try {
        const response = await fetch(
            `${API_URL}/api/chat`,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json",
                },

                body: JSON.stringify({
                    message,
                    provider,
                    history,
                }),

                signal: controller.signal,
            }
        );

        if (!response.ok) {
            let data = {};

            try {
                data =
                    await response.json();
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

        const reader =
            response.body.getReader();

        const decoder =
            new TextDecoder();

        let buffer = "";

        resetInactivityTimeout();

        try {
            while (true) {
                const {
                    value,
                    done,
                } = await reader.read();

                if (done) {
                    break;
                }

                resetInactivityTimeout();

                buffer += decoder.decode(
                    value,
                    {
                        stream: true,
                    }
                );

                const events =
                    buffer.split(
                        /\r?\n\r?\n/
                    );

                buffer =
                    events.pop() || "";

                for (
                    const event of events
                ) {
                    processSSEEvent(
                        event,
                        {
                            onDelta,
                            onDone,
                            onFollowUps,
                            onError,
                        }
                    );
                }
            }

            buffer += decoder.decode();

            if (buffer.trim()) {
                processSSEEvent(
                    buffer,
                    {
                        onDelta,
                        onDone,
                        onFollowUps,
                        onError,
                    }
                );
            }
        } finally {
            reader.releaseLock();
        }
    } catch (err) {
        if (
            err?.name ===
            "AbortError"
        ) {
            const reason =
                controller.signal
                    .reason;

            if (
                reason instanceof Error
            ) {
                throw reason;
            }

            throw new Error(
                "The AI service took too long to respond. Please try again."
            );
        }

        throw err;
    } finally {
        clearTimers();
    }
}