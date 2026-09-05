function ChatInput({
    message,
    loading,
    onMessageChange,
    onSubmit,
}) {
    return (
        <form
            className="chat-input-container"
            onSubmit={onSubmit}
        >
            <label
                htmlFor="chat-message"
                className="sr-only"
            >
                Ask a question about Nagesh
            </label>

            <input
                id="chat-message"
                type="text"
                value={message}
                onChange={(e) =>
                    onMessageChange(
                        e.target.value
                    )
                }
                placeholder="Ask something about Nagesh..."
                disabled={loading}
                maxLength={1000}
                autoComplete="off"
                enterKeyHint="send"
                aria-label="Ask a question about Nagesh"
            />

            <button
                type="submit"
                disabled={
                    !message.trim() ||
                    loading
                }
                aria-label={
                    loading
                        ? "Waiting for AI response"
                        : "Send question"
                }
            >
                {loading ? "..." : "Ask"}
            </button>
        </form>
    );
}

export default ChatInput;