const fs = require("fs");
const path = require("path");

const sectionRules = require("./sectionRules");

function retrieveContext(query) {
    const filePath = path.join(
        __dirname,
        "../../data/resume.md"
    );

    const resume = fs.readFileSync(filePath, "utf-8");

    const normalizedQuery = query.toLowerCase();

    const sections = resume
        .split(/\n(?=\*\*## |## )/)
        .map((section) => section.trim())
        .filter(Boolean);

    const scoredSections = sections.map((section) => {
        const lowerSection = section.toLowerCase();

        const headingMatch = lowerSection.match(
            /(?:\*\*)?##\s+(.+?)(?:\*\*)?(?:\n|$)/
        );

        const heading = headingMatch
            ? headingMatch[1].trim()
            : "";

        let score = 0;

        for (const rule of Object.values(sectionRules)) {
            const queryMatchesRule = rule.keywords.some((keyword) =>
                normalizedQuery.includes(keyword)
            );

            if (!queryMatchesRule) {
                continue;
            }

            if (
                rule.headings.some((headingKeyword) =>
                    heading.includes(headingKeyword)
                )
            ) {
                score += 10;
            }

            for (const keyword of rule.keywords) {
                if (
                    normalizedQuery.includes(keyword) &&
                    lowerSection.includes(keyword)
                ) {
                    score += 1;
                }
            }
        }

        return {
            section,
            score,
        };
    });

    const relevantSections = scoredSections
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

    if (relevantSections.length > 0) {
        return relevantSections
            .map((item) => item.section)
            .join("\n\n");
    }

    return resume;
}

module.exports = retrieveContext;