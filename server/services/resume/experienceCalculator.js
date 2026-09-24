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

function formatDuration(totalMonths) {
    const months = Math.max(
        0,
        Number(totalMonths) || 0
    );

    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;

    const parts = [];

    if (years > 0) {
        parts.push(
            `${years} ${years === 1 ? "year" : "years"}`
        );
    }

    if (remainingMonths > 0) {
        parts.push(
            `${remainingMonths} ${
                remainingMonths === 1
                    ? "month"
                    : "months"
            }`
        );
    }

    return parts.length > 0
        ? parts.join(" ")
        : "0 months";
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
            formatDuration(totalMonths),
    };
}

module.exports = {
    calculateMonthsBetween,
    calculateExperience,
    formatDuration,
};
