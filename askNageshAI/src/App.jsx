import { useState } from "react";
import ReactMarkdown from "react-markdown";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL;

function App() {
  const [message, setMessage] = useState("");
  const [submittedMessage, setSubmittedMessage] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState("");
  const [provider, setProvider] = useState("openai");
  const [providerMessage, setProviderMessage] = useState("");

  const followUpQuestions = [
    "What are Nagesh's strongest technical skills?",
    "Tell me about Nagesh's current project",
    "What AI experience does Nagesh have?",
  ];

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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    setSubmittedMessage(userMessage);

    // Start request state
    setLoading(true);
    setIsThinking(true);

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

      const res = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          provider,
        }),
      });

      if (!res.ok) {
        let data = {};

        try {
          data = await res.json();
        } catch {
          // Ignore JSON parsing errors
        }

        throw new Error(
          data.error || `Request failed with status ${res.status}`
        );
      }

      if (!res.body) {
        throw new Error("Streaming is not supported by this response.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      let buffer = "";
      let fullResponse = "";

      while (true) {
        const { value, done } = await reader.read();

        if (done) {
          break;
        }

        buffer += decoder.decode(value, {
          stream: true,
        });

        const events = buffer.split("\n\n");

        // Keep incomplete SSE event for the next chunk
        buffer = events.pop() || "";

        for (const event of events) {
          const line = event
            .split("\n")
            .find((line) => line.startsWith("data: "));

          if (!line) continue;

          const jsonData = line.replace("data: ", "");

          let data;

          try {
            data = JSON.parse(jsonData);
          } catch {
            continue;
          }

          // -----------------------------------------
          // First streamed text chunk
          // -----------------------------------------
          if (data.type === "delta" && data.text) {
            // IMPORTANT:
            // Hide "Thinking..." as soon as the first
            // response text arrives.
            setIsThinking(false);

            fullResponse += data.text;

            setResponse(fullResponse);
          }

          // -----------------------------------------
          // Streaming error
          // -----------------------------------------
          if (data.type === "error") {
            throw new Error(
              data.error ||
              "The AI service is temporarily unavailable."
            );
          }

          // -----------------------------------------
          // Streaming completed
          // -----------------------------------------
          if (data.type === "done") {
            setIsThinking(false);
            setLoading(false);
          }
        }
      }

      // Flush any remaining UTF-8 characters
      buffer += decoder.decode();

      // Process final incomplete event if present
      if (buffer.trim()) {
        const line = buffer
          .split("\n")
          .find((line) => line.startsWith("data: "));

        if (line) {
          const jsonData = line.replace("data: ", "");

          try {
            const data = JSON.parse(jsonData);

            if (data.type === "delta" && data.text) {
              setIsThinking(false);

              fullResponse += data.text;

              setResponse(fullResponse);
            }

            if (data.type === "done") {
              setIsThinking(false);
              setLoading(false);
            }
          } catch {
            // Ignore incomplete/invalid final SSE data
          }
        }
      }

      if (!fullResponse) {
        throw new Error("The AI returned an empty response.");
      }
    } catch (err) {
      console.error("Chat request failed:", err);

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
    if (loading) return;

    setMessage(question);
  };

  return (
    <div className="app">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          <div className="logo">Ask Nagesh AI</div>

          <div className="nav-status">
            <span className="status-dot"></span>
            <span>Online</span>
          </div>
        </div>
      </nav>

      {/* Main */}
      <main className="main-container">
        {/* Hero */}
        <section className="hero-section">
          <h1>
            <span className="hero-title-main">Ask me</span>
            <br />
            <span className="hero-title-muted">
              anything about Nagesh.
            </span>
          </h1>

          <p className="hero-description">
            An AI-powered assistant that knows about Nagesh's
            professional experience, technical skills, projects,
            and background.
          </p>
        </section>

        {/* Chat Container */}
        <section className="chat-container">
          {/* Provider Selector */}
          <div className="chat-toolbar">
            <div className="provider-selector">
              <label htmlFor="provider">AI Model</label>

              <select
                id="provider"
                value={provider}
                onChange={handleProviderChange}
                disabled={loading}
              >
                <option value="gemini">Gemini</option>
                <option value="openai">GPT</option>
                <option value="xai">xAI Grok</option>
              </select>
            </div>

            <div className="provider-status">
              Using {getProviderName()}
            </div>
          </div>

          {/* Provider Message */}
          {providerMessage && (
            <div className="provider-message">
              {providerMessage}
            </div>
          )}

          {/* Welcome State */}
          {!submittedMessage && !loading && !response && (
            <div className="welcome-section">
              <div className="welcome-icon">✦</div>

              <h2>Welcome to Ask Nagesh AI</h2>

              <p>
                Ask a question about Nagesh's experience,
                skills, projects, education, or AI journey.
              </p>

              <div className="suggestions">
                {followUpQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() =>
                      handleFollowUpClick(question)
                    }
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Conversation */}
          {(submittedMessage || response || loading) && (
            <div className="conversation">
              {/* User Message */}
              {submittedMessage && (
                <div className="message user-message">
                  <div className="message-label">You</div>

                  <div className="message-content">
                    {submittedMessage}
                  </div>
                </div>
              )}

              {/* Thinking State */}
              {isThinking && (
                <div className="message assistant-message thinking-message">
                  <div className="message-label">
                    Ask Nagesh AI
                  </div>

                  <div className="thinking-content">
                    <span>Thinking</span>

                    <span className="thinking-dots">
                      <span>.</span>
                      <span>.</span>
                      <span>.</span>
                    </span>
                  </div>
                </div>
              )}

              {/* Streaming Assistant Response */}
              {response && (
                <div className="message assistant-message">
                  <div className="message-label">
                    Ask Nagesh AI
                  </div>

                  <div className="message-content markdown-content">
                    <ReactMarkdown>
                      {response}
                    </ReactMarkdown>

                    {/* Optional streaming cursor */}
                    {loading && !isThinking && (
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
                  <strong>Something went wrong:</strong>{" "}
                  {error}
                </div>
              )}

              {/* Follow-up Suggestions */}
              {response && !loading && !error && (
                <div className="follow-up-section">
                  <div className="follow-up-title">
                    You might also ask
                  </div>

                  <div className="follow-up-buttons">
                    {followUpQuestions.map((question) => (
                      <button
                        key={question}
                        type="button"
                        onClick={() =>
                          handleFollowUpClick(question)
                        }
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Input */}
          <form
            className="chat-input-container"
            onSubmit={handleSubmit}
          >
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask something about Nagesh..."
              disabled={loading}
            />

            <button
              type="submit"
              disabled={!message.trim() || loading}
            >
              {loading ? "Thinking..." : "Ask"}
            </button>
          </form>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <p>
          Ask Nagesh AI · Built by Nagesh using React,
          Node.js and AI
        </p>
      </footer>
    </div>
  );
}

export default App;