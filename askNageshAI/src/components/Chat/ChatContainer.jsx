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
  const hasConversation =
    messages.length > 0;

  return (
    <section className="chat-container">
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
          isThinking={
            isThinking
          }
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
    </section>
  );
}

export default ChatContainer;