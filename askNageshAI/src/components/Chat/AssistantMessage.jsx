import ReactMarkdown from "react-markdown";

function AssistantMessage({
    response,
    loading,
    isThinking,
}) {
    return (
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

                        li: ({ children, node }) => {
                            const parentTag =
                                node?.parent?.tagName;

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

                        strong: ({ children }) => (
                            <strong className="ai-document-title">
                                {children}
                            </strong>
                        ),
                    }}
                >
                    {response}
                </ReactMarkdown>

                {loading && !isThinking && (
                    <span className="streaming-cursor">
                        ▍
                    </span>
                )}
            </div>
        </div>
    );
}

export default AssistantMessage;