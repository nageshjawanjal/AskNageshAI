"use strict";

/*
 * Ask Nagesh Job Assistant
 *
 * Backend is the source of truth.
 *
 * Resume/application information is fetched
 * from the Ask Nagesh AI backend every time
 * Autofill is requested.
 */

const APPLICANT_PROFILE_API =
  "http://localhost:5001/api/applicant-profile";

const DEFAULT_PROFILE = {
  firstName: "",
  lastName: "",
  fullName: "",

  email: "",
  phone: "",

  linkedin: "",
  github: "",
  portfolio: "",

  address: "",
  city: "",
  state: "",
  country: "",
  postalCode: "",

  yearsExperience: "",
  currentCompany: "",
  currentRole: "",
  noticePeriod: "",
  salaryExpectation: "",

  visaSponsorship: "",
  workAuthorization: "",
  willingToRelocate: "",

  degree: "",
  university: "",
  graduationYear: "",

  gender: "",
  raceEthnicity: "",
  disability: "",
  veteranStatus: ""
};

function normalizeValue(
  value
) {
  if (
    value === null ||
    value === undefined
  ) {
    return "";
  }

  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }

  return "";
}

function normalizeProfile(
  response
) {
  const profile =
    response?.autofill ||
    response ||
    {};

  const normalized = {
    ...DEFAULT_PROFILE
  };

  Object.keys(
    DEFAULT_PROFILE
  ).forEach((key) => {
    normalized[key] =
      normalizeValue(
        profile[key]
      );
  });

  return normalized;
}

async function getApplicantProfile() {
  const response =
    await fetch(
      APPLICANT_PROFILE_API,
      {
        method: "GET",

        headers: {
          Accept:
            "application/json"
        },

        cache: "no-store"
      }
    );

  if (!response.ok) {
    throw new Error(
      `Applicant profile request failed (${response.status})`
    );
  }

  const result =
    await response.json();

  if (
    !result?.success
  ) {
    throw new Error(
      result?.error ||
      "Applicant profile could not be loaded."
    );
  }

  return normalizeProfile(
    result.profile
  );
}

async function getApplicantValue(
  key
) {
  const profile =
    await getApplicantProfile();

  return (
    profile[key] || ""
  );
}

/*
 * These methods remain only for compatibility
 * with the old UI code.
 *
 * Applicant resume data is backend-owned.
 */
async function saveApplicantProfile() {
  throw new Error(
    "Applicant profile is managed by the Ask Nagesh AI backend."
  );
}

async function updateApplicantField() {
  throw new Error(
    "Applicant profile is managed by the Ask Nagesh AI backend."
  );
}

async function clearApplicantProfile() {
  throw new Error(
    "Applicant profile is managed by the Ask Nagesh AI backend."
  );
}
