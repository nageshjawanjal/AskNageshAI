const MONTHS = {
    january: 1,
    february: 2,
    march: 3,
    april: 4,
    may: 5,
    june: 6,
    july: 7,
    august: 8,
    september: 9,
    october: 10,
    november: 11,
    december: 12,
};

function parseMonthYear(value) {
    const match = value
        .trim()
        .match(/^([A-Za-z]+)\s+(\d{4})$/);

    if (!match) {
        throw new Error(
            `Invalid month/year value: "${value}"`
        );
    }

    const monthName = match[1].toLowerCase();
    const year = Number(match[2]);

    if (!(monthName in MONTHS)) {
        throw new Error(
            `Invalid month name: "${match[1]}"`
        );
    }

    return {
        year,
        month: MONTHS[monthName],
    };
}

function parseExperiencePeriod(period) {
    if (!period || typeof period !== "string") {
        return null;
    }

    const match = period
        .trim()
        .match(
            /^([A-Za-z]+\s+\d{4})\s*[–-]\s*(Present|[A-Za-z]+\s+\d{4})$/i
        );

    if (!match) {
        return null;
    }

    const startDate = parseMonthYear(match[1]);

    const endValue = match[2].trim();

    const endDate =
        endValue.toLowerCase() === "present"
            ? "Present"
            : parseMonthYear(endValue);

    return {
        startDate,
        endDate,
    };
}

function extractExperienceDates(experienceSection) {
    if (
        !experienceSection ||
        !Array.isArray(experienceSection.subsections)
    ) {
        return [];
    }

    return experienceSection.subsections
        .map((company) => {
            const content = company.content || "";

            const periodMatch = content.match(
                /-\s*\*\*Period:\*\*\s*([A-Za-z]+\s+\d{4}\s*[–-]\s*(?:Present|[A-Za-z]+\s+\d{4}))/i
            );

            if (!periodMatch) {
                return null;
            }

            const period =
                parseExperiencePeriod(
                    periodMatch[1]
                );

            if (!period) {
                return null;
            }

            return {
                company: company.heading,
                ...period,
            };
        })
        .filter(Boolean);
}

module.exports = {
    parseMonthYear,
    parseExperiencePeriod,
    extractExperienceDates,
};
