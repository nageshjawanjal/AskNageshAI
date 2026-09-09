const {
    getResumeData,
    getSection,
    getSubsection,
} = require("../resumeData");

try {
    const resume = getResumeData();

    console.log("\n✅ Resume data loaded successfully\n");

    console.log("Resume title:");
    console.log(resume.title);

    const experience = getSection(
        "Professional Experience"
    );

    console.log("\nProfessional Experience:");
    console.log(
        experience
            ? `${experience.subsections.length} companies found`
            : "Section not found"
    );

    const sutherland = getSubsection(
        "Professional Experience",
        "Sutherland Global Services"
    );

    console.log("\nSutherland Global Services:");
    console.log(
        sutherland
            ? "Found successfully"
            : "Not found"
    );

    console.log(
        "\nRaw Markdown available:",
        Boolean(resume.rawMarkdown)
    );
} catch (error) {
    console.error(
        "\n❌ Resume data test failed:"
    );

    console.error(error);
    process.exit(1);
}