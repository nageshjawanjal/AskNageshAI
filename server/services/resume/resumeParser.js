const fs = require("fs");
const path = require("path");

const RESUME_PATH = path.join(
    __dirname,
    "../../data/resume.md"
);

/**
 * Parse resume.md into a structured hierarchy.
 *
 * resume.md remains the single source of truth.
 * This parser only transforms the existing Markdown
 * into structured JavaScript data at runtime.
 */
function parseResume() {
    const markdown = fs.readFileSync(
        RESUME_PATH,
        "utf-8"
    );

    const lines = markdown.split(/\r?\n/);

    const resume = {
        title: "",
        sections: [],
        rawMarkdown: markdown,
    };

    let currentSection = null;
    let currentSubsection = null;
    let currentSubSubsection = null;

    const getContent = (linesArray) =>
        linesArray
            .join("\n")
            .trim();

    for (const line of lines) {
        const headingMatch = line.match(
            /^(?:\*\*)?(#{1,6})\s+(.+?)(?:\*\*)?$/
        );

        if (headingMatch) {
            const level =
                headingMatch[1].length;

            const heading =
                headingMatch[2]
                    .trim();

            if (level === 1) {
                resume.title = heading;

                currentSection = null;
                currentSubsection = null;
                currentSubSubsection = null;

                continue;
            }

            if (level === 2) {
                currentSection = {
                    heading,
                    level,
                    content: [],
                    subsections: [],
                };

                resume.sections.push(
                    currentSection
                );

                currentSubsection = null;
                currentSubSubsection = null;

                continue;
            }

            if (
                level === 3 &&
                currentSection
            ) {
                currentSubsection = {
                    heading,
                    level,
                    content: [],
                    subsections: [],
                };

                currentSection.subsections.push(
                    currentSubsection
                );

                currentSubSubsection = null;

                continue;
            }

            if (
                level === 4 &&
                currentSubsection
            ) {
                currentSubSubsection = {
                    heading,
                    level,
                    content: [],
                };

                currentSubsection.subsections.push(
                    currentSubSubsection
                );

                continue;
            }
        }

        /*
         * Store normal content under the deepest
         * active heading.
         */
        if (currentSubSubsection) {
            currentSubSubsection.content.push(
                line
            );
        } else if (currentSubsection) {
            currentSubsection.content.push(
                line
            );
        } else if (currentSection) {
            currentSection.content.push(
                line
            );
        }
    }

    /*
     * Convert content arrays into strings.
     */
    for (const section of resume.sections) {
        section.content = getContent(
            section.content
        );

        for (const subsection of section.subsections) {
            subsection.content =
                getContent(
                    subsection.content
                );

            for (
                const subSubsection of
                    subsection.subsections
            ) {
                subSubsection.content =
                    getContent(
                        subSubsection.content
                    );
            }
        }
    }

    return resume;
}

module.exports = parseResume;