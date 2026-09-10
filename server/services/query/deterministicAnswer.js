const {
    getProfessionalExperience,
} = require("../resume/resumeExperience");

const {
    parseExperiencePeriod,
} = require("../resume/experienceDateParser");

const {
    calculateExperience,
} = require("../resume/experienceCalculator");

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
    getCompanyExperience,
} = require("../resume/companyExperience");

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

function buildExperienceAnswer(unit = "years") {
    const experience =
        getProfessionalExperience();

    const answer =
        unit === "months"
            ? `Nagesh has approximately ${experience.totalMonths} months of professional software engineering experience.`
            : `Nagesh has ${experience.display} of professional software engineering experience.`;

    return {
        answer,
        data: experience,
    };
}

function getCompanyEntry(companyName) {
    const workHistory = getWorkHistory();

    return workHistory.find(
        (item) =>
            item.company.toLowerCase() ===
            companyName.toLowerCase()
    );
}

function buildCompanyExperienceAnswer(
    companyName,
    technology,
    unit = "years"
) {
    if (technology) {
        const {
            getCompanyTechnologyExperience,
        } = require("../resume/technologyExperience");

        const experience =
            getCompanyTechnologyExperience(
                companyName,
                technology
            );

        const displayTechnology =
            formatTechnologyName(
                experience.technology
            );

        if (!experience.found) {
            return {
                answer:
                    `Nagesh's resume does not list professional experience with ${displayTechnology} at ${companyName}.`,
                data: experience,
            };
        }

        const answer =
            unit === "months"
                ? `Nagesh has approximately ${experience.totalMonths} months of professional experience with ${displayTechnology} at ${companyName}.`
                : `Nagesh has approximately ${experience.totalYears.toFixed(1)} years of professional experience with ${displayTechnology} at ${companyName}.`;

        return {
            answer,
            data: experience,
        };
    }

    const entry =
        getCompanyEntry(companyName);

    if (!entry) {
        return {
            answer: `Nagesh's resume does not contain professional experience at ${companyName}.`,
            data: null,
        };
    }

    const period =
        parseExperiencePeriod(entry.period);

    if (!period) {
        return {
            answer:
                `Nagesh's resume contains ${entry.company}, but its employment period could not be calculated safely.`,
            data: entry,
        };
    }

    const experience =
        calculateExperience([
            {
                company: entry.company,
                ...period,
            },
        ]);

    const answer =
        unit === "months"
            ? `Nagesh has approximately ${experience.totalMonths} months of professional experience at ${entry.company}.`
            : `Nagesh has approximately ${experience.totalYears.toFixed(1)} years of professional experience at ${entry.company}.`;

    return {
        answer,
        data: {
            company: entry.company,
            role: entry.role,
            location: entry.location,
            period: entry.period,
            project: entry.project,
            roleOnProject: entry.roleOnProject,
            technologies: entry.technologies,
            durationMonths:
                experience.totalMonths,
            totalYears:
                experience.totalYears,
        },
    };
}

function buildCompanyRoleAnswer(companyName) {
    const entry =
        getCompanyEntry(companyName);

    if (!entry) {
        return {
            answer: `Nagesh's resume does not contain professional experience at ${companyName}.`,
            data: null,
        };
    }

    return {
        answer: entry.role
            ? `Nagesh's role at ${entry.company} was ${entry.role}.`
            : `Nagesh's resume does not specify a role at ${entry.company}.`,
        data: entry,
    };
}

function buildCompanyRoleOnProjectAnswer(companyName) {
    const entry =
        getCompanyEntry(companyName);

    if (!entry) {
        return {
            answer: `Nagesh's resume does not contain professional experience at ${companyName}.`,
            data: null,
        };
    }

    return {
        answer: entry.roleOnProject
            ? `Nagesh's role on the project at ${entry.company} was ${entry.roleOnProject}.`
            : `Nagesh's resume does not specify a role on the project at ${entry.company}.`,
        data: entry,
    };
}

function buildCompanyLocationAnswer(companyName) {
    const entry =
        getCompanyEntry(companyName);

    if (!entry) {
        return {
            answer: `Nagesh's resume does not contain professional experience at ${companyName}.`,
            data: null,
        };
    }

    return {
        answer: entry.location
            ? `Nagesh was based in ${entry.location} while working at ${entry.company}.`
            : `Nagesh's resume does not specify a location for ${entry.company}.`,
        data: entry,
    };
}

function buildCompanyPeriodAnswer(companyName) {
    const entry =
        getCompanyEntry(companyName);

    if (!entry) {
        return {
            answer: `Nagesh's resume does not contain professional experience at ${companyName}.`,
            data: null,
        };
    }

    return {
        answer: entry.period
            ? `Nagesh worked at ${entry.company} during ${entry.period}.`
            : `Nagesh's resume does not specify an employment period for ${entry.company}.`,
        data: entry,
    };
}

function buildCompanyProjectAnswer(companyName) {
    const entry =
        getCompanyEntry(companyName);

    if (!entry) {
        return {
            answer: `Nagesh's resume does not contain professional experience at ${companyName}.`,
            data: null,
        };
    }

    return {
        answer: entry.project
            ? `Nagesh worked on the ${entry.project} project at ${entry.company}.`
            : `Nagesh's resume does not specify a project for ${entry.company}.`,
        data: entry,
    };
}

