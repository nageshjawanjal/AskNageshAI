const { getWorkHistory } = require("./workHistory");
const { parseExperiencePeriod } = require("./experienceDateParser");
const { calculateExperience } = require("./experienceCalculator");

const COMPANY_ALIASES = {
    "Sutherland Global Services": [
        "sutherland",
        "sutherland global services",
    ],
    "Cook My Grub": [
        "cook my grub",
        "cook mygrub",
    ],
    "Tridat Technologies": [
        "tridat",
        "tridat technologies",
    ],
    "Masstech Business Solution": [
        "masstech",
        "masstech business solution",
    ],
    "Sodhani Infotech": [
        "sodhani",
        "sodhani infotech",
    ],
};

function normalizeCompany(value) {
    return value
        .trim()
        .toLowerCase()
        .replace(/[.,!?]/g, "")
        .replace(/\s+/g, " ");
}

function getCompanyAliases(company) {
    return COMPANY_ALIASES[company] || [company];
}

function findCompanyInQuestion(question) {
    const normalizedQuestion = normalizeCompany(question);
    const companies = getWorkHistory();

    const matches = companies
        .map((entry) => {
            const aliases = getCompanyAliases(entry.company);

            const matchedAlias = aliases
                .sort((a, b) => b.length - a.length)
                .find((alias) =>
                    normalizedQuestion.includes(
                        normalizeCompany(alias)
                    )
                );

            if (!matchedAlias) {
                return null;
            }

            return {
                company: entry.company,
                alias: matchedAlias,
            };
        })
        .filter(Boolean);

    return matches.length > 0 ? matches[0] : null;
}

function getCompanyExperience(companyName) {
    const workHistory = getWorkHistory();

    const entry = workHistory.find(
        (item) =>
            normalizeCompany(item.company) ===
            normalizeCompany(companyName)
    );

    if (!entry) {
        return {
            found: false,
            company: companyName,
        };
    }

    const period = parseExperiencePeriod(entry.period);

    if (!period) {
        return {
            found: false,
            company: entry.company,
            role: entry.role,
            period: entry.period,
        };
    }

    const experience = calculateExperience([
        {
            company: entry.company,
            ...period,
        },
    ]);

    return {
        found: true,
        company: entry.company,
        role: entry.role,
        location: entry.location,
        period: entry.period,
        project: entry.project,
        roleOnProject: entry.roleOnProject,
        technologies: entry.technologies,
        startDate: period.startDate,
        endDate: period.endDate,
        durationMonths: experience.roles[0].durationMonths,
        totalMonths: experience.totalMonths,
        totalYears: experience.totalYears,
        display: experience.display,
    };
}

module.exports = {
    COMPANY_ALIASES,
    normalizeCompany,
    findCompanyInQuestion,
    getCompanyExperience,
};
