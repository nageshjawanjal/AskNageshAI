const {
    getCanonicalTechnology,
    getTechnologyAliases,
} = require("../technologyAliases");

const tests = [
    "React",
    "ReactJS",
    "React.js",
    "JS",
    "JavaScript",
    "Node",
    "NodeJS",
    "Node.js",
    "GraphQL",
    "Firebase",
];

try {
    console.log(
        "\n✅ Technology alias test started\n"
    );

    tests.forEach((technology) => {
        const canonical =
            getCanonicalTechnology(
                technology
            );

        const aliases =
            getTechnologyAliases(
                technology
            );

        console.log(
            `${technology} → ${canonical}`
        );

        console.log(
            `   Aliases: ${aliases.join(", ")}`
        );
    });

    console.log(
        "\n✅ Technology alias test completed successfully"
    );
} catch (error) {
    console.error(
        "\n❌ Technology alias test failed:"
    );

    console.error(error);
    process.exit(1);
}
