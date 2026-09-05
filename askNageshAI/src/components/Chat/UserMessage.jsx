function UserMessage({ message }) {
    return (
        <div className="message user-message">
            <div className="message-label">
                You
            </div>

            <div className="message-content">
                {message}
            </div>
        </div>
    );
}

export default UserMessage;