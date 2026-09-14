/*
 * V1.3 FINAL
 * Production-ready Smart Resume Engine.
 */
const { getCanonicalTechnology } = require("../resume/technologyAliases");
const { findCompanyInQuestion } = require("../resume/companyExperience");
const { getWorkHistory } = require("../resume/workHistory");

const INTENTS = {
    EXPERIENCE: "experience",
    COMPANY_EXPERIENCE: "company_experience",
    COMPANY_ROLE: "company_role",
    COMPANY_LOCATION: "company_location",
    COMPANY_PERIOD: "company_period",
    COMPANY_PROJECT: "company_project",
    COMPANY_PROJECT_DURATION: "company_project_duration",
    COMPANY_ROLE_ON_PROJECT: "company_role_on_project",
    COMPANY_TECHNOLOGIES: "company_technologies",
    COMPANY_RESPONSIBILITIES: "company_responsibilities",
    TECHNOLOGY_EXPERIENCE: "technology_experience",
    WORK_HISTORY: "work_history",
    WORK_HISTORY_LOCATION: "work_history_location",
    LONGEST_COMPANY: "longest_company",
    SKILLS: "skills",
    EDUCATION: "education",
    LANGUAGES: "languages",
    PROJECTS: "projects",
    UNKNOWN: "unknown",
};

function normalizeQuestion(question) {
    return String(question || "")
        .trim()
        .toLowerCase()
        .replace(/[?!.,]/g, "")
        .replace(/\s+/g, " ");
}

function detectExperienceUnit(question) {
    return /\bmonths?\b/.test(normalizeQuestion(question))
        ? "months"
        : "years";
}

