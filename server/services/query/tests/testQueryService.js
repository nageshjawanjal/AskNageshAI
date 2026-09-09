const {
    ROUTE_TYPES,
} = require("../queryRouter");
const {
    processQuery,
} = require("../queryService");

const questions = [
    "How many years of experience does Nagesh have?",
    "How much ReactJS experience does Nagesh have?",
    "How much GraphQL experience?",
    "How much Node.js experience?",
    "Tell me about his work at Sutherland",
    "Why is Nagesh suitable for a React position?",
];

try {
    console.log(
        "\n✅ Query service test started\n"
    );

    questions.forEach((question) => {
        const result =
            processQuery(question);

        console.log(
            `Q: ${question}`
        );

        console.log(
            `   Route: ${result.route}`
        );

        console.log(
            `   Intent: ${result.intent}`
        );

        if (result.answer) {
            console.log(
                `   Answer: ${result.answer}`
            );
        } else {
            console.log(
                "   Action: Continue with LLM"
            );
        }

        console.log("");
    });

    console.log(
        "Expected deterministic route:",
        ROUTE_TYPES.DETERMINISTIC
    );

    console.log(
        "Expected LLM route:",
        ROUTE_TYPES.LLM
    );

    console.log(
        "\n✅ Query service test completed successfully"
    );
} catch (error) {
    console.error(
        "\n❌ Query service test failed:"
    );

    console.error(error);
    process.exit(1);
}
