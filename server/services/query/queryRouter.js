const {
    INTENTS,
    detectQueryIntent,
} = require("./queryIntent");

const ROUTE_TYPES = {
    DETERMINISTIC: "deterministic",
    LLM: "llm",
};

const DETERMINISTIC_CONFIDENCE_THRESHOLD = 0.95;

const DETERMINISTIC_INTENTS = new Set([
    INTENTS.EXPERIENCE,
    INTENTS.COMPANY_EXPERIENCE,
    INTENTS.COMPANY_ROLE,
    INTENTS.COMPANY_LOCATION,
    INTENTS.COMPANY_PERIOD,
    INTENTS.COMPANY_PROJECT,
    INTENTS.COMPANY_ROLE_ON_PROJECT,
    INTENTS.COMPANY_TECHNOLOGIES,
    INTENTS.COMPANY_RESPONSIBILITIES,
    INTENTS.TECHNOLOGY_EXPERIENCE,
    INTENTS.WORK_HISTORY,
    INTENTS.WORK_HISTORY_LOCATION,
    INTENTS.LONGEST_COMPANY,
    INTENTS.SKILLS,
    INTENTS.EDUCATION,
    INTENTS.LANGUAGES,
    INTENTS.PROJECTS,
]);

function getDeterministicConfidence(intentResult) {
    if (!intentResult) {
        return 0;
    }

    /*
     * Explicit structured-fact matches are highly reliable.
     *
     * Company-specific facts have both:
     * - a detected company
     * - a specific factual pattern
     *
     * Therefore they receive high deterministic confidence.
     *
     * This is rule confidence, NOT an LLM probability.
     */
    switch (intentResult.intent) {
        case INTENTS.COMPANY_ROLE:
        case INTENTS.COMPANY_LOCATION:
        case INTENTS.COMPANY_PERIOD:
        case INTENTS.COMPANY_PROJECT:
        case INTENTS.COMPANY_ROLE_ON_PROJECT:
        case INTENTS.COMPANY_TECHNOLOGIES:
        case INTENTS.COMPANY_RESPONSIBILITIES:
            return intentResult.company ? 0.99 : 0;

        case INTENTS.WORK_HISTORY_LOCATION:
            return intentResult.location ? 0.99 : 0;

        case INTENTS.LONGEST_COMPANY:
            return 0.99;

        case INTENTS.COMPANY_EXPERIENCE:
            if (!intentResult.company) {
                return 0;
            }

            /*
             * Company + technology + explicit experience
             * is a very specific structured fact.
             */
            if (intentResult.technology) {
                return 0.99;
            }

            return 0.95;

        case INTENTS.TECHNOLOGY_EXPERIENCE:
            return intentResult.technology ? 0.98 : 0;

        case INTENTS.EXPERIENCE:
        case INTENTS.WORK_HISTORY:
        case INTENTS.SKILLS:
        case INTENTS.EDUCATION:
        case INTENTS.LANGUAGES:
        case INTENTS.PROJECTS:
            return 0.98;

        default:
            return 0;
    }
}

function routeQuery(question) {
    const intentResult =
        detectQueryIntent(question);

    const confidence =
        getDeterministicConfidence(intentResult);

    if (
        DETERMINISTIC_INTENTS.has(
            intentResult.intent
        ) &&
        confidence >=
            DETERMINISTIC_CONFIDENCE_THRESHOLD
    ) {
        return {
            type: ROUTE_TYPES.DETERMINISTIC,
            confidence,
            ...intentResult,
        };
    }

    return {
        type: ROUTE_TYPES.LLM,
        confidence,
        ...intentResult,
    };
}

module.exports = {
    ROUTE_TYPES,
    DETERMINISTIC_CONFIDENCE_THRESHOLD,
    getDeterministicConfidence,
    routeQuery,
};