const TECHNOLOGY_PATTERNS = [
    {
        technology: "react native",
        pattern: /\breact\s*native\b/,
    },
    {
        technology: "react",
        pattern: /\breact(?:js|\.js)?\b/,
    },
    {
        technology: "javascript",
        pattern: /\b(?:javascript|js)\b/,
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

function findTechnology(normalized) {
    return (
        TECHNOLOGY_PATTERNS.find(
            ({ pattern }) => pattern.test(normalized)
        ) || null
    );
}

const DURATION_PATTERN =
    /\b(?:how\s+long|how\s+many\s+(?:years?|months?))\b/;

const EXPERIENCE_PATTERN =
    /\b(?:how\s+long|how\s+many\s+(?:years?|months?)|total\s+experience|(?:total\s+)?(?:years?|months?)\s+of\s+experience)\b/;

const ROLE_PATTERN =
    /\b(?:role|position|job\s+title|designation|title)\b/;

const PROJECT_PATTERN =
    /\b(?:project|assignment)\b/;

const CONTRIBUTION_PATTERN =
    /\b(?:contribut(?:e|ed|ion)|responsibilit(?:y|ies)|impact|achiev(?:e|ed|ement)|deliver(?:ed|y)|what\s+did\s+(?:nagesh|he)\s+do)\b/;

const TECHNOLOGY_QUESTION_PATTERN =
    /\b(?:technologies|technology|tech|tech\s+stack|tools|frameworks|libraries|used)\b/;

const LOCATION_PATTERN =
    /\b(?:location|where|based|place|city|office)\b/;

const PERIOD_PATTERN =
    /\b(?:period|dates?|from|start|started|joined|end|ended|employment\s+period)\b/;

function findLocationInQuestion(question) {
    const normalized = normalizeQuestion(question);

    const locations = [
        ...new Set(
            getWorkHistory()
                .map((entry) => entry.location || "")
                .flatMap((location) =>
                    location.split(/[,()]/)
                )
                .map((part) =>
                    part.trim().toLowerCase()
                )
                .filter(
                    (part) =>
                        part &&
                        part !== "remote" &&
                        part !== "india" &&
                        part !== "uk"
                )
        ),
    ];

    return (
        locations.find((location) =>
            normalized.includes(location)
        ) || null
    );
}

function hasUnknownTechnologyConstraint(
    normalized,
    knownTechnology
) {
    if (knownTechnology) {
        return false;
    }

    return /\b(?:with|using|in|on)\s+[a-z][a-z0-9.+#-]*(?:\s+[a-z][a-z0-9.+#-]*)?\b/.test(
        normalized
    );
}

function detectCompanyFact(question) {
    const normalized = normalizeQuestion(question);

    const company =
        findCompanyInQuestion(question);

    if (!company) {
        return null;
    }

    const unit =
        detectExperienceUnit(question);

    const technologyMatch =
        findTechnology(normalized);

    /*
     * A project-role duration cannot be calculated safely.
     * The resume has employment dates, but no separate
     * project-role dates.
     *
     * Therefore this is intentionally an LLM route.
     */
    if (
        DURATION_PATTERN.test(normalized) &&
        ROLE_PATTERN.test(normalized) &&
        PROJECT_PATTERN.test(normalized)
    ) {
        return {
            intent:
                INTENTS.COMPANY_PROJECT_DURATION,
            company: company.company,
            unit,
        };
    }

    /*
     * Responsibilities and contributions are explicitly
     * present in the resume and can therefore be answered
     * deterministically.
     */
    if (
        CONTRIBUTION_PATTERN.test(
            normalized
        )
    ) {
        return {
            intent:
                INTENTS.COMPANY_RESPONSIBILITIES,
            company: company.company,
        };
    }

    /*
     * Project-role identification.
     */
    if (
        ROLE_PATTERN.test(normalized) &&
        PROJECT_PATTERN.test(normalized)
    ) {
        return {
            intent:
                INTENTS.COMPANY_ROLE_ON_PROJECT,
            company: company.company,
        };
    }

    /*
     * Project identification.
     */
    if (
        /\b(?:what|which)\s+(?:project|assignment)\b/.test(
            normalized
        ) ||
        /\b(?:project|assignment)\b.*\b(?:worked|work|assigned)\b/.test(
            normalized
        )
    ) {
        return {
            intent: INTENTS.COMPANY_PROJECT,
            company: company.company,
        };
    }

    /*
     * Company + technology + duration.
     */
    if (
        technologyMatch &&
        EXPERIENCE_PATTERN.test(normalized)
    ) {
        return {
            intent:
                INTENTS.COMPANY_EXPERIENCE,
            company: company.company,
            technology:
                getCanonicalTechnology(
                    technologyMatch.technology
                ),
            unit,
        };
    }

    /*
     * Never answer company duration when the user
     * specified an unknown technology constraint.
     */
    if (
        EXPERIENCE_PATTERN.test(normalized) &&
        hasUnknownTechnologyConstraint(
            normalized,
            technologyMatch
        )
    ) {
        return null;
    }

    /*
     * Employment duration.
     *
     * This intentionally comes BEFORE generic role
     * detection so:
     *
     * "How long was his role at Sutherland?"
     *
     * means duration, not job title.
     */
    if (
        EXPERIENCE_PATTERN.test(normalized)
    ) {
        return {
            intent:
                INTENTS.COMPANY_EXPERIENCE,
            company: company.company,
            unit,
        };
    }

    /*
     * Job title / role.
     */
    if (
        ROLE_PATTERN.test(normalized)
    ) {
        return {
            intent: INTENTS.COMPANY_ROLE,
            company: company.company,
        };
    }

    /*
     * Company location.
     */
    if (
        LOCATION_PATTERN.test(normalized)
    ) {
        return {
            intent:
                INTENTS.COMPANY_LOCATION,
            company: company.company,
        };
    }

    /*
     * Employment period.
     */
    if (
        PERIOD_PATTERN.test(normalized)
    ) {
        return {
            intent:
                INTENTS.COMPANY_PERIOD,
            company: company.company,
        };
    }

    /*
     * Company technology list.
     */
    if (
        TECHNOLOGY_QUESTION_PATTERN.test(
            normalized
        ) ||
        technologyMatch
    ) {
        return {
            intent:
                INTENTS.COMPANY_TECHNOLOGIES,
            company: company.company,
        };
    }

    return null;
}

function detectTechnologyExperience(question) {
    const normalized =
        normalizeQuestion(question);

    if (
        !/\b(?:experience|years?|months?|worked|working)\b/.test(
            normalized
        )
    ) {
        return null;
    }

    /*
     * Company-specific questions must be handled by
     * detectCompanyFact or remain on the LLM path.
     */
    if (
        /\b(?:at|for)\s+[a-z0-9&.'-]+(?:\s+[a-z0-9&.'-]+){0,3}\b/.test(
            normalized
        )
    ) {
        return null;
    }

    const match =
        findTechnology(normalized);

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
        unit:
            detectExperienceUnit(question),
        confidence: 0.99,
    };
}

