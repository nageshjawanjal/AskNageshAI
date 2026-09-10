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

const TECHNOLOGY_PATTERNS = [
    {
        technology: "react native",
        pattern: /\breact\s*native\b/i,
    },
    {
        technology: "react",
        pattern: /\breact(?:js|\.js)?\b/i,
    },
    {
        technology: "javascript",
        pattern: /\b(?:javascript|js)\b/i,
    },
    {
        technology: "graphql",
        pattern: /\bgraphql\b/i,
    },
    {
        technology: "firebase",
        pattern: /\bfirebase\b/i,
    },
    {
        technology: "node.js",
        pattern: /\b(?:node|nodejs|node\.js)\b/i,
    },
    {
        technology: "azure devops",
        pattern: /\bazure\s*devops\b/i,
    },
    {
        technology: "azure pipelines",
        pattern: /\bazure\s*pipelines?\b/i,
    },
];

function extractField(content, fieldName) {
    const match = content.match(
        new RegExp(
            `-\\s*\\*\\*${fieldName}:\\*\\*\\s*(.+)`,
            "i"
        )
    );

    return match
        ? match[1].trim()
        : "";
}

function getRoleTechnologies(company) {
    const content = company.content || "";

    const explicitTechnologies =
        extractField(
            content,
            "Technologies"
        );

    const role =
        extractField(
            content,
            "Role"
        );

    const values = [];

    if (explicitTechnologies) {
        values.push(
            ...explicitTechnologies
                .split(",")
                .map(
                    getCanonicalTechnology
                )
                .filter(Boolean)
        );
    }

    /*
     * A technology explicitly present in the
     * person's role is also strong evidence.
     *
     * Example:
     * "React / React Native Developer"
     */
    if (role) {
        for (const {
            technology,
            pattern,
        } of TECHNOLOGY_PATTERNS) {
            if (pattern.test(role)) {
                values.push(
                    getCanonicalTechnology(
                        technology
                    )
                );
            }
        }
    }

    return [
        ...new Set(values),
    ];
}

function getTechnologyExperience(
    technology
) {
    if (
        !technology ||
        typeof technology !== "string"
    ) {
        throw new Error(
            "Technology must be a non-empty string."
        );
    }

    const experienceSection =
        getSection(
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

    const roles =
        experienceSection.subsections
            .map(
                (company, index) => {
                    const technologies =
                        getRoleTechnologies(
                            company
                        );

                    const matches =
                        technologies.includes(
                            requestedTechnology
                        );

                    if (!matches) {
                        return null;
                    }

                    const experienceEntry =
                        experienceEntries[
                            index
                        ];

                    if (
                        !experienceEntry
                    ) {
                        return null;
                    }

                    const durationMonths =
                        calculateMonthsBetween(
                            experienceEntry.startDate,
                            experienceEntry.endDate
                        );

                    return {
                        company:
                            company.heading,
                        technology:
                            requestedTechnology,
                        durationMonths:
                            Math.max(
                                durationMonths,
                                0
                            ),
                        startDate:
                            experienceEntry.startDate,
                        endDate:
                            experienceEntry.endDate,
                    };
                }
            )
            .filter(Boolean);

    const totalMonths =
        roles.reduce(
            (total, role) =>
                total +
                role.durationMonths,
            0
        );

    return {
        technology:
            requestedTechnology,
        found:
            roles.length > 0,
        totalMonths,
        totalYears:
            totalMonths / 12,
        display:
            totalMonths >= 12
                ? `${Math.floor(
                      totalMonths / 12
                  )}+ years`
                : `${totalMonths} months`,
        roles,
    };
}


function getCompanyTechnologyExperience(
    companyName,
    technology
) {
    if (
        !companyName ||
        typeof companyName !== "string"
    ) {
        throw new Error(
            "Company name must be a non-empty string."
        );
    }

    const experience =
        getTechnologyExperience(
            technology
        );

    const normalizedCompany =
        companyName
            .trim()
            .toLowerCase()
            .replace(/\s+/g, " ");

    const roles =
        experience.roles.filter(
            (role) =>
                role.company
                    .trim()
                    .toLowerCase()
                    .replace(/\s+/g, " ") ===
                normalizedCompany
        );

    const totalMonths =
        roles.reduce(
            (total, role) =>
                total + role.durationMonths,
            0
        );

    return {
        company: companyName,
        technology:
            experience.technology,
        found: roles.length > 0,
        totalMonths,
        totalYears:
            totalMonths / 12,
        display:
            totalMonths >= 12
                ? `${Math.floor(
                      totalMonths / 12
                  )}+ years`
                : `${totalMonths} months`,
        roles,
    };
}

module.exports = {
    getTechnologyExperience,
    getCompanyTechnologyExperience,
};
