const parseResume = require("../resumeParser");

try {
    const resume = parseResume();

    console.log("\n✅ Resume parsed successfully\n");

    console.log("Title:");
    console.log(resume.title);

    console.log("\nSections:");

    resume.sections.forEach(
        (section, index) => {
            console.log(
                `${index + 1}. ${section.heading}`
            );

            if (
                section.subsections.length > 0
            ) {
                section.subsections.forEach(
                    (subsection) => {
                        console.log(
                            `   └─ ${subsection.heading}`
                        );

                        if (
                            subsection.subsections
                                .length > 0
                        ) {
                            subsection.subsections.forEach(
                                (subSubsection) => {
                                    console.log(
                                        `      └─ ${subSubsection.heading}`
                                    );
                                }
                            );
                        }
                    }
                );
            }
        }
    );

    console.log(
        "\nRaw Markdown available:",
        Boolean(resume.rawMarkdown)
    );

    console.log(
        "\nTotal sections:",
        resume.sections.length
    );
} catch (error) {
    console.error(
        "\n❌ Resume parser failed:"
    );

    console.error(error);
    process.exit(1);
}