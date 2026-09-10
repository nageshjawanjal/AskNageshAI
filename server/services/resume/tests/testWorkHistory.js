const {
    getWorkHistory,
} = require("../workHistory");

try {
    const workHistory =
        getWorkHistory();

    console.log(
        "\n✅ Work history service working\n"
    );

    workHistory.forEach(
        (entry, index) => {
            console.log(
                `${index + 1}. ${entry.company}`
            );

            console.log(
                `   Role: ${entry.role}`
            );

            console.log(
                `   Location: ${entry.location}`
            );

            console.log(
                `   Period: ${entry.period}`
            );

            if (entry.project) {
                console.log(
                    `   Project: ${entry.project}`
                );
            }

            if (
                entry.roleOnProject
            ) {
                console.log(
                    `   Role on Project: ${entry.roleOnProject}`
                );
            }

            console.log(
                `   Technologies: ${entry.technologies.join(", ")}`
            );

            console.log("");
        }
    );

    console.log(
        "Total companies:",
        workHistory.length
    );
} catch (error) {
    console.error(
        "\n❌ Work history service failed:"
    );

    console.error(error);
    process.exit(1);
}
