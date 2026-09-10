const {
    INTENTS,
    detectQueryIntent,
} = require("./queryIntent");

const ROUTE_TYPES = {
    DETERMINISTIC: "deterministic",
    LLM: "llm",
};

function routeQuery(question) {
    const intentResult =
        detectQueryIntent(question);

    switch (intentResult.intent) {
        case INTENTS.EXPERIENCE:
        case INTENTS.TECHNOLOGY_EXPERIENCE:
        case INTENTS.WORK_HISTORY:
        case INTENTS.SKILLS:
        case INTENTS.EDUCATION:
        case INTENTS.LANGUAGES:
        case INTENTS.PROJECTS:
            return {
                type: ROUTE_TYPES.DETERMINISTIC,
                ...intentResult,
            };

        default:
            return {
                type: ROUTE_TYPES.LLM,
                ...intentResult,
            };
    }
}

module.exports = {
    ROUTE_TYPES,
    routeQuery,
};
