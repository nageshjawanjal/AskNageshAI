const { getSection } = require("./resumeData");
const {
    extractExperienceDates,
} = require("./experienceDateParser");
const {
    calculateMonthsBetween,
} = require("./experienceCalculator");
const {
    getCanonicalTechnology,
} = require("./technologyAliases");

function getRoleTechnologies(company) {
    const content = company.content || "";

    const technologiesMatch = content.match(
        /-\s*\*\*Technologies:\*\*\s*(.+)/i
    );

    if (!technologiesMatch) {
        return [];
    }

    return technologiesMatch[1]
        .split(",")
        .map(getCanonicalTechnology)
        .filter(Boolean);
}

function getTechnologyExperience(technology) {
    if (
        !technology ||
        typeof technology !== "string"
    ) {
        throw new Error(
            "Technology must be a non-empty string."
        );
    }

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

    const requestedTechnology =
        getCanonicalTechnology(
            technology
        );

    const roles = experienceSection.subsections
        .map((company, index) => {
            const technologies =
                getRoleTechnologies(company);

            const matches =
                technologies.includes(
                    requestedTechnology
                );

            if (!matches) {
                return null;
            }

            const experienceEntry =
                experienceEntries[index];

            if (!experienceEntry) {
                return null;
            }

            const durationMonths =
                calculateMonthsBetween(
                    experienceEntry.startDate,
                    experienceEntry.endDate
                );

            return {
                company: company.heading,
                technology: requestedTechnology,
                durationMonths: Math.max(
                    durationMonths,
                    0
                ),
                startDate:
                    experienceEntry.startDate,
                endDate:
                    experienceEntry.endDate,
            };
        })
        .filter(Boolean);

    const totalMonths = roles.reduce(
        (total, role) =>
            total + role.durationMonths,
        0
    );

    return {
        technology: requestedTechnology,
        found: roles.length > 0,
        totalMonths,
        totalYears: totalMonths / 12,
        display:
            totalMonths >= 12
                ? `${Math.floor(totalMonths / 12)}+ years`
                : `${totalMonths} months`,
        roles,
    };
}

module.exports = {
    getTechnologyExperience,
};
