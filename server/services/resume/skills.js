const { getSection } = require("./resumeData");

function getSkills() {
    const skillsSection = getSection(
        "Technical Skills"
    );

    if (!skillsSection) {
        throw new Error(
            "Technical Skills section not found."
        );
    }

    return {
        heading: skillsSection.heading,
        content: skillsSection.content,
        subsections: skillsSection.subsections.map(
            (subsection) => ({
                heading: subsection.heading,
                content: subsection.content,
            })
        ),
    };
}

module.exports = {
    getSkills,
};
