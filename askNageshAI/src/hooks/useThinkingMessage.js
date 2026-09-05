import { useEffect, useState } from "react";
import { THINKING_MESSAGES } from "../constants/thinkingMessages";

function useThinkingMessage(isThinking) {
  const [thinkingMessage, setThinkingMessage] =
    useState(THINKING_MESSAGES[0]);

  useEffect(() => {
    if (!isThinking) {
      return;
    }

    let currentIndex = 0;
    let timer;

    setThinkingMessage(THINKING_MESSAGES[0]);

    const scheduleNextMessage = () => {
      const delay =
        currentIndex === 0 ? 2000 : 2500;

      timer = setTimeout(() => {
        currentIndex += 1;

        if (
          currentIndex < THINKING_MESSAGES.length
        ) {
          setThinkingMessage(
            THINKING_MESSAGES[currentIndex]
          );

          scheduleNextMessage();
        }
      }, delay);
    };

    scheduleNextMessage();

    return () => {
      clearTimeout(timer);
    };
  }, [isThinking]);

  return thinkingMessage;
}

export default useThinkingMessage;