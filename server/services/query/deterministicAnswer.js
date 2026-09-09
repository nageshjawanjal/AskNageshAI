const {
    getProfessionalExperience,
} = require("../resume/resumeExperience");
const {
    getTechnologyExperience,
} = require("../resume/technologyExperience");
const {
    INTENTS,
} = require("./queryIntent");

function formatTechnologyName(technology) {
    if (!technology) {
        return "";
    }

    const names = {
        react: "React",
        javascript: "JavaScript",
        "react native": "React Native",
        "node.js": "Node.js",
        graphql: "GraphQL",
        firebase: "Firebase",
        "azure devops": "Azure DevOps",
        "azure pipelines": "Azure Pipelines",
    };

    return (
        names[technology] ||
        technology
    );
}

function buildExperienceAnswer() {
    const experience =
        getProfessionalExperience();

    return {
        answer: `Nagesh has ${experience.display} of professional software engineering experience.`,
        data: experience,
    };
}

function buildTechnologyExperienceAnswer(
    technology
) {
    const experience =
        getTechnologyExperience(
            technology
        );

    const displayTechnology =
        formatTechnologyName(
            experience.technology
        );

    if (!experience.found) {
        return {
            answer: `Nagesh's resume does not list professional experience with ${displayTechnology}.`,
            data: experience,
        };
    }

    return {
        answer: `Nagesh has approximately ${experience.totalYears.toFixed(1)} years of professional experience with ${displayTechnology}.`,
        data: experience,
    };
}

function getDeterministicAnswer(
    intentResult
) {
    if (!intentResult) {
        return null;
    }

    switch (intentResult.intent) {
        case INTENTS.EXPERIENCE:
            return buildExperienceAnswer();

        case INTENTS.TECHNOLOGY_EXPERIENCE:
            return buildTechnologyExperienceAnswer(
                intentResult.technology
            );

        default:
            return null;
    }
}

module.exports = {
    getDeterministicAnswer,
    formatTechnologyName,
};