function buildCompanyTechnologiesAnswer(companyName) {
    const entry =
        getCompanyEntry(companyName);

    if (!entry) {
        return {
            answer: `Nagesh's resume does not contain professional experience at ${companyName}.`,
            data: null,
        };
    }

    const technologies =
        Array.isArray(entry.technologies)
            ? entry.technologies
            : [];

    return {
        answer:
            technologies.length > 0
                ? `Nagesh used the following technologies at ${entry.company}: ${technologies.join(", ")}.`
                : `Nagesh's resume does not specify technologies for ${entry.company}.`,
        data: entry,
    };
}


function buildTechnologyExperienceAnswer(
    technology,
    unit = "years"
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

    const answer =
        unit === "months"
            ? `Nagesh has approximately ${experience.totalMonths} months of professional experience with ${displayTechnology}.`
            : `Nagesh has approximately ${experience.totalYears.toFixed(1)} years of professional experience with ${displayTechnology}.`;

    return {
        answer,
        data: experience,
    };
}

function buildCompanyResponsibilitiesAnswer(companyName) {
    const entry = getCompanyEntry(companyName);

    if (!entry) {
        return {
            answer: `Nagesh's resume does not contain professional experience at ${companyName}.`,
            data: null,
        };
    }

    const responsibilities = Array.isArray(
        entry.responsibilities
    )
        ? entry.responsibilities
        : [];

    if (responsibilities.length === 0) {
        return {
            answer: `Nagesh's resume does not specify responsibilities or contributions for ${entry.company}.`,
            data: entry,
        };
    }

    return {
        answer:
            `Nagesh's responsibilities and contributions at ${entry.company} include:\n\n` +
            responsibilities
                .map((item) => `- ${item}`)
                .join("\n"),
        data: entry,
    };
}

function buildWorkHistoryLocationAnswer(location) {
    const {
        getWorkHistoryByLocation,
    } = require("../resume/workHistory");

    const entries =
        getWorkHistoryByLocation(
            location
        );

    if (entries.length === 0) {
        return {
            answer: `Nagesh's resume does not list professional work experience in ${location}.`,
            data: [],
        };
    }

    const companies =
        entries
            .map((entry) => entry.company)
            .join(", ");

    return {
        answer:
            `Nagesh worked at ${companies} in ${location}.`,
        data: entries,
    };
}

function buildLongestCompanyAnswer() {
    const workHistory =
        getWorkHistory();

    const entries =
        workHistory
            .map((entry) => {
                const period =
                    parseExperiencePeriod(
                        entry.period
                    );

                if (!period) {
                    return null;
                }

                const experience =
                    calculateExperience([
                        {
                            company:
                                entry.company,
                            ...period,
                        },
                    ]);

                return {
                    ...entry,
                    durationMonths:
                        experience.totalMonths,
                };
            })
            .filter(Boolean)
            .sort(
                (a, b) =>
                    b.durationMonths -
                    a.durationMonths
            );

    if (entries.length === 0) {
        return {
            answer:
                "Nagesh's resume does not contain enough employment-period information to determine the longest tenure.",
            data: [],
        };
    }

    const longest =
        entries[0];

    return {
        answer:
            `Nagesh has spent the longest time at ${longest.company}, for approximately ${(longest.durationMonths / 12).toFixed(1)} years.`,
        data: longest,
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
            return buildExperienceAnswer(
                intentResult.unit
            );

        case INTENTS.COMPANY_EXPERIENCE:
            return buildCompanyExperienceAnswer(
                intentResult.company,
                intentResult.technology,
                intentResult.unit
            );

        case INTENTS.COMPANY_ROLE:
            return buildCompanyRoleAnswer(
                intentResult.company
            );

        case INTENTS.COMPANY_LOCATION:
            return buildCompanyLocationAnswer(
                intentResult.company
            );

        case INTENTS.COMPANY_PERIOD:
            return buildCompanyPeriodAnswer(
                intentResult.company
            );

        case INTENTS.COMPANY_PROJECT:
            return buildCompanyProjectAnswer(
                intentResult.company
            );

        case INTENTS.COMPANY_ROLE_ON_PROJECT:
            return buildCompanyRoleOnProjectAnswer(
                intentResult.company
            );

        case INTENTS.COMPANY_RESPONSIBILITIES:
            return buildCompanyResponsibilitiesAnswer(
                intentResult.company
            );

        case INTENTS.COMPANY_TECHNOLOGIES:
            return buildCompanyTechnologiesAnswer(
                intentResult.company
            );

        case INTENTS.TECHNOLOGY_EXPERIENCE:
            return buildTechnologyExperienceAnswer(
                intentResult.technology,
                intentResult.unit
            );

        case INTENTS.WORK_HISTORY:
            return buildWorkHistoryAnswer();

        case INTENTS.WORK_HISTORY_LOCATION:
            return buildWorkHistoryLocationAnswer(
                intentResult.location
            );

        case INTENTS.LONGEST_COMPANY:
            return buildLongestCompanyAnswer();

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
