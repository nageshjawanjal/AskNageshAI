const fs = require("fs");
const path = require("path");

const sectionRules = require("./sectionRules");

const {
    buildCalculatedFacts,
} = require("../resume/factualContext");

const RESUME_PATH = path.join(
    __dirname,
    "../../data/resume.md"
);

const MAX_SECTION_RESULTS = 2;
const MAX_SUBSECTION_RESULTS = 3;

const KNOWN_ENTITIES = [
    "sutherland global services",
    "cook my grub",
    "tridat technologies",
    "masstech business solution",
    "sodhani infotech",
    "ask nagesh ai",
    "professional experience",
    "technical skills",
    "education",
    "languages",
    "ai experience",
    "ai application development & integration",
    "react",
    "reactjs",
    "javascript",
    "typescript",
    "graphql",
    "node.js",
    "firebase",
    "azure devops",
    "azure pipelines",
];

function normalizeText(value) {
    return value
        .toLowerCase()
        .replace(/[^\w\s.-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function extractHeading(section) {
    const headingMatch = section.match(
        /(?:\*\*)?#{1,2}\s+(.+?)(?:\*\*)?(?:\n|$)/
    );

    return headingMatch
        ? headingMatch[1].trim()
        : "";
}

function splitSections(resume) {
    return resume
        .split(/\n(?=\*\*## |## )/)
        .map((section) => section.trim())
        .filter(Boolean);
}

function splitSubsections(section) {
    return section
        .split(/\n(?=\*\*### |### )/)
        .map((subsection) => subsection.trim())
        .filter(Boolean);
}

function detectEntities(query) {
    const normalizedQuery =
        normalizeText(query);

    return KNOWN_ENTITIES.filter(
        (entity) =>
            normalizedQuery.includes(
                normalizeText(entity)
            )
    );
}

function scoreSection(
    query,
    section,
    detectedEntities
) {
    const normalizedQuery =
        normalizeText(query);

    const lowerSection =
        normalizeText(section);

    const heading =
        normalizeText(
            extractHeading(section)
        );

    let score = 0;

    for (const rule of Object.values(
        sectionRules
    )) {
        const matchingQueryKeywords =
            rule.keywords.filter(
                (keyword) =>
                    normalizedQuery.includes(
                        normalizeText(keyword)
                    )
            );

        if (
            matchingQueryKeywords.length ===
            0
        ) {
            continue;
        }

        const headingMatches =
            rule.headings.some(
                (headingKeyword) =>
                    heading.includes(
                        normalizeText(
                            headingKeyword
                        )
                    )
            );

        if (headingMatches) {
            score += 10;
        }

        for (const keyword of matchingQueryKeywords) {
            if (
                lowerSection.includes(
                    normalizeText(keyword)
                )
            ) {
                score += 2;
            }
        }
    }

    for (const entity of detectedEntities) {
        const normalizedEntity =
            normalizeText(entity);

        if (
            heading.includes(
                normalizedEntity
            )
        ) {
            score += 100;
        } else if (
            lowerSection.includes(
                normalizedEntity
            )
        ) {
            score += 20;
        }
    }

    const queryTerms =
        normalizedQuery
            .split(/\s+/)
            .filter(
                (term) =>
                    term.length >= 3
            );

    const uniqueQueryTerms = [
        ...new Set(queryTerms),
    ];

    for (const term of uniqueQueryTerms) {
        if (
            lowerSection.includes(term)
        ) {
            score += 1;
        }
    }

    return score;
}

function scoreSubsection(
    query,
    subsection,
    detectedEntities
) {
    const normalizedQuery =
        normalizeText(query);

    const normalizedSubsection =
        normalizeText(subsection);

    const heading =
        normalizeText(
            extractHeading(subsection)
        );

    let score = 0;

    for (const entity of detectedEntities) {
        const normalizedEntity =
            normalizeText(entity);

        if (
            heading.includes(
                normalizedEntity
            )
        ) {
            score += 100;
        } else if (
            normalizedSubsection.includes(
                normalizedEntity
            )
        ) {
            score += 25;
        }
    }

    const queryTerms =
        normalizedQuery
            .split(/\s+/)
            .filter(
                (term) =>
                    term.length >= 3
            );

    const uniqueQueryTerms = [
        ...new Set(queryTerms),
    ];

    for (const term of uniqueQueryTerms) {
        if (
            normalizedSubsection.includes(
                term
            )
        ) {
            score += 2;
        }
    }

    return score;
}

function getStrongHeadingMatch(
    query,
    section
) {
    const normalizedQuery =
        normalizeText(query);

    const heading =
        normalizeText(
            extractHeading(section)
        );

    if (!heading) {
        return false;
    }

    for (const rule of Object.values(
        sectionRules
    )) {
        const queryMatchesRule =
            rule.keywords.some(
                (keyword) =>
                    normalizedQuery.includes(
                        normalizeText(keyword)
                    )
            );

        if (!queryMatchesRule) {
            continue;
        }

        const headingMatchesRule =
            rule.headings.some(
                (headingKeyword) =>
                    heading.includes(
                        normalizeText(
                            headingKeyword
                        )
                    )
            );

        if (headingMatchesRule) {
            return true;
        }
    }

    return false;
}

function retrieveContext(query) {
    if (
        !query ||
        typeof query !== "string"
    ) {
        return fs.readFileSync(
            RESUME_PATH,
            "utf-8"
        );
    }

    const resume =
        fs.readFileSync(
            RESUME_PATH,
            "utf-8"
        );

    const sections =
        splitSections(resume);

    const detectedEntities =
        detectEntities(query);

    const scoredSections =
        sections
            .map((section) => ({
                section,
                heading:
                    extractHeading(section),
                score:
                    scoreSection(
                        query,
                        section,
                        detectedEntities
                    ),
            }))
            .filter(
                (item) =>
                    item.score > 0
            )
            .sort(
                (a, b) =>
                    b.score - a.score
            );

    if (
        scoredSections.length === 0
    ) {
        const calculatedFacts =
            buildCalculatedFacts(query);

        return calculatedFacts
            ? `CALCULATED FACTS (authoritative for durations and counts):\n${calculatedFacts}`
            : resume;
    }

    const topSections =
        scoredSections.slice(
            0,
            MAX_SECTION_RESULTS
        );

    const contexts = [];

    for (const item of topSections) {
        /*
         * If the section heading itself is
         * a strong match, preserve the whole
         * section. This is important for
         * compact sections such as Education
         * and Languages where the useful data
         * lives directly inside subsections.
         */
        if (
            getStrongHeadingMatch(
                query,
                item.section
            )
        ) {
            contexts.push(
                item.section
            );

            continue;
        }

        const subsections =
            splitSubsections(
                item.section
            );

        if (
            subsections.length <= 1
        ) {
            contexts.push(
                item.section
            );

            continue;
        }

        const scoredSubsections =
            subsections
                .map(
                    (subsection) => ({
                        subsection,
                        score:
                            scoreSubsection(
                                query,
                                subsection,
                                detectedEntities
                            ),
                    })
                )
                .sort(
                    (a, b) =>
                        b.score - a.score
                );

        const relevantSubsections =
            scoredSubsections
                .filter(
                    (subsection) =>
                        subsection.score >
                        0
                )
                .slice(
                    0,
                    MAX_SUBSECTION_RESULTS
                );

        if (
            relevantSubsections.length ===
            0
        ) {
            contexts.push(
                item.section
            );
        } else {
            const sectionHeading =
                item.heading
                    ? `## ${item.heading}`
                    : "";

            contexts.push(
                [
                    sectionHeading,
                    ...relevantSubsections.map(
                        (entry) =>
                            entry.subsection
                    ),
                ]
                    .filter(Boolean)
                    .join("\n\n")
            );
        }
    }

    const context =
        contexts.join("\n\n");

    const calculatedFacts =
        buildCalculatedFacts(query);

    return calculatedFacts
        ? `${context}\n\nCALCULATED FACTS (authoritative for durations and counts):\n${calculatedFacts}`
        : context;
}

module.exports = retrieveContext;
