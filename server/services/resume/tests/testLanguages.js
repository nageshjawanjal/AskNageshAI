const {
    getLanguages,
} = require("../languages");

try {
    const languages =
        getLanguages();

    console.log(
        "\n✅ Languages service working\n"
    );

    console.log(
        "Section:",
        languages.heading
    );

    console.log(
        "Content:\n",
        languages.content
    );

    languages.subsections.forEach(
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
        "\n❌ Languages service failed:"
    );

    console.error(error);
    process.exit(1);
}
