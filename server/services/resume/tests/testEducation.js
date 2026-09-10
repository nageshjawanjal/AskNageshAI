const {
    getEducation,
} = require("../education");

try {
    const education =
        getEducation();

    console.log(
        "\n✅ Education service working\n"
    );

    console.log(
        "Section:",
        education.heading
    );

    console.log(
        "Content:\n",
        education.content
    );

    education.subsections.forEach(
        (entry, index) => {
            console.log(
                `\n${index + 1}. ${entry.heading}`
            );

            if (entry.content) {
                console.log(
                    entry.content
                );
            }
        }
    );
} catch (error) {
    console.error(
        "\n❌ Education service failed:"
    );

    console.error(error);
    process.exit(1);
}
