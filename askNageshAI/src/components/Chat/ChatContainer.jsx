import { useEffect, useRef } from "react";

import ChatToolbar from "./ChatToolbar";
import ProviderMessage from "./ProviderMessage";
import WelcomeSection from "./WelcomeSection";
import Conversation from "./Conversation";
import ChatInput from "./ChatInput";

function ChatContainer({
    provider,
    loading,
    providerMessage,
    messages,
    isThinking,
    thinkingMessage,
    error,
    followUpQuestions,
    onProviderChange,
    onFollowUpClick,
    message,
    onMessageChange,
    onSubmit,
    getProviderName,
}) {
    const chatEndRef = useRef(null);

    const hasConversation =
        messages.length > 0;

    useEffect(() => {
        if (!hasConversation) {
            return;
        }

        const scrollTimer = window.setTimeout(() => {
            chatEndRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "end",
            });
        }, 0);

        return () => {
            window.clearTimeout(scrollTimer);
        };
    }, [
        messages,
        isThinking,
        loading,
        hasConversation,
    ]);

    return (
        <section
            className="chat-container"
            aria-label="Ask Nagesh AI chat"
        >
            <ChatToolbar
                provider={provider}
                loading={loading}
                onProviderChange={
                    onProviderChange
                }
                getProviderName={
                    getProviderName
                }
            />

            {providerMessage && (
                <ProviderMessage
                    message={
                        providerMessage
                    }
                />
            )}

            {!hasConversation && (
                <WelcomeSection
                    followUpQuestions={
                        followUpQuestions
                    }
                    onFollowUpClick={
                        onFollowUpClick
                    }
                />
            )}

            {hasConversation && (
                <Conversation
                    messages={messages}
                    loading={loading}
                    isThinking={isThinking}
                    thinkingMessage={
                        thinkingMessage
                    }
                    error={error}
                    followUpQuestions={
                        followUpQuestions
                    }
                    onFollowUpClick={
                        onFollowUpClick
                    }
                />
            )}

            <ChatInput
                message={message}
                loading={loading}
                onMessageChange={
                    onMessageChange
                }
                onSubmit={onSubmit}
            />

            {/* Scroll target is intentionally after the input */}
            <div
                ref={chatEndRef}
                className="chat-container-end"
                aria-hidden="true"
            />
        </section>
    );
}

export default ChatContainer;