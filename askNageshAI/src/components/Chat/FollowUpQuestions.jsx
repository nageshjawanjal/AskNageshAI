function FollowUpQuestions({
    questions,
    onQuestionClick,
}) {
    return (
        <div className="follow-up-section">
            <div className="follow-up-title">
                You might also ask
            </div>

            <div className="follow-up-buttons">
                {questions.map((question) => (
                    <button
                        key={question}
                        type="button"
                        onClick={() =>
                            onQuestionClick(question)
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
    );
}

export default FollowUpQuestions;