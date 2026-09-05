import { useState } from "react";
import { streamChat } from "../services/chatService";
import {
  PROVIDERS,
  PROVIDER_NAMES,
} from "../constants/providers";
import { createStreamingQueue } from "../utils/streamingQueue";

const MAX_HISTORY_MESSAGES = 6;

function useChat() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState("");
  const [provider, setProvider] = useState(
    PROVIDERS.OPENAI
  );
  const [providerMessage, setProviderMessage] =
    useState("");

  const getProviderName = () => {
    return (
      PROVIDER_NAMES[provider] ||
      provider
    );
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

    const userMessage = (
      question ?? message
    ).trim();

    if (!userMessage) {
      return;
    }

    /*
     * Send only completed previous messages to the backend.
     * The current question is sent separately.
     */
    const conversationHistory = messages
      .filter(
        (item) =>
          item.content &&
          (item.role === "user" ||
            item.role === "assistant")
      )
      .slice(-MAX_HISTORY_MESSAGES)
      .map(({ role, content }) => ({
        role,
        content,
      }));

    /*
     * Add the current user message and an empty
     * assistant message immediately so the UI can
     * keep using the existing conversation layout.
     */
    setMessages((currentMessages) => [
      ...currentMessages,
      {
        role: "user",
        content: userMessage,
      },
      {
        role: "assistant",
        content: "",
      },
    ]);

    setLoading(true);
    setIsThinking(true);

    setError("");
    setProviderMessage("");
    setMessage("");

    let fullResponse = "";

    const streamingQueue = createStreamingQueue({
      onChunk: (chunk) => {
        fullResponse += chunk;

        setMessages((currentMessages) => {
          const updatedMessages = [
            ...currentMessages,
          ];

          const lastIndex =
            updatedMessages.length - 1;

          if (
            updatedMessages[lastIndex]?.role !==
            "assistant"
          ) {
            return updatedMessages;
          }

          updatedMessages[lastIndex] = {
            ...updatedMessages[lastIndex],
            content:
              updatedMessages[lastIndex].content +
              chunk,
          };

          return updatedMessages;
        });
      },
    });

    try {
      await streamChat({
        message: userMessage,
        provider,
        history: conversationHistory,

        onDelta: (text) => {
          setIsThinking(false);
          streamingQueue.push(text);
        },

        onDone: () => {
          // UI completion happens after the
          // display queue finishes.
        },

        onError: (errorMessage) => {
          throw new Error(errorMessage);
        },
      });

      await streamingQueue.finish();

      if (!fullResponse) {
        throw new Error(
          "The AI returned an empty response."
        );
      }
    } catch (err) {
      console.error(
        "Chat request failed:",
        err
      );

      streamingQueue.clear();

      /*
       * Remove the empty assistant placeholder
       * when the request fails before a response
       * has been displayed.
       */
      setMessages((currentMessages) => {
        const updatedMessages = [
          ...currentMessages,
        ];

        const lastIndex =
          updatedMessages.length - 1;

        if (
          updatedMessages[lastIndex]?.role ===
            "assistant" &&
          !updatedMessages[lastIndex].content
        ) {
          updatedMessages.pop();
        }

        return updatedMessages;
      });

      setIsThinking(false);

      if (err instanceof TypeError) {
        setError(
          "Unable to connect to the AI service. Please check the backend URL or CORS configuration."
        );
      } else {
        setError(
          err.message ||
            "Something went wrong. Please try again."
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

    messages,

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