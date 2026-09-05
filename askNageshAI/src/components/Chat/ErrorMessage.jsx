function ErrorMessage({ error }) {
    return (
        <div className="error-message">
            <strong>
                Something went wrong:
            </strong>{" "}
            {error}
        </div>
    );
}

export default ErrorMessage;