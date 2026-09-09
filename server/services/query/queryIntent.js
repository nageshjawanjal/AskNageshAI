const {
    getCanonicalTechnology,
} = require("../resume/technologyAliases");

const INTENTS = {
    EXPERIENCE: "experience",
    TECHNOLOGY_EXPERIENCE: "technology_experience",
    UNKNOWN: "unknown",
};

function normalizeQuestion(question) {
    return question
        .trim()
        .toLowerCase()
        .replace(/[?!.,]/g, "")
        .replace(/\s+/g, " ");
}

function detectTechnologyExperience(question) {
    const normalized = normalizeQuestion(question);

    const experiencePattern =
        /\b(experience|years?|months?|worked|working)\b/;

    if (!experiencePattern.test(normalized)) {
        return null;
    }

    const technologyPatterns = [
        {
            technology: "react",
            pattern: /\breact(?:js|\.js)?\b/,
        },
        {
            technology: "javascript",
            pattern: /\b(?:javascript|js)\b/,
        },
        {
            technology: "react native",
            pattern: /\breact\s*native\b/,
        },
        {
            technology: "graphql",
            pattern: /\bgraphql\b/,
        },
        {
            technology: "firebase",
            pattern: /\bfirebase\b/,
        },
        {
            technology: "node.js",
            pattern: /\b(?:node|nodejs|node\.js)\b/,
        },
        {
            technology: "azure devops",
            pattern: /\bazure\s*devops\b/,
        },
        {
            technology: "azure pipelines",
            pattern: /\bazure\s*pipelines?\b/,
        },
    ];

    const match =
        technologyPatterns.find(
            ({ pattern }) =>
                pattern.test(normalized)
        );

    if (!match) {
        return null;
    }

    return {
        intent:
            INTENTS.TECHNOLOGY_EXPERIENCE,
        technology:
            getCanonicalTechnology(
                match.technology
            ),
    };
}

function detectExperience(question) {
    const normalized = normalizeQuestion(question);

    const experiencePatterns = [
        /\bhow many years\b.*\bexperience\b/,
        /\byears of experience\b/,
        /\btotal experience\b/,
        /\bprofessional experience\b/,
        /\bhow long\b.*\bworked\b/,
        /\bhow long\b.*\bexperience\b/,
    ];

    const isExperienceQuestion =
        experiencePatterns.some(
            (pattern) =>
                pattern.test(normalized)
        );

    if (!isExperienceQuestion) {
        return null;
    }

    return {
        intent: INTENTS.EXPERIENCE,
    };
}

function detectQueryIntent(question) {
    if (
        !question ||
        typeof question !== "string"
    ) {
        return {
            intent: INTENTS.UNKNOWN,
        };
    }

    const technologyExperience =
        detectTechnologyExperience(question);

    if (technologyExperience) {
        return technologyExperience;
    }

    const experience =
        detectExperience(question);

    if (experience) {
        return experience;
    }

    return {
        intent: INTENTS.UNKNOWN,
    };
}

module.exports = {
    INTENTS,
    normalizeQuestion,
    detectQueryIntent,
};
