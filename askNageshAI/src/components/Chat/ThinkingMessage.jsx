function ThinkingMessage({
    thinkingMessage,
}) {
    return (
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
    );
}

export default ThinkingMessage;