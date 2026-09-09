const {
    detectQueryIntent,
} = require("../queryIntent");
const {
    getDeterministicAnswer,
} = require("../deterministicAnswer");

const questions = [
    "How many years of experience does Nagesh have?",
    "How much React experience does Nagesh have?",
    "How many years of ReactJS experience?",
    "How much JavaScript experience?",
    "How much GraphQL experience?",
    "How much Node.js experience?",
    "Tell me about his work at Sutherland",
];

try {
    console.log(
        "\n✅ Deterministic answer test started\n"
    );

    questions.forEach((question) => {
        const intent =
            detectQueryIntent(question);

        const result =
            getDeterministicAnswer(intent);

        console.log(
            `Q: ${question}`
        );

        console.log(
            `   Intent: ${intent.intent}`
        );

        if (result) {
            console.log(
                `   Answer: ${result.answer}`
            );
        } else {
            console.log(
                "   Answer: Routed to LLM"
            );
        }

        console.log("");
    });

    console.log(
        "✅ Deterministic answer test completed successfully"
    );
} catch (error) {
    console.error(
        "\n❌ Deterministic answer test failed:"
    );

    console.error(error);
    process.exit(1);
}
