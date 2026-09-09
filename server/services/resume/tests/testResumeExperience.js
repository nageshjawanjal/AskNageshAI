const {
    getProfessionalExperience,
} = require("../resumeExperience");

try {
    const experience =
        getProfessionalExperience();

    console.log(
        "\n✅ Resume experience service working\n"
    );

    console.log(
        "Total months:",
        experience.totalMonths
    );

    console.log(
        "Total years:",
        experience.totalYears.toFixed(2)
    );

    console.log(
        "Display:",
        experience.display
    );

    console.log("\nRoles:");

    experience.roles.forEach((role) => {
        console.log(
            `${role.company}: ${role.durationMonths} months`
        );
    });
} catch (error) {
    console.error(
        "\n❌ Resume experience service failed:"
    );

    console.error(error);
    process.exit(1);
}
