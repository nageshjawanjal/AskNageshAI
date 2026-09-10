const { getSection } = require("./resumeData");

function getLanguages() {
    const languagesSection = getSection(
        "Languages"
    );

    if (!languagesSection) {
        throw new Error(
            "Languages section not found."
        );
    }

    return {
        heading: languagesSection.heading,
        content: languagesSection.content,
        subsections: languagesSection.subsections.map(
            (subsection) => ({
                heading: subsection.heading,
                content: subsection.content,
            })
        ),
    };
}

module.exports = {
    getLanguages,
};
