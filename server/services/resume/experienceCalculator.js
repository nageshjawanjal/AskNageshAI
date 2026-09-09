function getEndDate(endDate) {
    if (endDate === "Present") {
        const now = new Date();

        return {
            year: now.getFullYear(),
            month: now.getMonth() + 1,
        };
    }

    return endDate;
}

function calculateMonthsBetween(startDate, endDate) {
    const end = getEndDate(endDate);

    return (
        (end.year - startDate.year) * 12 +
        (end.month - startDate.month)
    );
}

function calculateExperience(experienceEntries) {
    if (!Array.isArray(experienceEntries)) {
        throw new Error(
            "Experience entries must be an array."
        );
    }

    const roles = experienceEntries.map((entry) => {
        const durationMonths =
            calculateMonthsBetween(
                entry.startDate,
                entry.endDate
            );

        return {
            ...entry,
            durationMonths: Math.max(
                durationMonths,
                0
            ),
        };
    });

    const totalMonths = roles.reduce(
        (total, role) =>
            total + role.durationMonths,
        0
    );

    const totalYears = totalMonths / 12;

    return {
        roles,
        totalMonths,
        totalYears,
        display:
            totalYears >= 1
                ? `${Math.floor(totalYears)}+ years`
                : `${totalMonths} months`,
    };
}

module.exports = {
    calculateMonthsBetween,
    calculateExperience,
};
