function setupSSE(res) {
    res.status(200);

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");

    if (typeof res.flushHeaders === "function") {
        res.flushHeaders();
    }
}

function sendSSE(res, data) {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
}

module.exports = {
    setupSSE,
    sendSSE,
};