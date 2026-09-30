"use strict";

/*
 * Ask Nagesh Job Assistant
 * Field Intelligence Engine
 *
 * Converts different website field descriptions
 * into our standard application profile keys.
 */

const FIELD_RULES = [
  {
    key: "firstName",
    label: "First Name",
    patterns: [
      "first name",
      "firstname",
      "given name",
      "givenname",
      "candidate first name",
      "legal first name",
      "fname"
    ]
  },

  {
    key: "lastName",
    label: "Last Name",
    patterns: [
      "last name",
      "lastname",
      "surname",
      "family name",
      "familyname",
      "candidate last name",
      "legal last name",
      "lname"
    ]
  },

  {
    key: "fullName",
    label: "Full Name",
    patterns: [
      "full name",
      "fullname",
      "complete name",
      "candidate name"
    ]
  },

  {
    key: "email",
    label: "Email",
    patterns: [
      "email",
      "email address",
      "emailaddress",
      "e-mail"
    ]
  },

  {
    key: "phone",
    label: "Phone",
    patterns: [
      "phone",
      "phone number",
      "phonenumber",
      "mobile",
      "mobile number",
      "mobilephone",
      "telephone",
      "telephone number",
      "contact number",
      "contact phone"
    ]
  },

  {
    key: "linkedin",
    label: "LinkedIn",
    patterns: [
      "linkedin",
      "linkedin url",
      "linkedin profile",
      "linkedin profile url"
    ]
  },

  {
    key: "github",
    label: "GitHub",
    patterns: [
      "github",
      "github url",
      "github profile",
      "github profile url"
    ]
  },

  {
    key: "portfolio",
    label: "Portfolio",
    patterns: [
      "portfolio",
      "portfolio url",
      "personal website",
      "personal site",
      "website"
    ]
  },

  {
    key: "address",
    label: "Address",
    patterns: [
      "address",
      "street address",
      "address line 1",
      "address line 2",
      "street"
    ]
  },

  {
    key: "city",
    label: "City",
    patterns: [
      "city",
      "town",
      "current city",
      "current town"
    ]
  },

  {
    key: "state",
    label: "State",
    patterns: [
      "state",
      "province",
      "state province"
    ]
  },

  {
    key: "country",
    label: "Country",
    patterns: [
      "country",
      "country of residence",
      "current country"
    ]
  },

  {
    key: "postalCode",
    label: "Postal Code",
    patterns: [
      "postal code",
      "postcode",
      "zip code",
      "zipcode",
      "zip"
    ]
  },

  {
    key: "yearsExperience",
    label: "Years of Experience",
    patterns: [
      "years of experience",
      "years experience",
      "total experience",
      "professional experience",
      "experience in years"
    ]
  },

  {
    key: "graduationYear",
    label: "Graduation Year",
    patterns: [
      "graduation year",
      "year of graduation",
      "graduated year",
      "completion year"
    ]
  },

  {
    key: "degree",
    label: "Degree",
    patterns: [
      "degree",
      "qualification",
      "highest qualification",
      "education qualification"
    ]
  },

  {
    key: "university",
    label: "University / Institution",
    patterns: [
      "university",
      "college",
      "institution",
      "school",
      "university name",
      "college name"
    ]
  },

  {
    key: "currentCompany",
    label: "Current Company",
    patterns: [
      "current company",
      "current employer",
      "present company",
      "employer"
    ]
  },

  {
    key: "currentRole",
    label: "Current Role",
    patterns: [
      "current role",
      "current title",
      "current job title",
      "job title",
      "professional title",
      "position"
    ]
  },

  {
    key: "noticePeriod",
    label: "Notice Period",
    patterns: [
      "notice period",
      "notice",
      "availability",
      "available to start",
      "earliest start date"
    ]
  },

  {
    key: "salaryExpectation",
    label: "Salary Expectation",
    patterns: [
      "salary expectation",
      "expected salary",
      "salary requirements",
      "desired salary",
      "compensation expectation",
      "expected compensation"
    ]
  },

  {
    key: "visaSponsorship",
    label: "Visa Sponsorship",
    patterns: [
      "visa sponsorship",
      "require sponsorship",
      "sponsorship required",
      "require visa",
      "need sponsorship",
      "work visa sponsorship"
    ]
  },

  {
    key: "workAuthorization",
    label: "Work Authorization",
    patterns: [
      "work authorization",
      "authorized to work",
      "legally authorized",
      "right to work",
      "work permit"
    ]
  },

  {
    key: "willingToRelocate",
    label: "Willing to Relocate",
    patterns: [
      "willing to relocate",
      "open to relocation",
      "relocate",
      "relocation"
    ]
  }
];

function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[_\-./]+/g, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getSearchText(field) {
  return normalize([
    field.label,
    field.placeholder,
    field.name,
    field.id,
    field.ariaLabel,
    field.nearbyText,
    field.groupText
  ].filter(Boolean).join(" "));
}

function matchesPattern(text, pattern) {
  const normalizedPattern = normalize(pattern);

  if (!normalizedPattern) {
    return false;
  }

  /*
   * Exact phrase match gets the highest confidence.
   */
  if (text === normalizedPattern) {
    return true;
  }

  /*
   * Word/phrase boundary matching prevents things such as
   * "email" accidentally matching unrelated words.
   */
  return text.includes(normalizedPattern);
}

function mapField(field) {
  const searchText = getSearchText(field);

  if (!searchText) {
    return {
      ...field,
      mappedKey: null,
      mappedLabel: null,
      confidence: 0
    };
  }

  let bestMatch = null;

  for (const rule of FIELD_RULES) {
    for (const pattern of rule.patterns) {
      const normalizedPattern = normalize(pattern);

      if (!matchesPattern(searchText, normalizedPattern)) {
        continue;
      }

      let confidence = 0.75;

      /*
       * Stronger evidence when the actual label matches.
       */
      const labelText = normalize(field.label);

      if (labelText === normalizedPattern) {
        confidence = 1;
      } else if (labelText.includes(normalizedPattern)) {
        confidence = 0.95;
      } else if (
        normalize(field.name) === normalizedPattern ||
        normalize(field.id) === normalizedPattern
      ) {
        confidence = 0.9;
      }

      if (!bestMatch || confidence > bestMatch.confidence) {
        bestMatch = {
          mappedKey: rule.key,
          mappedLabel: rule.label,
          confidence
        };
      }
    }
  }

  return {
    ...field,
    ...(
      bestMatch || {
        mappedKey: null,
        mappedLabel: null,
        confidence: 0
      }
    )
  };
}

function mapFields(fields) {
  return (fields || []).map(mapField);
}
