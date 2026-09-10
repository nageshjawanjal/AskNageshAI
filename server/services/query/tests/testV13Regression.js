const {
    processQuery,
} = require("../queryService");

function assertEqual(
    actual,
    expected,
    label
) {
    if (actual !== expected) {
        throw new Error(
            `${label}: expected "${expected}", got "${actual}"`
        );
    }
}

function assertContains(
    actual,
    expected,
    label
) {
    if (!actual.includes(expected)) {
        throw new Error(
            `${label}: expected answer to contain "${expected}"`
        );
    }
}

function testDeterministic(
    question,
    intent,
    expectedText
) {
    const result =
        processQuery(question);

    assertEqual(
        result.route,
        "deterministic",
        `${question} route`
    );

    assertEqual(
        result.intent,
        intent,
        `${question} intent`
    );

    assertContains(
        result.answer,
        expectedText,
        `${question} answer`
    );
}

function testLLM(
    question
) {
    const result =
        processQuery(question);

    assertEqual(
        result.route,
        "llm",
        `${question} route`
    );
}

try {
    console.log(
        "\n=== V1.3 REGRESSION TEST ===\n"
    );

    testDeterministic(
        "How many years of experience does Nagesh have?",
        "experience",
        "7+ years"
    );

    console.log(
        "✅ Total experience"
    );

    testDeterministic(
        "How much React experience does Nagesh have?",
        "technology_experience",
        "React"
    );

    console.log(
        "✅ Technology experience"
    );

    testDeterministic(
        "Where did Nagesh work?",
        "work_history",
        "Sutherland Global Services"
    );

    console.log(
        "✅ Work history"
    );

    testDeterministic(
        "What are Nagesh's technical skills?",
        "skills",
        "Frontend Development"
    );

    console.log(
        "✅ Skills"
    );

    testDeterministic(
        "What is Nagesh's educational background?",
        "education",
        "Master of Computer Applications"
    );

    console.log(
        "✅ Education"
    );

    testDeterministic(
        "What languages does Nagesh know?",
        "languages",
        "English"
    );

    console.log(
        "✅ Languages"
    );

    testDeterministic(
        "What projects has Nagesh worked on?",
        "projects",
        "Ask Nagesh AI"
    );

    console.log(
        "✅ Projects"
    );

    testLLM(
        "Why is Nagesh suitable for a React role?"
    );

    console.log(
        "✅ Complex reasoning routes to LLM"
    );

    testLLM(
        "Tell me how Nagesh approaches frontend architecture."
    );

    console.log(
        "✅ Open-ended question routes to LLM"
    );

    console.log(
        "\n🎉 V1.3 regression tests passed\n"
    );
} catch (error) {
    console.error(
        "\n❌ V1.3 regression test failed\n"
    );

    console.error(error);
    process.exit(1);
}
