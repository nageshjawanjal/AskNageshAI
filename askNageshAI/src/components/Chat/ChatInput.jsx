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
            <input
                type="text"
                value={message}
                onChange={(e) =>
                    onMessageChange(e.target.value)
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
    );
}

export default ChatInput;