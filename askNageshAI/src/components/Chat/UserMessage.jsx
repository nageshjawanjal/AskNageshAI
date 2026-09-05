function formatMessageTime(
    timestamp
) {
    if (!timestamp) {
        return "";
    }

    const date =
        new Date(timestamp);

    if (
        Number.isNaN(
            date.getTime()
        )
    ) {
        return "";
    }

    return date.toLocaleTimeString(
        [],
        {
            hour: "numeric",
            minute: "2-digit",
        }
    );
}

function UserMessage({
    message,
    timestamp,
}) {
    const formattedTime =
        formatMessageTime(
            timestamp
        );

    return (
        <div className="message user-message">
            <div className="user-message-header">
                <span className="message-label">
                    You
                </span>

                {formattedTime && (
                    <>
                        <span className="user-message-time">
                            {formattedTime}
                        </span>

                        <span
                            className="user-message-status"
                            aria-label="Sent"
                            title="Sent"
                        >
                            ✓
                        </span>
                    </>
                )}
            </div>

            <div className="message-content">
                {message}
            </div>
        </div>
    );
}

export default UserMessage;