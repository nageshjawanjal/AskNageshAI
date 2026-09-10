const { getSection } = require("./resumeData");

function getField(content, field) {
    const match = content.match(
        new RegExp(
            `-\\s*\\*\\*${field}:\\*\\*\\s*(.+)`,
            "i"
        )
    );

    return match
        ? match[1].trim()
        : "";
}

function getResponsibilities(company) {
    const subsection =
        (company.subsections || []).find(
            (item) =>
                item.heading &&
                item.heading
                    .trim()
                    .toLowerCase() ===
                    "responsibilities and contributions"
        );

    if (
        !subsection ||
        !subsection.content
    ) {
        return [];
    }

    return subsection.content
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) =>
            /^[-*]\s+/.test(line)
        )
        .map((line) =>
            line
                .replace(/^[-*]\s+/, "")
                .trim()
        )
        .filter(Boolean);
}

function getWorkHistory() {
    const experienceSection =
        getSection(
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

            const project =
                getField(
                    content,
                    "Project"
                ) ||
                getField(
                    content,
                    "Client Project"
                );

            return {
                company:
                    company.heading,
                role:
                    getField(
                        content,
                        "Role"
                    ),
                location:
                    getField(
                        content,
                        "Location"
                    ),
                period:
                    getField(
                        content,
                        "Period"
                    ),
                project,
                roleOnProject:
                    getField(
                        content,
                        "Role on Project"
                    ),
                teamSize:
                    getField(
                        content,
                        "Team Size"
                    ),
                domain:
                    getField(
                        content,
                        "Domain"
                    ),
                technologies:
                    getField(
                        content,
                        "Technologies"
                    )
                        .split(",")
                        .map(
                            (technology) =>
                                technology.trim()
                        )
                        .filter(Boolean),
                responsibilities:
                    getResponsibilities(
                        company
                    ),
            };
        }
    );
}

function normalizeLocation(value) {
    return String(value || "")
        .toLowerCase()
        .replace(
            /\\([^)]*\\)/g,
            " "
        )
        .replace(/\s+/g, " ")
        .trim();
}

function getWorkHistoryByLocation(
    location
) {
    const target =
        normalizeLocation(location);

    if (!target) {
        return [];
    }

    return getWorkHistory().filter(
        (entry) =>
            normalizeLocation(
                entry.location
            ).includes(target)
    );
}

module.exports = {
    getWorkHistory,
    getWorkHistoryByLocation,
    normalizeLocation,
};
