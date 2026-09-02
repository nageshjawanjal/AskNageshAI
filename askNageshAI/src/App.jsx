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

      let data = {};

      try {
        data = await res.json();
      } catch {
        throw new Error(
          `Server returned an invalid response (${res.status}).`
        );
      }

      if (!res.ok) {
        throw new Error(
          data.error || `Request failed with status ${res.status}`
        );
      }

      if (!data.reply) {
        throw new Error("The AI returned an empty response.");
      }

      setResponse(data.reply);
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

  const handleSuggestionClick = (question) => {
    setMessage(question);
    setError("");
  };

  return (
    <div className="app">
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

      <main className="main">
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

        <section className="chat-container">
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

          <div className="chat-body">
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

            {/* User message */}
            {submittedMessage && (
              <div className="message user-message">
                {submittedMessage}
              </div>
            )}

            {/* Loading */}
            {loading && (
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

            {/* AI Response */}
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

                {/* Follow-up questions */}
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

            {/* Error */}
            {error && (
              <div className="error-message">
                {error}
              </div>
            )}
          </div>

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

        <p className="disclaimer">
          Ask Nagesh AI answers questions based on Nagesh's
          professional information.
        </p>
      </main>

      <footer>
        <span>Built with React + Node.js + AI</span>
        <span>© {new Date().getFullYear()} Nagesh</span>
      </footer>
    </div>
  );
}

export default App;