const DISPLAY_DELAY = 35;
const DISPLAY_CHUNK_SIZE = 24;

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export function createStreamingQueue({
  onChunk,
  delay = DISPLAY_DELAY,
  chunkSize = DISPLAY_CHUNK_SIZE,
}) {
  let buffer = "";
  let processing = false;
  let finished = false;
  let displayedContent = false;

  const processQueue = async () => {
    if (processing) {
      return;
    }

    processing = true;

    try {
      while (buffer.length > 0) {
        const chunk = buffer.slice(0, chunkSize);
        buffer = buffer.slice(chunk.length);

        onChunk(chunk);
        displayedContent = true;

        if (buffer.length > 0) {
          await sleep(delay);
        }
      }
    } finally {
      processing = false;
    }
  };

  const push = (text) => {
    if (!text || finished) {
      return;
    }

    buffer += text;

    void processQueue();
  };

  const finish = async () => {
    while (processing || buffer.length > 0) {
      await sleep(10);
    }

    finished = true;
  };

  const clear = () => {
    buffer = "";
    finished = true;
  };

  const hasDisplayedContent = () => {
    return displayedContent;
  };

  return {
    push,
    finish,
    clear,
    hasDisplayedContent,
  };
}