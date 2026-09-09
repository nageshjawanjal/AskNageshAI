const {
    ROUTE_TYPES,
    routeQuery,
} = require("../queryRouter");

const tests = [
    "How many years of experience does Nagesh have?",
    "How much React experience does Nagesh have?",
    "How many years of ReactJS experience?",
    "How much JavaScript experience?",
    "Tell me about his work at Sutherland",
    "Why is Nagesh suitable for a React position?",
    "Summarize his AI experience",
];

try {
    console.log(
        "\n✅ Query router test started\n"
    );

    tests.forEach((question) => {
        const result =
            routeQuery(question);

        console.log(
            `Q: ${question}`
        );

        console.log(
            `   Route: ${result.type}`
        );

        console.log(
            `   Intent: ${result.intent}`
        );

        if (result.technology) {
            console.log(
                `   Technology: ${result.technology}`
            );
        }

        console.log("");
    });

    console.log(
        "Expected deterministic routes:",
        ROUTE_TYPES.DETERMINISTIC
    );

    console.log(
        "Expected LLM route:",
        ROUTE_TYPES.LLM
    );

    console.log(
        "\n✅ Query router test completed successfully"
    );
} catch (error) {
    console.error(
        "\n❌ Query router test failed:"
    );

    console.error(error);
    process.exit(1);
}
