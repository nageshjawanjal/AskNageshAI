const TECHNOLOGY_ALIASES = {
    react: [
        "react",
        "reactjs",
        "react.js",
    ],

    "react native": [
        "react native",
        "reactnative",
        "react-native",
    ],

    javascript: [
        "javascript",
        "js",
        "ecmascript",
    ],

    "node.js": [
        "node",
        "nodejs",
        "node.js",
    ],

    graphql: [
        "graphql",
        "graph ql",
    ],

    firebase: [
        "firebase",
    ],

    "cloud functions": [
        "cloud functions",
        "firebase cloud functions",
    ],

    "azure devops": [
        "azure devops",
        "azuredevops",
    ],

    "azure pipelines": [
        "azure pipelines",
        "azurepipeline",
        "azure pipelines ci/cd",
    ],
};

function normalizeTechnology(value) {
    return value
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");
}

function getCanonicalTechnology(value) {
    const normalized = normalizeTechnology(value);

    for (const [canonical, aliases] of Object.entries(
        TECHNOLOGY_ALIASES
    )) {
        if (
            aliases.some(
                (alias) =>
                    normalizeTechnology(alias) ===
                    normalized
            )
        ) {
            return canonical;
        }
    }

    return normalized;
}

function getTechnologyAliases(technology) {
    const canonical =
        getCanonicalTechnology(technology);

    return TECHNOLOGY_ALIASES[canonical] || [
        canonical,
    ];
}

module.exports = {
    TECHNOLOGY_ALIASES,
    normalizeTechnology,
    getCanonicalTechnology,
    getTechnologyAliases,
};
