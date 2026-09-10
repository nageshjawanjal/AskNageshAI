const {
    getCanonicalTechnology,
} = require("../resume/technologyAliases");

const INTENTS = {
    EXPERIENCE: "experience",
    TECHNOLOGY_EXPERIENCE: "technology_experience",
    WORK_HISTORY: "work_history",
    SKILLS: "skills",
    EDUCATION: "education",
    LANGUAGES: "languages",
    PROJECTS: "projects",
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
    const normalized =
        normalizeQuestion(question);

    const experiencePattern =
        /\b(experience|years?|months?|worked|working)\b/;

    if (!experiencePattern.test(normalized)) {
        return null;
    }

    const technologyPatterns = [
        {
            technology: "react",
            pattern:
                /\breact(?:js|\.js)?\b/,
        },
        {
            technology: "javascript",
            pattern:
                /\b(?:javascript|js)\b/,
        },
        {
            technology: "react native",
            pattern:
                /\breact\s*native\b/,
        },
        {
            technology: "graphql",
            pattern:
                /\bgraphql\b/,
        },
        {
            technology: "firebase",
            pattern:
                /\bfirebase\b/,
        },
        {
            technology: "node.js",
            pattern:
                /\b(?:node|nodejs|node\.js)\b/,
        },
        {
            technology: "azure devops",
            pattern:
                /\bazure\s*devops\b/,
        },
        {
            technology: "azure pipelines",
            pattern:
                /\bazure\s*pipelines?\b/,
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
    const normalized =
        normalizeQuestion(question);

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

function detectWorkHistory(question) {
    const normalized =
        normalizeQuestion(question);

    const patterns = [
        /\bwhere did\b.*\bwork\b/,
        /\bwhere has\b.*\bworked\b/,
        /\bwhere have\b.*\bworked\b/,
        /\bwhich companies\b/,
        /\bwhat companies\b/,
        /\bcompanies\b.*\bworked\b/,
        /\bwork history\b/,
        /\bemployment history\b/,
        /\bprevious companies\b/,
        /\bprevious employers\b/,
        /\bformer employers\b/,
    ];

    if (
        patterns.some((pattern) =>
            pattern.test(normalized)
        )
    ) {
        return {
            intent: INTENTS.WORK_HISTORY,
        };
    }

    return null;
}

function detectSkills(question) {
    const normalized =
        normalizeQuestion(question);

    const patterns = [
        /\bwhat skills\b/,
        /\bwhich skills\b/,
        /\btechnical skills\b/,
        /\bskills\b.*\bdoes\b/,
        /\bskills\b.*\bhas\b/,
        /\bskill set\b/,
        /\btech stack\b/,
        /\btechnology stack\b/,
    ];

    if (
        patterns.some((pattern) =>
            pattern.test(normalized)
        )
    ) {
        return {
            intent: INTENTS.SKILLS,
        };
    }

    return null;
}

function detectEducation(question) {
    const normalized =
        normalizeQuestion(question);

    const patterns = [
        /\bwhat is\b.*\beducation\b/,
        /\bwhat's\b.*\beducation\b/,
        /\beducational background\b/,
        /\beducation\b/,
        /\bdegree\b/,
        /\bcollege\b/,
        /\buniversity\b/,
        /\bstudied\b/,
    ];

    if (
        patterns.some((pattern) =>
            pattern.test(normalized)
        )
    ) {
        return {
            intent: INTENTS.EDUCATION,
        };
    }

    return null;
}

function detectLanguages(question) {
    const normalized =
        normalizeQuestion(question);

    const patterns = [
        /\bwhat languages\b/,
        /\bwhich languages\b/,
        /\blanguages does\b/,
        /\blanguages can\b/,
        /\blanguages\b.*\bspeak\b/,
        /\blanguages\b.*\bknow\b/,
    ];

    if (
        patterns.some((pattern) =>
            pattern.test(normalized)
        )
    ) {
        return {
            intent: INTENTS.LANGUAGES,
        };
    }

    return null;
}

function detectProjects(question) {
    const normalized =
        normalizeQuestion(question);

    const patterns = [
        /\bwhat projects\b/,
        /\bwhich projects\b/,
        /\bprojects has\b/,
        /\bprojects have\b/,
        /\bprojects did\b/,
        /\bprojects\b.*\bworked\b/,
        /\bproject experience\b/,
        /\bprojects\b.*\bbuilt\b/,
        /\bapplications\b.*\bbuilt\b/,
    ];

    if (
        patterns.some((pattern) =>
            pattern.test(normalized)
        )
    ) {
        return {
            intent: INTENTS.PROJECTS,
        };
    }

    return null;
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

    const workHistory =
        detectWorkHistory(question);

    if (workHistory) {
        return workHistory;
    }

    const skills =
        detectSkills(question);

    if (skills) {
        return skills;
    }

    const education =
        detectEducation(question);

    if (education) {
        return education;
    }

    const languages =
        detectLanguages(question);

    if (languages) {
        return languages;
    }

    const projects =
        detectProjects(question);

    if (projects) {
        return projects;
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
