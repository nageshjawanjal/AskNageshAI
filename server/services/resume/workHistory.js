const { getSection } = require("./resumeData");

function getWorkHistory() {
    const experienceSection = getSection(
        "Professional Experience"
    );

    if (!experienceSection) {
        throw new Error(
            "Professional Experience section not found."
        );
    }

    return experienceSection.subsections.map(
        (company) => {
            const content =
                company.content || "";

            const getField = (field) => {
                const match = content.match(
                    new RegExp(
                        `-\\s*\\*\\*${field}:\\*\\*\\s*(.+)`,
                        "i"
                    )
                );

                return match
                    ? match[1].trim()
                    : "";
            };

            return {
                company: company.heading,
                role: getField("Role"),
                location: getField("Location"),
                period: getField("Period"),
                project:
                    getField("Project"),
                roleOnProject:
                    getField("Role on Project"),
                technologies:
                    getField("Technologies")
                        .split(",")
                        .map(
                            (technology) =>
                                technology.trim()
                        )
                        .filter(Boolean),
            };
        }
    );
}

module.exports = {
    getWorkHistory,
};
