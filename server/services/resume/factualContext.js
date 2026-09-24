const {
    getProfessionalExperience,
} = require("./resumeExperience");

const {
    findCompanyInQuestion,
    getCompanyExperience,
} = require("./companyExperience");

const {
    getTechnologyExperience,
    getCompanyTechnologyExperience,
} = require("./technologyExperience");

const {
    getCanonicalTechnology,
} = require("./technologyAliases");

const {
    formatDuration,
} = require("./experienceCalculator");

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

const EXPERIENCE_QUERY_PATTERN =
    /\b(?:experience|worked|working|how\s+long|how\s+many\s+(?:years?|months?)|total)\b/i;

function findTechnologyInQuestion(question) {
    return TECHNOLOGY_PATTERNS.find(
        ({ pattern }) => pattern.test(question)
    ) || null;
}

function getCurrentDateString() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(
        now.getMonth() + 1
    ).padStart(2, "0");
    const day = String(
        now.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function buildCalculatedFacts(query) {
    if (
        !query ||
        typeof query !== "string" ||
        !EXPERIENCE_QUERY_PATTERN.test(query)
    ) {
        return "";
    }

    const companyMatch =
        findCompanyInQuestion(query);

    const technologyMatch =
        findTechnologyInQuestion(query);

    /*
     * Company + technology experience.
     *
     * Example:
     * "How many years of React experience
     *  does Nagesh have at Sutherland?"
     */
    if (
        companyMatch &&
        technologyMatch
    ) {
        const technology =
            getCanonicalTechnology(
                technologyMatch.technology
            );

        const result =
            getCompanyTechnologyExperience(
                companyMatch.company,
                technology
            );

        if (result.found) {
            return [
                `Technology experience at ${result.company}: ${result.display} (${result.totalMonths} months).`,
                `This calculation is based on the dated employment period(s) in the resume.`,
            ].join(" ");
        }

        return `The resume does not specify dated ${technology} experience at ${result.company}.`;
    }

    /*
     * Company employment duration.
     *
     * Example:
     * "What is Nagesh's total experience
     *  in Sutherland?"
     */
    if (companyMatch) {
        const result =
            getCompanyExperience(
                companyMatch.company
            );

        if (!result.found) {
            return "";
        }

        const endDescription =
            result.endDate === "Present"
                ? getCurrentDateString()
                : `${result.endDate.month}/${result.endDate.year}`;

        return [
            `Employment duration at ${result.company}: ${formatDuration(result.totalMonths)} (${result.totalMonths} months).`,
            `Calculated from ${result.startDate.month}/${result.startDate.year} through ${endDescription}.`,
        ].join(" ");
    }

    /*
     * Technology experience across employment.
     *
     * Example:
     * "How many years of React experience
     *  does Nagesh have?"
     */
    if (technologyMatch) {
        const technology =
            getCanonicalTechnology(
                technologyMatch.technology
            );

        const result =
            getTechnologyExperience(
                technology
            );

        if (result.found) {
            return [
                `Overall dated ${technology} experience: ${result.display} (${result.totalMonths} months).`,
                "This is calculated across the listed employment periods.",
            ].join(" ");
        }

        return `The resume does not specify dated employment experience for ${technology}.`;
    }

    /*
     * Overall professional experience.
     */
    const result =
        getProfessionalExperience();

    return [
        `Overall professional experience calculated from the dated employment periods: ${formatDuration(result.totalMonths)} (${result.totalMonths} months).`,
    ].join(" ");
}

module.exports = {
    buildCalculatedFacts,
    findTechnologyInQuestion,
};
