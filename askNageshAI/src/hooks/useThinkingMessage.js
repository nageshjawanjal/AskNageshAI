import { useEffect, useState } from "react";

export const THINKING_MESSAGES = [
    "Thinking...",
    "Just a sec...",
    "Putting the answer together...",
    "Almost there...",
    "Preparing your response...",
    "Still working on it...",
    "Almost ready...",
];

const MESSAGE_DURATIONS = [
    1200, // Thinking...
    1800, // Just a sec...
    2400, // Putting the answer together...
    3000, // Almost there...
    4000, // Preparing your response...
    4000, // Still working on it...
    4000, // Almost ready...
];

function useThinkingMessage(isThinking) {
    const [thinkingMessage, setThinkingMessage] = useState(
        THINKING_MESSAGES[0]
    );

    useEffect(() => {
        if (!isThinking) {
            setThinkingMessage(THINKING_MESSAGES[0]);
            return undefined;
        }

        let messageIndex = 0;
        let timerId;

        const showNextMessage = () => {
            messageIndex = (messageIndex + 1) % THINKING_MESSAGES.length;

            setThinkingMessage(THINKING_MESSAGES[messageIndex]);

            timerId = window.setTimeout(
                showNextMessage,
                MESSAGE_DURATIONS[messageIndex]
            );
        };

        timerId = window.setTimeout(
            showNextMessage,
            MESSAGE_DURATIONS[0]
        );

        return () => {
            window.clearTimeout(timerId);
        };
    }, [isThinking]);

    return thinkingMessage;
}

export default useThinkingMessage;