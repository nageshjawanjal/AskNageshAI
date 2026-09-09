const parseResume = require("./resumeParser");

let cachedResume = null;

function getResumeData() {
    if (!cachedResume) {
        cachedResume = parseResume();
    }

    return cachedResume;
}

function getSection(sectionHeading) {
    const resume = getResumeData();

    return (
        resume.sections.find(
            (section) =>
                section.heading.toLowerCase() ===
                sectionHeading.toLowerCase()
        ) || null
    );
}

function getSubsection(sectionHeading, subsectionHeading) {
    const section = getSection(sectionHeading);

    if (!section) {
        return null;
    }

    return (
        section.subsections.find(
            (subsection) =>
                subsection.heading.toLowerCase() ===
                subsectionHeading.toLowerCase()
        ) || null
    );
}

module.exports = {
    getResumeData,
    getSection,
    getSubsection,
};