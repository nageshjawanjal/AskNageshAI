function WelcomeSection({
    followUpQuestions,
    onFollowUpClick,
}) {
    return (
        <div className="welcome-section">
            <div className="welcome-icon">
                ✦
            </div>

            <h2>
                Welcome to Ask Nagesh AI
            </h2>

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
                            onFollowUpClick(question)
                        }
                    >
                        {question}
                    </button>
                ))}
            </div>
        </div>
    );
}

export default WelcomeSection;