function detectExperience(question) {
    const normalized =
        normalizeQuestion(question);

    if (
        hasUnknownTechnologyConstraint(
            normalized,
            findTechnology(normalized)
        )
    ) {
        return null;
    }

    if (
        /\b(?:at|for)\s+[a-z0-9&.'-]+(?:\s+[a-z0-9&.'-]+){0,3}\b/.test(
            normalized
        )
    ) {
        return null;
    }

    const patterns = [
        /\bhow\s+many\s+(?:years?|months?)\b.*\bexperience\b/,
        /\b(?:years?|months?)\s+of\s+experience\b/,
        /\btotal\s+experience\b/,
        /\bprofessional\s+experience\b/,
        /\bhow\s+long\b.*\bworked\b/,
        /\bhow\s+long\b.*\bexperience\b/,
    ];

    if (
        !patterns.some((pattern) =>
            pattern.test(normalized)
        )
    ) {
        return null;
    }

    return {
        intent: INTENTS.EXPERIENCE,
        unit:
            detectExperienceUnit(question),
        confidence: 0.99,
    };
}

function detectWorkHistory(question) {
    const normalized =
        normalizeQuestion(question);

    const location =
        findLocationInQuestion(question);

    /*
     * Known location constraint.
     */
    if (
        location &&
        /\b(?:where|which|what|companies|employers?)\b.*\bwork(?:ed)?\b/.test(
            normalized
        )
    ) {
        return {
            intent:
                INTENTS.WORK_HISTORY_LOCATION,
            location,
        };
    }

    /*
     * Unknown location constraint must not return
     * the entire work history.
     */
    if (
        /(?:\bin\b|\bfrom\b)\s+[a-z][a-z -]+\b/.test(
            normalized
        ) &&
        /\bwork(?:ed|ing)?\b/.test(
            normalized
        )
    ) {
        return null;
    }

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
            intent:
                INTENTS.WORK_HISTORY,
        };
    }

    return null;
}

function detectLongestCompany(question) {
    const normalized =
        normalizeQuestion(question);

    if (
        /(?:longest|most\s+time|longest\s+time)/.test(
            normalized
        ) &&
        /\b(?:company|employer|worked)\b/.test(
            normalized
        )
    ) {
        return {
            intent:
                INTENTS.LONGEST_COMPANY,
            confidence: 0.99,
        };
    }

    return null;
}

function detectSkills(question) {
    const normalized =
        normalizeQuestion(question);

    return /(?:what(?:'s| is| are)?\b.*\bskills\b|which skills|technical skills|skills\b.*\b(?:does|has)\b|skill set|tech stack|technology stack)/.test(
        normalized
    )
        ? { intent: INTENTS.SKILLS }
        : null;
}

function detectEducation(question) {
    const normalized =
        normalizeQuestion(question);

    return /\b(?:education|educational background|degree|college|university|studied)\b/.test(
        normalized
    )
        ? { intent: INTENTS.EDUCATION }
        : null;
}

function detectLanguages(question) {
    const normalized =
        normalizeQuestion(question);

    return /\b(?:what|which) languages\b|\blanguages\b.*\b(?:speak|know)\b/.test(
        normalized
    )
        ? { intent: INTENTS.LANGUAGES }
        : null;
}

function detectProjects(question) {
    const normalized =
        normalizeQuestion(question);

    return /\b(?:what|which) projects\b|\bprojects\b.*\b(?:worked|built)\b|\bproject experience\b|\bapplications\b.*\bbuilt\b/.test(
        normalized
    )
        ? { intent: INTENTS.PROJECTS }
        : null;
}

function detectQueryIntent(question) {
    if (
        !question ||
        typeof question !== "string" ||
        !question.trim()
    ) {
        return {
            intent: INTENTS.UNKNOWN,
        };
    }

    const companyFact =
        detectCompanyFact(question);

    if (companyFact) {
        return companyFact;
    }

    const longestCompany =
        detectLongestCompany(question);

    if (longestCompany) {
        return longestCompany;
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
