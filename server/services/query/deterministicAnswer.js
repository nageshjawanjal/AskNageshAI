const {
    getProfessionalExperience,
} = require("../resume/resumeExperience");

const {
    getTechnologyExperience,
} = require("../resume/technologyExperience");

const {
    getWorkHistory,
} = require("../resume/workHistory");

const {
    getSkills,
} = require("../resume/skills");

const {
    getEducation,
} = require("../resume/education");

const {
    getLanguages,
} = require("../resume/languages");

const {
    getProjects,
} = require("../resume/projects");

const {
    INTENTS,
} = require("./queryIntent");

function formatTechnologyName(
    technology
) {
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

function buildWorkHistoryAnswer() {
    const workHistory =
        getWorkHistory();

    const companies =
        workHistory
            .map(
                (entry) =>
                    entry.company
            )
            .join(", ");

    return {
        answer:
            workHistory.length > 0
                ? `Nagesh has worked at ${companies}.`
                : "Nagesh's resume does not contain any professional work history.",
        data: workHistory,
    };
}

function buildSkillsAnswer() {
    const skills = getSkills();

    const categories =
        skills.subsections
            .map((subsection) => {
                const heading =
                    subsection.heading;

                const content =
                    subsection.content;

                if (!content) {
                    return heading;
                }

                return `${heading}:\n${content}`;
            })
            .filter(Boolean);

    const answer =
        categories.length > 0
            ? `Nagesh's technical skills include:\n\n${categories.join("\n\n")}`
            : skills.content ||
              "Nagesh's resume does not contain technical skills information.";

    return {
        answer,
        data: skills,
    };
}

function buildEducationAnswer() {
    const education =
        getEducation();

    const entries =
        education.subsections
            .map((entry) => {
                if (!entry.heading) {
                    return entry.content;
                }

                return `${entry.heading}\n${entry.content}`.trim();
            })
            .filter(Boolean);

    const answer =
        entries.length > 0
            ? `Nagesh's educational background includes:\n\n${entries.join("\n\n")}`
            : education.content ||
              "Nagesh's resume does not contain education information.";

    return {
        answer,
        data: education,
    };
}

function buildLanguagesAnswer() {
    const languages =
        getLanguages();

    const answer =
        languages.content ||
        languages.subsections
            .map(
                (entry) =>
                    entry.content
            )
            .filter(Boolean)
            .join("\n\n") ||
        "Nagesh's resume does not contain language information.";

    return {
        answer,
        data: languages,
    };
}

function buildProjectsAnswer() {
    const projects =
        getProjects();

    const projectNames =
        projects.projects
            .map(
                (project) =>
                    project.name
            )
            .filter(Boolean);

    if (projectNames.length === 0) {
        return {
            answer:
                projects.content ||
                "Nagesh's resume does not contain project information.",
            data: projects,
        };
    }

    return {
        answer: `Nagesh has experience working on projects including ${projectNames.join(", ")}.`,
        data: projects,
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

        case INTENTS.WORK_HISTORY:
            return buildWorkHistoryAnswer();

        case INTENTS.SKILLS:
            return buildSkillsAnswer();

        case INTENTS.EDUCATION:
            return buildEducationAnswer();

        case INTENTS.LANGUAGES:
            return buildLanguagesAnswer();

        case INTENTS.PROJECTS:
            return buildProjectsAnswer();

        default:
            return null;
    }
}

module.exports = {
    getDeterministicAnswer,
    formatTechnologyName,
};
