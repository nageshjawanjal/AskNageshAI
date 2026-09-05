import { useState } from "react";
import { streamChat } from "../services/chatService";
import {
  PROVIDERS,
  PROVIDER_NAMES,
} from "../constants/providers";
import { createStreamingQueue } from "../utils/streamingQueue";

function useChat() {
  const [message, setMessage] = useState("");
  const [submittedMessage, setSubmittedMessage] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState("");
  const [provider, setProvider] = useState(PROVIDERS.OPENAI);
  const [providerMessage, setProviderMessage] = useState("");

  const getProviderName = () => {
    return PROVIDER_NAMES[provider] || provider;
  };

  const handleProviderChange = (e) => {
    const selectedProvider = e.target.value;

    if (selectedProvider === PROVIDERS.XAI) {
      setProviderMessage(
        "xAI Grok is currently unavailable. Please select Gemini or GPT."
      );

      setProvider(PROVIDERS.GEMINI);
      return;
    }

    setProvider(selectedProvider);
    setProviderMessage("");
  };

  const handleSubmit = async (e, question) => {
    e?.preventDefault();

    if (loading) {
      return;
    }

    const userMessage = (question ?? message).trim();

    if (!userMessage) {
      return;
    }

    setSubmittedMessage(userMessage);
    setLoading(true);
    setIsThinking(true);

    setResponse("");
    setError("");
    setProviderMessage("");
    setMessage("");

    const streamingQueue = createStreamingQueue({
      onChunk: (chunk) => {
        setResponse((currentResponse) => currentResponse + chunk);
      },
    });

    try {
      await streamChat({
        message: userMessage,
        provider,

        onDelta: (text) => {
          setIsThinking(false);
          streamingQueue.push(text);
        },

        onDone: () => {
          // The queue is responsible for finishing the
          // visual display of all streamed content.
        },

        onError: (errorMessage) => {
          throw new Error(errorMessage);
        },
      });

      await streamingQueue.finish();

      if (!streamingQueue.hasDisplayedContent()) {
        throw new Error("The AI returned an empty response.");
      }
    } catch (err) {
      console.error("Chat request failed:", err);

      streamingQueue.clear();
      setResponse("");
      setIsThinking(false);

      if (err instanceof TypeError) {
        setError(
          "Unable to connect to the AI service. Please check the backend URL or CORS configuration."
        );
      } else {
        setError(
          err.message || "Something went wrong. Please try again."
        );
      }
    } finally {
      setLoading(false);
      setIsThinking(false);
    }
  };

  const handleFollowUpClick = (question) => {
    if (loading) {
      return;
    }

    void handleSubmit(null, question);
  };

  return {
    message,
    setMessage,

    submittedMessage,
    response,

    loading,
    isThinking,

    error,

    provider,
    providerMessage,

    getProviderName,
    handleProviderChange,
    handleFollowUpClick,
    handleSubmit,
  };
}

export default useChat;