const retrieveContext =
    require("../retrieveContext");

function assertContains(
    text,
    expected,
    label
) {
    if (!text.includes(expected)) {
        throw new Error(
            `${label}: expected context to contain "${expected}"`
        );
    }
}

function assertNotEmpty(
    text,
    label
) {
    if (
        !text ||
        !text.trim()
    ) {
        throw new Error(
            `${label}: context was empty`
        );
    }
}

try {
    console.log(
        "\n=== RETRIEVAL TESTS ===\n"
    );

    const experienceContext =
        retrieveContext(
            "Tell me about Nagesh's work at Sutherland Global Services"
        );

    assertNotEmpty(
        experienceContext,
        "Sutherland retrieval"
    );

    assertContains(
        experienceContext,
        "Sutherland Global Services",
        "Sutherland retrieval"
    );

    console.log(
        "✅ Sutherland work retrieval passed"
    );

    const skillsContext =
        retrieveContext(
            "What are Nagesh's React and GraphQL skills?"
        );

    assertNotEmpty(
        skillsContext,
        "Skills retrieval"
    );

    assertContains(
        skillsContext,
        "Technical Skills",
        "Skills retrieval"
    );

    console.log(
        "✅ Skills retrieval passed"
    );

    const educationContext =
        retrieveContext(
            "What is Nagesh's educational background?"
        );

    assertContains(
        educationContext,
        "Master of Computer Applications",
        "Education retrieval"
    );

    console.log(
        "✅ Education retrieval passed"
    );

    const aiContext =
        retrieveContext(
            "Tell me about Nagesh's AI experience"
        );

    assertNotEmpty(
        aiContext,
        "AI retrieval"
    );

    assertContains(
        aiContext,
        "AI",
        "AI retrieval"
    );

    console.log(
        "✅ AI retrieval passed"
    );

    const projectContext =
        retrieveContext(
            "Tell me about the Ask Nagesh AI project"
        );

    assertNotEmpty(
        projectContext,
        "Project retrieval"
    );

    assertContains(
        projectContext,
        "Ask Nagesh AI",
        "Project retrieval"
    );

    console.log(
        "✅ Project retrieval passed"
    );

    const unknownContext =
        retrieveContext(
            "Tell me something completely unrelated to the resume"
        );

    assertNotEmpty(
        unknownContext,
        "Unknown query fallback"
    );

    console.log(
        "✅ Unknown-query fallback passed"
    );

    console.log(
        "\n🎉 All retrieval tests passed\n"
    );
} catch (error) {
    console.error(
        "\n❌ Retrieval tests failed\n"
    );

    console.error(error);
    process.exit(1);
}
