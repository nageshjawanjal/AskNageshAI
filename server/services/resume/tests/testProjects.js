const {
    getProjects,
} = require("../projects");

try {
    const projects =
        getProjects();

    console.log(
        "\n✅ Projects service working\n"
    );

    console.log(
        "Section:",
        projects.heading
    );

    console.log(
        "Projects found:",
        projects.projects.length
    );

    projects.projects.forEach(
        (project, index) => {
            console.log(
                `\n${index + 1}. ${project.name}`
            );

            if (project.content) {
                console.log(
                    project.content
                );
            }

            project.subsections.forEach(
                (subsection) => {
                    console.log(
                        `   ${subsection.heading}`
                    );

                    if (
                        subsection.content
                    ) {
                        console.log(
                            `   ${subsection.content}`
                        );
                    }
                }
            );
        }
    );
} catch (error) {
    console.error(
        "\n❌ Projects service failed:"
    );

    console.error(error);
    process.exit(1);
}
