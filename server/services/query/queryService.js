const {
    ROUTE_TYPES,
    routeQuery,
} = require("./queryRouter");
const {
    getDeterministicAnswer,
} = require("./deterministicAnswer");

function processQuery(question) {
    const route = routeQuery(question);

    if (route.type === ROUTE_TYPES.DETERMINISTIC) {
        const result =
            getDeterministicAnswer(route);

        if (result) {
            return {
                route: ROUTE_TYPES.DETERMINISTIC,
                intent: route.intent,
                answer: result.answer,
                data: result.data,
            };
        }
    }

    return {
        route: ROUTE_TYPES.LLM,
        intent: route.intent,
    };
}

module.exports = {
    processQuery,
};
