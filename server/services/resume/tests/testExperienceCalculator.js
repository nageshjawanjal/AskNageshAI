const parseResume = require("../resumeParser");
const {
    extractExperienceDates,
} = require("../experienceDateParser");
const {
    calculateExperience,
} = require("../experienceCalculator");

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

    const experience =
        calculateExperience(
            experienceEntries
        );

    console.log(
        "\n✅ Experience calculation successful\n"
    );

    console.log(
        "Total months:",
        experience.totalMonths
    );

    console.log(
        "Total years:",
        experience.totalYears.toFixed(2)
    );

    console.log(
        "Display:",
        experience.display
    );

    console.log("\nRole durations:");

    experience.roles.forEach((role) => {
        console.log(
            `${role.company}: ${role.durationMonths} months`
        );
    });
} catch (error) {
    console.error(
        "\n❌ Experience calculation failed:"
    );

    console.error(error);
    process.exit(1);
}
