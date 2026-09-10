const { getSection } = require("./resumeData");

function getEducation() {
    const educationSection = getSection(
        "Education"
    );

    if (!educationSection) {
        throw new Error(
            "Education section not found."
        );
    }

    return {
        heading: educationSection.heading,
        content: educationSection.content,
        subsections: educationSection.subsections.map(
            (subsection) => ({
                heading: subsection.heading,
                content: subsection.content,
            })
        ),
    };
}

module.exports = {
    getEducation,
};
