const {
    getSkills,
} = require("../skills");

try {
    const skills = getSkills();

    console.log(
        "\n✅ Skills service working\n"
    );

    console.log(
        "Section:",
        skills.heading
    );

    console.log(
        "Content:\n",
        skills.content
    );

    console.log(
        "\nSubsections:",
        skills.subsections.length
    );
} catch (error) {
    console.error(
        "\n❌ Skills service failed:"
    );

    console.error(error);
    process.exit(1);
}
