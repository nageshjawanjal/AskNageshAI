const { getSection } = require("./resumeData");

function getProjects() {
    const projectsSection = getSection(
        "AI Application Development & Integration"
    );

    if (!projectsSection) {
        throw new Error(
            "AI Application Development & Integration section not found."
        );
    }

    return {
        heading: projectsSection.heading,
        content: projectsSection.content,
        projects: projectsSection.subsections.map(
            (project) => ({
                name: project.heading,
                content: project.content,
                subsections:
                    project.subsections.map(
                        (subsection) => ({
                            heading:
                                subsection.heading,
                            content:
                                subsection.content,
                        })
                    ),
            })
        ),
    };
}

module.exports = {
    getProjects,
};
