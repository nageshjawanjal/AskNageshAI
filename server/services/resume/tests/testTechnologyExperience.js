const {
    getTechnologyExperience,
} = require("../technologyExperience");

const technologies = [
    "React",
    "JavaScript",
    "GraphQL",
    "Firebase",
    "Node.js",
];

try {
    console.log(
        "\n✅ Technology experience test started\n"
    );

    technologies.forEach((technology) => {
        const result =
            getTechnologyExperience(
                technology
            );

        console.log(
            `${technology}:`
        );

        console.log(
            `   Found: ${result.found}`
        );

        console.log(
            `   Total months: ${result.totalMonths}`
        );

        console.log(
            `   Total years: ${result.totalYears.toFixed(2)}`
        );

        console.log(
            `   Display: ${result.display}`
        );

        console.log(
            `   Roles: ${result.roles.length}`
        );

        console.log("");
    });
} catch (error) {
    console.error(
        "\n❌ Technology experience test failed:"
    );

    console.error(error);
    process.exit(1);
}
