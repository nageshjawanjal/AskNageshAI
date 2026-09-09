const parseResume = require("../resumeParser");
const {
    extractExperienceDates,
} = require("../experienceDateParser");

try {
    const resume = parseResume();

    const experienceSection =
        resume.sections.find(
            (section) =>
                section.heading ===
                "Professional Experience"
        );

    if (!experienceSection) {
        throw new Error(
            "Professional Experience section not found."
        );
    }

    const experienceEntries =
        extractExperienceDates(
            experienceSection
        );

    console.log(
        "\n✅ Experience dates parsed successfully\n"
    );

    experienceEntries.forEach((entry, index) => {
        const start =
            `${entry.startDate.year}-${String(
                entry.startDate.month
            ).padStart(2, "0")}`;

        const end =
            entry.endDate === "Present"
                ? "Present"
                : `${entry.endDate.year}-${String(
                    entry.endDate.month
                ).padStart(2, "0")}`;

        console.log(
            `${index + 1}. ${entry.company}`
        );

        console.log(
            `   ${start} → ${end}`
        );
    });

    console.log(
        "\nTotal experience entries:",
        experienceEntries.length
    );
} catch (error) {
    console.error(
        "\n❌ Experience date parser failed:"
    );

    console.error(error);
    process.exit(1);
}
