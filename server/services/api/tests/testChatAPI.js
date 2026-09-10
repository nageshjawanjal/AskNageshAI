const assert = require("assert");

process.env.NODE_ENV = "test";

const http = require("http");

const app = require("../../../app");

function request({
    method = "POST",
    path = "/api/chat",
    body,
    headers = {},
}) {
    return new Promise((resolve, reject) => {
        const payload =
            body === undefined
                ? ""
                : JSON.stringify(body);

        const server = app.listen(0, () => {
            const port =
                server.address().port;

            const req =
                http.request(
                    {
                        hostname:
                            "127.0.0.1",
                        port,
                        path,
                        method,
                        headers: {
                            "Content-Type":
                                "application/json",
                            "Content-Length":
                                Buffer.byteLength(
                                    payload
                                ),
                            ...headers,
                        },
                    },
                    (res) => {
                        let data = "";

                        res.setEncoding(
                            "utf8"
                        );

                        res.on(
                            "data",
                            (chunk) => {
                                data +=
                                    chunk;
                            }
                        );

                        res.on(
                            "end",
                            () => {
                                server.close(
                                    () => {
                                        resolve(
                                            {
                                                status:
                                                    res.statusCode,
                                                headers:
                                                    res.headers,
                                                body:
                                                    data,
                                            }
                                        );
                                    }
                                );
                            }
                        );
                    }
                );

            req.on(
                "error",
                (error) => {
                    server.close(
                        () =>
                            reject(error)
                    );
                }
            );

            req.write(payload);
            req.end();
        });
    });
}

function parseSSE(body) {
    return body
        .split("\n\n")
        .map((chunk) =>
            chunk
                .split("\n")
                .find((line) =>
                    line.startsWith(
                        "data: "
                    )
                )
        )
        .filter(Boolean)
        .map((line) =>
            JSON.parse(
                line.slice(6)
            )
        );
}

async function run() {
    console.log(
        "\n=== API / SSE INTEGRATION TEST ===\n"
    );

    // Health endpoint
    const health =
        await request({
            method: "GET",
            path: "/",
        });

    assert.strictEqual(
        health.status,
        200
    );

    assert(
        health.body.includes(
            "Ask Nagesh AI Backend is running"
        )
    );

    console.log(
        "✅ Health endpoint"
    );

    // Deterministic path
    const deterministic =
        await request({
            body: {
                message:
                    "How many years of experience does Nagesh have?",
                provider:
                    "openai",
                history: [],
            },
        });

    assert.strictEqual(
        deterministic.status,
        200
    );

    assert(
        deterministic.headers[
            "content-type"
        ].includes(
            "text/event-stream"
        )
    );

    const deterministicEvents =
        parseSSE(
            deterministic.body
        );

    assert.strictEqual(
        deterministicEvents[0].type,
        "start"
    );

    assert.strictEqual(
        deterministicEvents[0]
            .provider,
        "openai"
    );

    const deterministicText =
        deterministicEvents
            .filter(
                (event) =>
                    event.type ===
                    "delta"
            )
            .map(
                (event) =>
                    event.text
            )
            .join("");

    assert(
        deterministicText.includes(
            "7+ years"
        )
    );

    assert.strictEqual(
        deterministicEvents.at(-1)
            .type,
        "done"
    );

    console.log(
        "✅ Deterministic SSE path"
    );

    // Validation: empty message
    const empty =
        await request({
            body: {
                message: "",
                provider:
                    "openai",
            },
        });

    assert.strictEqual(
        empty.status,
        400
    );

    assert(
        empty.body.includes(
            "Message is required"
        )
    );

    console.log(
        "✅ Empty-message validation"
    );

    // Validation: invalid provider
    const invalidProvider =
        await request({
            body: {
                message:
                    "Tell me about Nagesh",
                provider:
                    "invalid-provider",
            },
        });

    assert.strictEqual(
        invalidProvider.status,
        400
    );

    assert(
        invalidProvider.body.includes(
            "Invalid LLM provider"
        )
    );

    console.log(
        "✅ Provider validation"
    );

    // Validation: invalid history
    const invalidHistory =
        await request({
            body: {
                message:
                    "Tell me about Nagesh",
                provider:
                    "openai",
                history: {},
            },
        });

    assert.strictEqual(
        invalidHistory.status,
        400
    );

    assert(
        invalidHistory.body.includes(
            "Invalid conversation history"
        )
    );

    console.log(
        "✅ History validation"
    );

    // History sanitization
    const tooMuchHistory =
        Array.from(
            { length: 10 },
            (_, index) => ({
                role:
                    index % 2 === 0
                        ? "user"
                        : "assistant",
                content:
                    `message-${index}`,
            })
        );

    /*
     * We use a deterministic question here
     * so this test does not spend an LLM call.
     * Validation still sanitizes the request
     * before the controller executes.
     */
    const sanitized =
        await request({
            body: {
                message:
                    "What was Nagesh's role at Sutherland?",
                provider:
                    "gemini",
                history:
                    tooMuchHistory,
            },
        });

    assert.strictEqual(
        sanitized.status,
        200
    );

    const sanitizedEvents =
        parseSSE(
            sanitized.body
        );

    assert(
        sanitizedEvents.some(
            (event) =>
                event.type ===
                "delta" &&
                event.text.includes(
                    "Senior Software Engineer"
                )
        )
    );

    console.log(
        "✅ History validation/sanitization"
    );

    // Request body limit
    const oversized =
        await request({
            body: {
                message:
                    "x".repeat(11000),
                provider:
                    "openai",
            },
        });

    assert(
        oversized.status === 413 ||
            oversized.status === 400,
        `Expected 413/400, got ${oversized.status}`
    );

    console.log(
        "✅ Request body limit"
    );

    console.log(
        "\n🎉 API / SSE integration tests passed\n"
    );
}

run().catch((error) => {
    console.error(
        "\n❌ API / SSE integration test failed\n"
    );
    console.error(error);
    process.exit(1);
});
