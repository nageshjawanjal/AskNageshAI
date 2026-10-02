const { getSection } = require("./resumeData");

function getCertifications() {
    const section = getSection(
        "Certifications"
    );

    if (!section) {
        return {
            heading: "Certifications",
            content: "",
            subsections: [],
        };
    }

    return {
        heading: section.heading,
        content: section.content,
        subsections: section.subsections.map(
            (subsection) => ({
                heading: subsection.heading,
                content: subsection.content,
            })
        ),
    };
}

module.exports = {
    getCertifications,
};
