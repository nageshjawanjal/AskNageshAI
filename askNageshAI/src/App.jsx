import { useState } from "react";
import ReactMarkdown from "react-markdown";
import "./App.css";

function App() {
  const [message, setMessage] = useState("");
  const [submittedMessage, setSubmittedMessage] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [provider, setProvider] = useState("openai");
  const [providerMessage, setProviderMessage] = useState("");

  const API_URL = import.meta.env.VITE_API_URL;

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

  // ===============================
  // Chat Submit - Streaming
  // ===============================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    setSubmittedMessage(userMessage);
    setLoading(true);
    setResponse("");
    setError("");
    setProviderMessage("");

    // Clear input immediately after submit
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

      // ===============================
      // Handle HTTP Errors
      // ===============================

      if (!res.ok) {
        let data = {};

        try {
          data = await res.json();
        } catch {
          // Ignore JSON parsing error
        }

        throw new Error(
          data.error || `Request failed with status ${res.status}`
        );
      }

      // ===============================
      // Check Streaming Support
      // ===============================

      if (!res.body) {
        throw new Error(
          "Streaming is not supported by this response."
        );
      }

      const reader = res.body.getReader();

      const decoder = new TextDecoder();

      let buffer = "";
      let fullResponse = "";

      // ===============================
      // Read Stream
      // ===============================

      while (true) {
        const { value, done } = await reader.read();

        if (done) {
          break;
        }

        buffer += decoder.decode(value, {
          stream: true,
        });

        const events = buffer.split("\n\n");

        // Keep incomplete SSE event for next chunk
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

          // ===============================
          // Streaming Text Chunk
          // ===============================

          if (data.type === "delta" && data.text) {
            fullResponse += data.text;

            setResponse(fullResponse);
          }

          // ===============================
          // Streaming Error
          // ===============================

          if (data.type === "error") {
            throw new Error(
              data.error ||
              "The AI service is temporarily unavailable."
            );
          }

          // ===============================
          // Streaming Completed
          // ===============================

          if (data.type === "done") {
            setLoading(false);
          }
        }
      }

      // ===============================
      // Process Final Buffered Event
      // ===============================

      if (buffer.trim()) {
        const line = buffer
          .split("\n")
          .find((line) => line.startsWith("data: "));

        if (line) {
          const jsonData = line.replace("data: ", "");

          try {
            const data = JSON.parse(jsonData);

            if (data.type === "delta" && data.text) {
              fullResponse += data.text;

              setResponse(fullResponse);
            }
          } catch {
            // Ignore malformed final event
          }
        }
      }

      // ===============================
      // Empty Response Check
      // ===============================

      if (!fullResponse) {
        throw new Error("The AI returned an empty response.");
      }
    } catch (err) {
      console.error("Chat request failed:", err);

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
    }
  };

  // ===============================
  // Provider Change
  // ===============================

  const handleProviderChange = (e) => {
    const selectedProvider = e.target.value;

    // xAI is currently disabled
    if (selectedProvider === "xai") {
      setProviderMessage(
        "xAI Grok isn't available in this demo yet."
      );

      setProvider("gemini");
      setResponse("");
      setError("");
      setLoading(false);

      return;
    }

    setProvider(selectedProvider);
    setProviderMessage("");
    setResponse("");
    setError("");
  };

  // ===============================
  // Suggestion Click
  // ===============================

  const handleSuggestionClick = (question) => {
    setMessage(question);
    setError("");
  };

  return (
    <div className="app">
      {/* ===============================
          Navbar
      =============================== */}

      <header className="navbar">
        <div className="logo">
          <span className="logo-mark">N</span>

          <div className="logo-text">
            <span className="logo-title">Ask Nagesh</span>

            <span className="logo-subtitle">
              AI Portfolio Assistant
            </span>
          </div>
        </div>

        <div className="status">
          <span className="status-dot"></span>
          AI Assistant
        </div>
      </header>

      {/* ===============================
          Main
      =============================== */}

      <main className="main">
        {/* ===============================
            Hero
        =============================== */}

        <section className="hero">
          <div className="badge">
            <span>✦</span>
            AI-Powered Portfolio
          </div>

          <h1>
            <span className="hero-title-main">Ask me</span>
            <br />
            <span className="hero-title-muted">
              anything about Nagesh.
            </span>
          </h1>

          <p className="subtitle">
            Explore my experience, skills, projects, and journey
            through an AI-powered conversation.
          </p>
        </section>

        {/* ===============================
            Chat Container
        =============================== */}

        <section className="chat-container">
          {/* ===============================
              Chat Header
          =============================== */}

          <div className="chat-header">
            <div className="chat-profile">
              <div className="avatar">N</div>

              <div>
                <h2>Ask Nagesh</h2>
                <p>AI Portfolio Assistant</p>
              </div>
            </div>

            <div className="chat-actions">
              <div className="llm-selector">
                <label htmlFor="llm">LLM</label>

                <select
                  id="llm"
                  value={provider}
                  onChange={handleProviderChange}
                  disabled={loading}
                >
                  <option value="gemini">Gemini</option>
                  <option value="openai">GPT</option>
                  <option value="xai">xAI Grok</option>
                </select>
              </div>

              <span className="online">
                <span className="online-dot"></span>
                Online
              </span>
            </div>
          </div>

          {/* ===============================
              Provider Message
          =============================== */}

          {providerMessage && (
            <div className="provider-message">
              <div className="provider-message-icon">ⓘ</div>

              <div>
                <strong>
                  xAI Grok isn't available in this demo yet.
                </strong>

                <p>
                  Grok currently requires paid API access, so this
                  provider is disabled for now.
                </p>

                <strong>
                  Gemini and GPT are available and ready to use.
                </strong>
              </div>
            </div>
          )}

          {/* ===============================
              Chat Body
          =============================== */}

          <div className="chat-body">
            {/* ===============================
                Welcome
            =============================== */}

            {!submittedMessage &&
              !response &&
              !loading &&
              !error && (
                <div className="welcome">
                  <div className="welcome-icon">✦</div>

                  <h3>How can I help?</h3>

                  <p>
                    Ask anything about my professional experience,
                    technical skills, or projects.
                  </p>

                  <div className="suggestions">
                    <button
                      type="button"
                      onClick={() =>
                        handleSuggestionClick(
                          "Tell me about Nagesh's experience"
                        )
                      }
                    >
                      Tell me about your experience
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleSuggestionClick(
                          "What technologies does Nagesh work with?"
                        )
                      }
                    >
                      What technologies do you use?
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleSuggestionClick(
                          "Tell me about your AI projects"
                        )
                      }
                    >
                      Tell me about your AI projects
                    </button>
                  </div>
                </div>
              )}

            {/* ===============================
                User Message
            =============================== */}

            {submittedMessage && (
              <div className="message user-message">
                {submittedMessage}
              </div>
            )}

            {/* ===============================
                Loading / Thinking
            =============================== */}

            {loading && !response && (
              <div className="assistant-message loading-message">
                <div className="assistant-label">
                  <div className="small-avatar">N</div>

                  <div>
                    <span>Ask Nagesh AI</span>
                    <small>{getProviderName()}</small>
                  </div>
                </div>

                <div className="typing">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}

            {/* ===============================
                AI Response
            =============================== */}

            {response && (
              <>
                <div className="assistant-message">
                  <div className="assistant-label">
                    <div className="small-avatar">N</div>

                    <div>
                      <span>Ask Nagesh AI</span>
                      <small>{getProviderName()}</small>
                    </div>
                  </div>

                  <div className="response-content">
                    <ReactMarkdown>{response}</ReactMarkdown>
                  </div>
                </div>

                {/* ===============================
                    Follow-up Questions
                =============================== */}

                <div className="follow-up">
                  <div className="follow-up-title">
                    You might also ask
                  </div>

                  <div className="follow-up-list">
                    {followUpQuestions.map((question) => (
                      <button
                        key={question}
                        type="button"
                        onClick={() =>
                          handleSuggestionClick(question)
                        }
                      >
                        <span>{question}</span>

                        <span className="follow-up-arrow">
                          →
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* ===============================
                Error
            =============================== */}

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}
          </div>

          {/* ===============================
              Input
          =============================== */}

          <form
            className="input-area"
            onSubmit={handleSubmit}
          >
            <input
              type="text"
              placeholder="Ask something about Nagesh..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={loading}
            />

            <button
              type="submit"
              disabled={!message.trim() || loading}
              className="send-button"
            >
              {loading ? "..." : "↑"}
            </button>
          </form>
        </section>

        {/* ===============================
            Disclaimer
        =============================== */}

        <p className="disclaimer">
          Ask Nagesh AI answers questions based on Nagesh's
          professional information.
        </p>
      </main>

      {/* ===============================
          Footer
      =============================== */}

      <footer>
        <span>Built with React + Node.js + AI</span>
        <span>© {new Date().getFullYear()} Nagesh</span>
      </footer>
    </div>
  );
}

export default App;