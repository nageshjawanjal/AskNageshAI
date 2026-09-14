const assert = require("assert");
const http = require("http");

const app = require("../../../app");

const PORT = 5002;

function startServer() {
    return new Promise((resolve) => {
        const server = app.listen(PORT, () => resolve(server));
    });
}

function request(body) {
    return new Promise((resolve, reject) => {
        const req = http.request(
            {
                hostname: "127.0.0.1",
                port: PORT,
                path: "/api/chat",
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
            },
            (res) => {
                let raw = "";

                res.on("data", (chunk) => {
                    raw += chunk.toString();
                });

                res.on("end", () => {
                    resolve({
                        statusCode: res.statusCode,
                        headers: res.headers,
                        raw,
                    });
                });
            }
        );

        req.on("error", reject);

        req.write(JSON.stringify(body));
        req.end();
    });
}

function parseSSE(raw) {
    return raw
        .split("\n\n")
        .filter(Boolean)
        .map((block) => {
            const line = block
                .split("\n")
                .find((entry) => entry.startsWith("data: "));

            if (!line) {
                return null;
            }

            return JSON.parse(line.slice(6));
        })
        .filter(Boolean);
}

async function run() {
    let server;

    try {
        server = await startServer();

        // ------------------------------------------------------------
        // Health endpoint
        // ------------------------------------------------------------

        const health = await new Promise((resolve, reject) => {
            const req = http.get(
                `http://127.0.0.1:${PORT}/`,
                (res) => {
                    let raw = "";

                    res.on("data", (chunk) => {
                        raw += chunk.toString();
                    });

                    res.on("end", () => {
                        resolve({
                            statusCode: res.statusCode,
                            body: raw,
                        });
                    });
                }
            );

            req.on("error", reject);
        });

        assert.strictEqual(health.statusCode, 200);

        console.log("✅ Health endpoint");

        // ------------------------------------------------------------
        // AI-first SSE integration
        // ------------------------------------------------------------

        const response = await request({
            message: "How many years of experience does Nagesh have?",
            provider: "openai",
            history: [],
        });

        assert.strictEqual(response.statusCode, 200);

        assert(
            response.headers["content-type"]?.includes(
                "text/event-stream"
            )
        );

        const events = parseSSE(response.raw);

        assert(events.length > 0);

        const startEvent = events.find(
            (event) => event.type === "start"
        );

        const deltaEvents = events.filter(
            (event) => event.type === "delta"
        );

        const doneEvent = events.find(
            (event) => event.type === "done"
        );

        assert(startEvent);
        assert(deltaEvents.length > 0);
        assert(doneEvent);

        const answer = deltaEvents
            .map((event) => event.text || "")
            .join("");

        assert(answer.trim().length > 0);

        console.log("✅ AI-first SSE response");
        console.log("✅ Streaming delta received");
        console.log("✅ SSE completion received");
        console.log("🎉 API / SSE integration test passed");
    } catch (error) {
        console.error("❌ API / SSE integration test failed");
        throw error;
    } finally {
        if (server) {
            await new Promise((resolve) => server.close(resolve));
        }
    }
}

run().catch(() => {
    process.exit(1);
});
