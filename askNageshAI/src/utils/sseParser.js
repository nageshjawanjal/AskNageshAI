export function parseSSEEvent(event) {
    const lines = event.split(/\r?\n/);

    const dataLines = lines
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).trimStart());

    if (dataLines.length === 0) {
        return null;
    }

    try {
        return JSON.parse(dataLines.join("\n"));
    } catch {
        return null;
    }
}