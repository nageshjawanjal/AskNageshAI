import UserMessage from "./UserMessage";
import ThinkingMessage from "./ThinkingMessage";
import AssistantMessage from "./AssistantMessage";
import ErrorMessage from "./ErrorMessage";
import FollowUpQuestions from "./FollowUpQuestions";

function Conversation({
    messages,
    loading,
    isThinking,
    thinkingMessage,
    error,
    followUpQuestions,
    onFollowUpClick,
}) {
    const lastMessage =
        messages[messages.length - 1];

    const lastAssistantMessage =
        lastMessage?.role === "assistant"
            ? lastMessage
            : null;

    const hasResponse =
        Boolean(lastAssistantMessage?.content);

    return (
        <div className="conversation">
            {messages.map((item, index) => {
                if (item.role === "user") {
                    return (
                        <UserMessage
                            key={`user-${index}`}
                            message={item.content}
                        />
                    );
                }

                if (item.role === "assistant") {
                    if (!item.content) {
                        return null;
                    }

                    const isLatest =
                        index ===
                        messages.length - 1;

                    return (
                        <AssistantMessage
                            key={`assistant-${index}`}
                            response={item.content}
                            loading={
                                isLatest &&
                                loading
                            }
                            isThinking={
                                isLatest &&
                                isThinking
                            }
                        />
                    );
                }

                return null;
            })}

            {isThinking && (
                <ThinkingMessage
                    thinkingMessage={
                        thinkingMessage
                    }
                />
            )}

            {error && (
                <ErrorMessage error={error} />
            )}

            {hasResponse &&
                !loading &&
                !error && (
                    <FollowUpQuestions
                        questions={
                            followUpQuestions
                        }
                        onQuestionClick={
                            onFollowUpClick
                        }
                    />
                )}
        </div>
    );
}

export default Conversation;