import Navbar from "./components/Navbar/Navbar";
import Hero from "./components/Hero/Hero";
import ChatContainer from "./components/Chat/ChatContainer";
import Footer from "./components/Footer/Footer";
import ResumePage from "./pages/Resume/ResumePage";
import ExtensionTestLab from "./pages/ExtensionTestLab/ExtensionTestLab";

import useChat from "./hooks/useChat";
import useThinkingMessage from "./hooks/useThinkingMessage";

import {
  FOLLOW_UP_QUESTIONS,
} from "./constants/followUpQuestions";

import "./App.css";
import "./styles/uiPolish.css";

function App() {
  const isExtensionTestLab =
    window.location.pathname === "/extension-test";

  if (isExtensionTestLab) {
    return (
      <div className="app">
        <ExtensionTestLab />
      </div>
    );
  }

  const {
    message,
    setMessage,
    messages,
    followUpQuestions,
    loading,
    isThinking,
    error,
    provider,
    providerMessage,
    getProviderName,
    handleProviderChange,
    handleFollowUpClick,
    handleSubmit,
  } = useChat();

  const thinkingMessage =
    useThinkingMessage(isThinking);

  return (
    <div className="app">
      <Navbar />

      <main className="main-container">
        <Hero />

        <ChatContainer
          provider={provider}
          loading={loading}
          providerMessage={
            providerMessage
          }
          messages={messages}
          isThinking={
            isThinking
          }
          thinkingMessage={
            thinkingMessage
          }
          error={error}
          followUpQuestions={
            followUpQuestions.length > 0
              ? followUpQuestions
              : FOLLOW_UP_QUESTIONS
          }
          onProviderChange={
            handleProviderChange
          }
          onFollowUpClick={
            handleFollowUpClick
          }
          message={message}
          onMessageChange={
            setMessage
          }
          onSubmit={handleSubmit}
          getProviderName={
            getProviderName
          }
        />

        <ResumePage />
      </main>

      <Footer />
    </div>
  );
}

export default App;