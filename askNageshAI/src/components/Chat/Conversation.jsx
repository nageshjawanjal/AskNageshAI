import UserMessage from "./UserMessage";
import ThinkingMessage from "./ThinkingMessage";
import AssistantMessage from "./AssistantMessage";
import ErrorMessage from "./ErrorMessage";
import FollowUpQuestions from "./FollowUpQuestions";

function Conversation({
    submittedMessage,
    response,
    loading,
    isThinking,
    thinkingMessage,
    error,
    followUpQuestions,
    onFollowUpClick,
}) {
    return (
        <div className="conversation">
            {submittedMessage && (
                <UserMessage
                    message={submittedMessage}
                />
            )}

            {isThinking && (
                <ThinkingMessage
                    thinkingMessage={
                        thinkingMessage
                    }
                />
            )}

            {response && (
                <AssistantMessage
                    response={response}
                    loading={loading}
                    isThinking={isThinking}
                />
            )}

            {error && (
                <ErrorMessage error={error} />
            )}

            {response &&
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