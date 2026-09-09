const { getSection } = require("./resumeData");
const {
    extractExperienceDates,
} = require("./experienceDateParser");
const {
    calculateExperience,
} = require("./experienceCalculator");

function getProfessionalExperience() {
    const experienceSection = getSection(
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

    return calculateExperience(
        experienceEntries
    );
}

module.exports = {
    getProfessionalExperience,
};
