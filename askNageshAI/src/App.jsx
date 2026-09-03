import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL;

const thinkingMessages = [
  "Thinking...",
  "Just a sec...",
  "Putting the answer together...",
  "Almost there...",
  "Preparing your response...",
];

function App() {
  const [message, setMessage] = useState("");
  const [submittedMessage, setSubmittedMessage] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [thinkingMessage, setThinkingMessage] = useState(
    thinkingMessages[0]
  );
  const [error, setError] = useState("");
  const [provider, setProvider] = useState("openai");
  const [providerMessage, setProviderMessage] = useState("");

  const followUpQuestions = [
    "What are Nagesh's strongest technical skills?",
    "Tell me about Nagesh's current project",
    "What AI experience does Nagesh have?",
  ];

  /*
    Rotate the thinking message while we wait
    for the first streamed response chunk.
  */
  useEffect(() => {
    if (!isThinking) {
      return;
    }

    let currentIndex = 0;
    let timer;

    setThinkingMessage(thinkingMessages[0]);

    const scheduleNextMessage = () => {
      const delay =
        currentIndex === 0
          ? 2000
          : 2500;

      timer = setTimeout(() => {
        currentIndex += 1;

        /*
          Stay on the last message instead of
          looping back to "Thinking..."
        */
        if (
          currentIndex <
          thinkingMessages.length
        ) {
          setThinkingMessage(
            thinkingMessages[currentIndex]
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

  const getProviderName = () => {
    if (provider === "gemini") return "Gemini";
    if (provider === "openai") return "GPT";
    if (provider === "xai") return "xAI Grok";

    return provider;
  };

  const handleProviderChange = (e) => {
    const selectedProvider = e.target.value;

    if (selectedProvider === "xai") {
      setProviderMessage(
        "xAI Grok is currently unavailable. Please select Gemini or GPT."
      );

      setProvider("gemini");
      return;
    }

    setProvider(selectedProvider);
    setProviderMessage("");
  };

  const handleFollowUpClick = (question) => {
    if (loading) return;

    setMessage(question);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    setSubmittedMessage(userMessage);

    setLoading(true);
    setIsThinking(true);
    setThinkingMessage(thinkingMessages[0]);

    setResponse("");
    setError("");
    setProviderMessage("");
    setMessage("");

    try {
      if (!API_URL) {
        throw new Error(
          "API URL is not configured. Please check the Vercel environment variable."
        );
      }

      const res = await fetch(
        `${API_URL}/api/chat`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            message: userMessage,
            provider,
          }),
        }
      );

      if (!res.ok) {
        let data = {};

        try {
          data = await res.json();
        } catch {
          // Ignore JSON parse failure
        }

        throw new Error(
          data.error ||
          `Request failed with status ${res.status}`
        );
      }

      if (!res.body) {
        throw new Error(
          "Streaming is not supported by this response."
        );
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      let buffer = "";
      let fullResponse = "";

      while (true) {
        const { value, done } =
          await reader.read();

        if (done) {
          break;
        }

        buffer += decoder.decode(value, {
          stream: true,
        });

        const events = buffer.split("\n\n");

        // Keep incomplete SSE event
        // for the next iteration
        buffer = events.pop() || "";

        for (const event of events) {
          const line = event
            .split("\n")
            .find((item) =>
              item.startsWith("data: ")
            );

          if (!line) continue;

          const jsonData = line.replace(
            "data: ",
            ""
          );

          let data;

          try {
            data = JSON.parse(jsonData);
          } catch {
            continue;
          }

          /*
            FIRST RESPONSE CHUNK

            As soon as the first streamed
            text arrives, remove the
            rotating thinking message.
          */
          if (
            data.type === "delta" &&
            data.text
          ) {
            setIsThinking(false);

            fullResponse += data.text;

            setResponse(fullResponse);
          }

          /*
            STREAM ERROR
          */
          if (data.type === "error") {
            throw new Error(
              data.error ||
              "The AI service is temporarily unavailable."
            );
          }

          /*
            STREAM COMPLETED
          */
          if (data.type === "done") {
            setIsThinking(false);
            setLoading(false);
          }
        }
      }

      /*
        Flush decoder
      */
      buffer += decoder.decode();

      if (buffer.trim()) {
        const line = buffer
          .split("\n")
          .find((item) =>
            item.startsWith("data: ")
          );

        if (line) {
          const jsonData = line.replace(
            "data: ",
            ""
          );

          try {
            const data = JSON.parse(
              jsonData
            );

            if (
              data.type === "delta" &&
              data.text
            ) {
              setIsThinking(false);

              fullResponse += data.text;

              setResponse(fullResponse);
            }

            if (data.type === "done") {
              setIsThinking(false);
              setLoading(false);
            }
          } catch {
            // Ignore incomplete final event
          }
        }
      }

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

  return (
    <div className="app">
      {/* =========================================
          Navbar
      ========================================== */}

      <nav className="navbar">
        <div className="navbar-container">
          <div className="logo">
            <div className="logo-mark">
              N
            </div>

            <div className="logo-text">
              <div className="logo-title">
                Ask Nagesh AI
              </div>

              <div className="logo-subtitle">
                AI-powered professional assistant
              </div>
            </div>
          </div>

          <div className="nav-status">
            <span className="status-dot"></span>
            <span>Online</span>
          </div>
        </div>
      </nav>

      {/* =========================================
          Main
      ========================================== */}

      <main className="main-container">
        {/* =======================================
            Hero
        ======================================== */}

        <section className="hero-section">
          <div className="badge">
            <span>✦</span>
            AI-powered portfolio
          </div>

          <h1 className="hero-title">
            <span className="hero-title-main">
              Ask me
            </span>

            <span className="hero-title-muted">
              anything about Nagesh.
            </span>
          </h1>

          <p className="hero-description">
            Ask about Nagesh's professional
            experience, technical skills,
            projects, education, or AI
            journey.
          </p>
        </section>

        {/* =======================================
            Chat
        ======================================== */}

        <section className="chat-container">
          {/* Toolbar */}

          <div className="chat-toolbar">
            <div className="provider-selector">
              <label htmlFor="provider">
                AI Model
              </label>

              <select
                id="provider"
                value={provider}
                onChange={
                  handleProviderChange
                }
                disabled={loading}
              >
                <option value="openai">
                  GPT
                </option>

                <option value="gemini">
                  Gemini
                </option>

                <option value="xai">
                  xAI Grok
                </option>
              </select>
            </div>

            <div className="provider-status">
              Using {getProviderName()}
            </div>
          </div>

          {/* Provider Message */}

          {providerMessage && (
            <div className="provider-message">
              <div className="provider-message-icon">
                i
              </div>

              <div>
                {providerMessage}
              </div>
            </div>
          )}

          {/* =====================================
              Welcome
          ====================================== */}

          {!submittedMessage &&
            !loading &&
            !response && (
              <div className="welcome-section">
                <div className="welcome-icon">
                  ✦
                </div>

                <h2>
                  Welcome to Ask Nagesh AI
                </h2>

                <p>
                  Ask a question about
                  Nagesh's experience, skills,
                  projects, education, or AI
                  journey.
                </p>

                <div className="suggestions">
                  {followUpQuestions.map(
                    (question) => (
                      <button
                        key={question}
                        type="button"
                        onClick={() =>
                          handleFollowUpClick(
                            question
                          )
                        }
                      >
                        {question}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

          {/* =====================================
              Conversation
          ====================================== */}

          {(submittedMessage ||
            response ||
            loading) && (
              <div className="conversation">
                {/* User */}

                {submittedMessage && (
                  <div className="message user-message">
                    <div className="message-label">
                      You
                    </div>

                    <div className="message-content">
                      {submittedMessage}
                    </div>
                  </div>
                )}

                {/* Thinking */}

                {isThinking && (
                  <div className="message assistant-message thinking-message">
                    <div className="message-label">
                      <span className="assistant-label-icon">
                        ✦
                      </span>

                      Ask Nagesh AI
                    </div>

                    <div className="thinking-content">
                      <span
                        key={thinkingMessage}
                        className="thinking-text"
                      >
                        {thinkingMessage}
                      </span>

                      <span className="thinking-dots">
                        <span>.</span>
                        <span>.</span>
                        <span>.</span>
                      </span>
                    </div>
                  </div>
                )}

                {/* Assistant Response */}

                {response && (
                  <div className="message assistant-message response-message">
                    <div className="message-label">
                      <span className="assistant-label-icon">
                        ✦
                      </span>

                      Ask Nagesh AI
                    </div>

                    <div className="markdown-content">
                      <ReactMarkdown
                        components={{
                          ul: ({ children }) => (
                            <div className="ai-document-list">
                              {children}
                            </div>
                          ),

                          ol: ({ children }) => (
                            <div className="ai-document-list ai-numbered-list">
                              {children}
                            </div>
                          ),

                          li: ({
                            children,
                            node,
                          }) => {
                            const parentTag =
                              node?.parent
                                ?.tagName;

                            const isNested =
                              parentTag === "li";

                            return (
                              <div
                                className={
                                  isNested
                                    ? "ai-document-item ai-document-item-nested"
                                    : "ai-document-item"
                                }
                              >
                                <div className="ai-document-icon">
                                  <span>
                                    {isNested
                                      ? "•"
                                      : "✦"}
                                  </span>
                                </div>

                                <div className="ai-document-content">
                                  {children}
                                </div>
                              </div>
                            );
                          },

                          strong: ({
                            children,
                          }) => (
                            <strong className="ai-document-title">
                              {children}
                            </strong>
                          ),
                        }}
                      >
                        {response}
                      </ReactMarkdown>

                      {loading &&
                        !isThinking && (
                          <span className="streaming-cursor">
                            ▍
                          </span>
                        )}
                    </div>
                  </div>
                )}

                {/* Error */}

                {error && (
                  <div className="error-message">
                    <strong>
                      Something went wrong:
                    </strong>{" "}
                    {error}
                  </div>
                )}

                {/* Follow-up */}

                {response &&
                  !loading &&
                  !error && (
                    <div className="follow-up-section">
                      <div className="follow-up-title">
                        You might also ask
                      </div>

                      <div className="follow-up-buttons">
                        {followUpQuestions.map(
                          (question) => (
                            <button
                              key={question}
                              type="button"
                              onClick={() =>
                                handleFollowUpClick(
                                  question
                                )
                              }
                            >
                              <span>
                                {question}
                              </span>

                              <span className="follow-up-arrow">
                                →
                              </span>
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  )}
              </div>
            )}

          {/* =====================================
              Input
          ====================================== */}

          <form
            className="chat-input-container"
            onSubmit={handleSubmit}
          >
            <input
              type="text"
              value={message}
              onChange={(e) =>
                setMessage(e.target.value)
              }
              placeholder="Ask something about Nagesh..."
              disabled={loading}
            />

            <button
              type="submit"
              disabled={
                !message.trim() || loading
              }
            >
              {loading ? "..." : "Ask"}
            </button>
          </form>
        </section>
      </main>

      {/* =========================================
          Footer
      ========================================== */}

      <footer className="footer">
        <p>
          Ask Nagesh AI · Built by Nagesh using
          React, Node.js and AI
        </p>
      </footer>
    </div>
  );
}

export default App;