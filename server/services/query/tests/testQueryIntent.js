const {
    detectQueryIntent,
} = require("../queryIntent");

const tests = [
    "How many years of experience does Nagesh have?",
    "What is Nagesh's total experience?",
    "How much React experience does Nagesh have?",
    "How many years of ReactJS experience?",
    "How much JavaScript experience does he have?",
    "How much GraphQL experience?",
    "How much experience with Firebase?",
    "How much Node.js experience?",
    "Tell me about his work at Sutherland",
    "Why is Nagesh suitable for a React position?",
    "Summarize his AI experience",
];

try {
    console.log(
        "\n✅ Query intent test started\n"
    );

    tests.forEach((question) => {
        const result =
            detectQueryIntent(question);

        console.log(
            `Q: ${question}`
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
        "✅ Query intent test completed successfully"
    );
} catch (error) {
    console.error(
        "\n❌ Query intent test failed:"
    );

    console.error(error);
    process.exit(1);
}
