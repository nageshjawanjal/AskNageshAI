const {
    buildCalculatedFacts,
} = require("../factualContext");

try {
    console.log(
        "\n=== CALCULATED FACT CONTEXT TESTS ===\n"
    );

    const sutherland =
        buildCalculatedFacts(
            "What is Nagesh's total experience in Sutherland?"
        );

    if (
        !sutherland.includes(
            "Sutherland Global Services"
        )
    ) {
        throw new Error(
            `Sutherland company missing: ${sutherland}`
        );
    }

    if (
        !sutherland.includes(
            "30 months"
        )
    ) {
        throw new Error(
            `Expected 30 months for Sutherland: ${sutherland}`
        );
    }

    if (
        !sutherland.includes(
            "2 years 6 months"
        )
    ) {
        throw new Error(
            `Expected 2 years 6 months for Sutherland: ${sutherland}`
        );
    }

    console.log(
        "✅ Sutherland duration calculation passed"
    );

    const react =
        buildCalculatedFacts(
            "How many years of React experience does Nagesh have?"
        );

    if (
        !react.includes(
            "86 months"
        )
    ) {
        throw new Error(
            `Expected 86 months of React experience: ${react}`
        );
    }

    console.log(
        "✅ React duration calculation passed"
    );

    const overall =
        buildCalculatedFacts(
            "How many years of experience does Nagesh have?"
        );

    if (
        !overall.includes(
            "94 months"
        )
    ) {
        throw new Error(
            `Expected 94 months overall experience: ${overall}`
        );
    }

    console.log(
        "✅ Overall duration calculation passed"
    );

    console.log(
        "\n🎉 All calculated fact context tests passed\n"
    );
} catch (error) {
    console.error(
        "\n❌ Calculated fact context tests failed\n"
    );

    console.error(error);
    process.exit(1);
}
