const { processQuery } = require("../queryService");
const { getWorkHistory } = require("../../resume/workHistory");
const retrieveContext = require("../../retrieval/retrieveContext");

function fail(message) {
    throw new Error(message);
}

function assert(condition, message) {
    if (!condition) {
        fail(message);
    }
}

function expectDet(
    question,
    intent,
    expectedText
) {
    const result =
        processQuery(question);

    assert(
        result.route === "deterministic",
        `${question}: expected deterministic, got ${result.route}`
    );

    assert(
        result.intent === intent,
        `${question}: expected ${intent}, got ${result.intent}`
    );

    if (expectedText) {
        assert(
            result.answer.includes(
                expectedText
            ),
            `${question}: answer missing "${expectedText}"`
        );
    }
}

function expectLLM(
    question,
    expectedIntent = null
) {
    const result =
        processQuery(question);

    assert(
        result.route === "llm",
        `${question}: expected llm, got ${result.route}`
    );

    if (expectedIntent) {
        assert(
            result.intent ===
                expectedIntent,
            `${question}: expected ${expectedIntent}, got ${result.intent}`
        );
    }
}

console.log(
    "\n=== V1.3 COMPREHENSIVE TEST ===\n"
);

// Resume structure
const history =
    getWorkHistory();

assert(
    history.length === 5,
    "Expected 5 work-history entries"
);

const sutherland =
    history.find(
        (entry) =>
            entry.company ===
            "Sutherland Global Services"
    );

assert(
    sutherland,
    "Sutherland entry missing"
);

assert(
    sutherland.responsibilities.length ===
        10,
    "Sutherland responsibilities not parsed"
);

const tridat =
    history.find(
        (entry) =>
            entry.company ===
            "Tridat Technologies"
    );

assert(
    tridat.project ===
        "Cook My Grub, London, UK",
    "Tridat Client Project fallback failed"
);

console.log(
    "✅ Resume structured work data"
);

// Core experience
expectDet(
    "How many years of experience does Nagesh have?",
    "experience",
    "7 years 10 months"
);

expectDet(
    "How many months of experience does Nagesh have?",
    "experience",
    "94 months"
);

expectDet(
    "How much React experience does Nagesh have?",
    "technology_experience",
    "7 years 2 months"
);

expectDet(
    "How many months of React Native experience does Nagesh have?",
    "technology_experience",
    "13 months"
);

expectDet(
    "How many months of GraphQL experience does Nagesh have?",
    "technology_experience",
    "30 months"
);

expectDet(
    "How much Node.js experience does Nagesh have?",
    "technology_experience",
    "does not list professional experience with Node.js"
);

console.log(
    "✅ Core experience + technology facts"
);

// Company facts
expectDet(
    "How long did Nagesh work at Sutherland?",
    "company_experience",
    "2 years 6 months"
);

expectDet(
    "How long was Nagesh's role at Sutherland?",
    "company_experience",
    "2 years 6 months"
);

expectDet(
    "What was Nagesh's role at Sutherland?",
    "company_role",
    "Senior Software Engineer"
);

expectDet(
    "What was Nagesh's role on the Sutherland project?",
    "company_role_on_project",
    "Frontend Developer"
);

expectDet(
    "Where was Nagesh based at Sutherland?",
    "company_location",
    "Hyderabad, India"
);

expectDet(
    "What was the employment period at Sutherland?",
    "company_period",
    "March 2024"
);

expectDet(
    "What project did Nagesh work on at Sutherland?",
    "company_project",
    "Arch — Property Facultative"
);

expectDet(
    "What technologies did Nagesh use at Sutherland?",
    "company_technologies",
    "ReactJS"
);

expectDet(
    "How many years of React experience does Nagesh have at Sutherland?",
    "company_experience",
    "2 years 6 months"
);

expectDet(
    "What project did Nagesh work on at Tridat Technologies?",
    "company_project",
    "Cook My Grub, London, UK"
);

console.log(
    "✅ Company facts + constraints"
);

// Contributions
expectDet(
    "How did Nagesh contribute to the Sutherland project?",
    "company_responsibilities",
    "digital underwriting platform"
);

expectDet(
    "What were Nagesh's responsibilities at Sutherland?",
    "company_responsibilities",
    "scalable React-based frontend architecture"
);

expectDet(
    "What did Nagesh do at Tridat?",
    "company_responsibilities",
    "production-ready frontend solutions"
);

console.log(
    "✅ Responsibilities / contributions"
);

// Location and ranking
expectDet(
    "Where did Nagesh work in Hyderabad?",
    "work_history_location",
    "Sutherland Global Services"
);

expectDet(
    "Which companies did Nagesh work in Mumbai?",
    "work_history_location",
    "Tridat Technologies"
);

expectDet(
    "Which company did Nagesh work for the longest?",
    "longest_company",
    "Sutherland Global Services"
);

console.log(
    "✅ Location filtering + longest tenure"
);

// Unsupported project-role duration
expectLLM(
    "How long was Nagesh's role on the Sutherland project?",
    "company_project_duration"
);

expectLLM(
    "How many months was Nagesh's role on the Sutherland project?",
    "company_project_duration"
);

console.log(
    "✅ Unsupported project-role duration protected"
);

// Unknown constraints
expectLLM(
    "How many years of experience does Nagesh have with Python?"
);

expectLLM(
    "How many years of experience does Nagesh have at Google?"
);

expectLLM(
    "How many years did Nagesh work with React at Google?"
);

expectLLM(
    "How long did Nagesh work at Sutherland using Python?"
);

expectLLM(
    "Which companies did Nagesh work in Bangalore?"
);

console.log(
    "✅ Unknown constraints protected"
);

// Open-ended
expectLLM(
    "Tell me about his work at Sutherland"
);

expectLLM(
    "Why is Nagesh suitable for a React role?"
);

expectLLM(
    "How does Nagesh approach frontend architecture?"
);

expectLLM(
    "Tell me everything about Sutherland"
);

expectLLM(
    "What project was Nagesh's React work part of?"
);

console.log(
    "✅ Open-ended / reasoning routing"
);

// General deterministic intents
expectDet(
    "What role did Nagesh have on the project at Sutherland?",
    "company_role_on_project",
    "Frontend Developer"
);

expectDet(
    "What technologies did Nagesh use at Tridat Technologies?",
    "company_technologies",
    "JavaScript"
);

expectDet(
    "What is Nagesh's educational background?",
    "education",
    "Master of Computer Applications"
);

expectDet(
    "What languages does Nagesh know?",
    "languages",
    "English"
);

expectDet(
    "What projects has Nagesh worked on?",
    "projects",
    "Ask Nagesh AI"
);

expectDet(
    "What are Nagesh's technical skills?",
    "skills",
    "Frontend Development"
);

expectDet(
    "Where did Nagesh work?",
    "work_history",
    "Sutherland Global Services"
);

console.log(
    "✅ General resume intents"
);

// Retrieval
const contributionContext =
    retrieveContext(
        "How did Nagesh contribute to the Sutherland project?"
    );

assert(
    contributionContext.includes(
        "Responsibilities and Contributions"
    ),
    "Contribution retrieval missing heading"
);

assert(
    contributionContext.includes(
        "digital underwriting platform"
    ),
    "Contribution retrieval missing responsibility"
);

console.log(
    "✅ Contribution retrieval"
);

// Defensive
expectLLM("");
expectLLM("   ");

expectLLM(
    "What is Nagesh's experience at an unknown company using an unknown technology?"
);

console.log(
    "✅ Defensive / ambiguous inputs"
);

console.log(
    "\n🎉 V1.3 comprehensive tests passed\n"
);
