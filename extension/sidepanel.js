"use strict";

const fieldsContainer =
  document.getElementById(
    "fieldsContainer"
  );

const autofillButton =
  document.getElementById(
    "autofillButton"
  );

const editProfileButton =
  document.getElementById(
    "editProfileButton"
  );

const profileEditor =
  document.getElementById(
    "profileEditor"
  );

const saveProfileButton =
  document.getElementById(
    "saveProfileButton"
  );

const profileStatus =
  document.getElementById(
    "profileStatus"
  );

const profileName =
  document.getElementById(
    "profileName"
  );

const profileRole =
  document.getElementById(
    "profileRole"
  );

const profileAvatar =
  document.getElementById(
    "profileAvatar"
  );

const profilePercent =
  document.getElementById(
    "profilePercent"
  );

const profileProgress =
  document.getElementById(
    "profileProgress"
  );

const applicationBadge =
  document.getElementById(
    "applicationBadge"
  );

const applicationMeta =
  document.getElementById(
    "applicationMeta"
  );

let latestMappedFields = [];

const PROFILE_INPUTS = {
  firstName: "profileFirstName",
  lastName: "profileLastName",
  email: "profileEmail",
  phone: "profilePhone",

  linkedin: "profileLinkedin",
  github: "profileGithub",
  portfolio: "profilePortfolio",

  city: "profileCity",
  country: "profileCountry",

  currentCompany: "profileCurrentCompany",
  currentRole: "profileCurrentRole",
  yearsExperience: "profileYearsExperience",
  noticePeriod: "profileNoticePeriod",

  salaryExpectation: "profileSalaryExpectation",

  visaSponsorship: "profileVisaSponsorship",
  workAuthorization: "profileWorkAuthorization",
  willingToRelocate:
    "profileWillingToRelocate",

  degree: "profileDegree",
  university: "profileUniversity",
  graduationYear:
    "profileGraduationYear",

  gender: "profileGender",
  raceEthnicity:
    "profileRaceEthnicity",
  disability:
    "profileDisability",
  veteranStatus:
    "profileVeteranStatus"
};

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function isSupportedPage(url) {
  if (!url) {
    return false;
  }

  const unsupportedProtocols = [
    "chrome:",
    "chrome-extension:",
    "edge:",
    "about:",
    "devtools:"
  ];

  return !unsupportedProtocols.some(
    (protocol) =>
      url.startsWith(protocol)
  );
}

function calculateProfileCompleteness(
  profile
) {
  const importantFields = [
    "firstName",
    "lastName",
    "email",
    "phone",
    "linkedin",
    "github",
    "currentCompany",
    "currentRole",
    "yearsExperience",
    "graduationYear"
  ];

  const completed =
    importantFields.filter(
      (key) =>
        String(
          profile[key] || ""
        ).trim() !== ""
    ).length;

  return Math.round(
    (completed /
      importantFields.length) *
      100
  );
}

function updateProfileSummary(
  profile
) {
  const firstName =
    profile.firstName?.trim();

  const lastName =
    profile.lastName?.trim();

  const fullName =
    [firstName, lastName]
      .filter(Boolean)
      .join(" ");

  profileName.textContent =
    fullName ||
    "Your Profile";

  profileAvatar.textContent =
    (
      firstName?.charAt(0) ||
      "N"
    ).toUpperCase();

  profileRole.textContent =
    profile.currentRole ||
    "Applicant information";

  const completeness =
    calculateProfileCompleteness(
      profile
    );

  profilePercent.textContent =
    `${completeness}%`;

  profileProgress.style.width =
    `${completeness}%`;
}

async function loadProfileIntoForm() {
  const profile =
    await getApplicantProfile();

  Object.entries(
    PROFILE_INPUTS
  ).forEach(
    ([key, elementId]) => {
      const element =
        document.getElementById(
          elementId
        );

      if (element) {
        element.value =
          profile[key] ?? "";
      }
    }
  );

  updateProfileSummary(
    profile
  );
}

function readProfileFromForm() {
  const profile = {};

  Object.entries(
    PROFILE_INPUTS
  ).forEach(
    ([key, elementId]) => {
      const element =
        document.getElementById(
          elementId
        );

      profile[key] =
        element?.value?.trim() ||
        "";
    }
  );

  return profile;
}

async function saveProfile() {
  const profile =
    readProfileFromForm();

  await saveApplicantProfile(
    profile
  );

  updateProfileSummary(
    profile
  );

  profileStatus.textContent =
    "Profile saved ✓";

  setTimeout(() => {
    profileStatus.textContent =
      "";
  }, 2500);
}

function getConfidenceLabel(
  confidence
) {
  if (confidence >= 0.95) {
    return "High confidence";
  }

  if (confidence >= 0.75) {
    return "Good match";
  }

  if (confidence > 0) {
    return "Possible match";
  }

  return "Not recognized";
}

function getFieldIcon(field) {
  if (field.mappedKey) {
    return "✓";
  }

  return "?";
}

function renderFields(result) {
  latestMappedFields =
    mapFields(
      result?.fields || []
    );

  const fields =
    latestMappedFields;

  const mappedFields =
    fields.filter(
      (field) =>
        field.mappedKey
    );

  if (!fields.length) {
    applicationBadge.textContent =
      "No form";

    applicationMeta.textContent =
      "No application fields found on this page.";

    fieldsContainer.innerHTML = `
      <div class="empty">
        Open a job application page
        and Ask Nagesh will detect its fields.
      </div>
    `;

    return;
  }

  applicationBadge.textContent =
    "Detected";

  applicationMeta.textContent =
    `${fields.length} fields found • ${mappedFields.length} recognized`;

  fieldsContainer.innerHTML =
    fields
      .map((field) => {
        const identifyingText =
          field.label ||
          field.placeholder ||
          field.name ||
          field.id ||
          "Unnamed field";

        const mapping =
          field.mappedKey
            ? `${field.mappedLabel} → ${field.mappedKey}`
            : "Needs review";

        const statusClass =
          field.mappedKey
            ? "matched"
            : "unmatched";

        return `
          <div class="field">
            <div
              class="field-icon"
            >
              ${getFieldIcon(field)}
            </div>

            <div class="field-content">
              <div class="field-name">
                ${escapeHtml(
                  identifyingText
                )}
              </div>

              <div class="field-mapping">
                ${escapeHtml(
                  mapping
                )}
              </div>
            </div>

            <div
              class="field-status ${statusClass}"
            >
              ${
                field.mappedKey
                  ? "✓"
                  : "•"
              }
            </div>
          </div>
        `;
      })
      .join("");
}

async function getActiveTab() {
  const tabs =
    await chrome.tabs.query({
      active: true,
      currentWindow: true
    });

  return tabs[0];
}

async function scanPage() {
  try {
    const tab =
      await getActiveTab();

    if (!tab?.id) {
      applicationBadge.textContent =
        "Unavailable";

      applicationMeta.textContent =
        "No active browser tab.";

      return;
    }

    if (
      !isSupportedPage(
        tab.url
      )
    ) {
      applicationBadge.textContent =
        "Unavailable";

      applicationMeta.textContent =
        "Chrome internal pages cannot be scanned.";

      fieldsContainer.innerHTML = `
        <div class="empty">
          Open a normal website or job application.
        </div>
      `;

      return;
    }

    try {
      const result =
        await chrome.tabs.sendMessage(
          tab.id,
          {
            type:
              "GET_FORM_FIELDS"
          }
        );

      renderFields(result);
    } catch (error) {
      applicationBadge.textContent =
        "Refresh";

      applicationMeta.textContent =
        "Refresh the current webpage to activate Ask Nagesh.";

      fieldsContainer.innerHTML = `
        <div class="empty">
          Refresh the webpage,
          then reopen Ask Nagesh.
        </div>
      `;
    }
  } catch (error) {
    console.error(
      "[Ask Nagesh] Scan error:",
      error
    );
  }
}

async function autofillApplication() {
  try {
    autofillButton.disabled = true;

    autofillButton.textContent =
      "Loading profile...";

    /*
     * Always fetch the latest profile from
     * the backend. Nothing from Chrome storage
     * is used as the source of truth.
     */
    const profile =
      await getApplicantProfile();

    const tab =
      await getActiveTab();

    if (!tab?.id) {
      throw new Error(
        "No active tab found."
      );
    }

    /*
     * Re-scan immediately before autofill.
     *
     * This is important for React/Angular/
     * dynamically-rendered forms because the DOM
     * may have changed since the side panel
     * initially scanned it.
     */
    autofillButton.textContent =
      "Scanning form...";

    const freshResult =
      await chrome.tabs.sendMessage(
        tab.id,
        {
          type:
            "GET_FORM_FIELDS"
        }
      );

    const freshMappedFields =
      mapFields(
        freshResult?.fields || []
      );

    latestMappedFields =
      freshMappedFields;

    const mappedFields =
      freshMappedFields
        .filter(
          (field) =>
            field.mappedKey
        )
        .map((field) => ({
          index:
            field.index,

          mappedKey:
            field.mappedKey,

          mappedLabel:
            field.mappedLabel,

          confidence:
            field.confidence,

          tagName:
            field.tagName,

          type:
            field.type,

          name:
            field.name,

          id:
            field.id,

          placeholder:
            field.placeholder,

          ariaLabel:
            field.ariaLabel,

          label:
            field.label,

          nearbyText:
            field.nearbyText,

          locator:
            field.locator,

          valueToFill:
            profile[
              field.mappedKey
            ] ?? ""
        }))
        .filter(
          (field) =>
            typeof field.valueToFill ===
              "string" &&
            field.valueToFill.trim() !== ""
        );

    if (
      !mappedFields.length
    ) {
      applicationBadge.textContent =
        "No profile fields";

      applicationMeta.textContent =
        "No recognized fields have profile data.";

      return;
    }

    autofillButton.textContent =
      "Filling your information...";

    const result =
      await chrome.tabs.sendMessage(
        tab.id,
        {
          type:
            "AUTOFILL_FIELDS",

          fields:
            mappedFields
        }
      );

    const results =
      result?.results || [];

    const filled =
      results.filter(
        (item) =>
          item.status === "filled"
      ).length;

    const alreadyMatched =
      results.filter(
        (item) =>
          item.status ===
          "alreadyMatched"
      ).length;

    const skipped =
      results.filter(
        (item) =>
          item.status === "skipped"
      ).length;

    const failed =
      results.filter(
        (item) =>
          item.status ===
            "failed" ||
          item.status ===
            "verificationFailed"
      ).length;

    const successful =
      filled +
      alreadyMatched;

    if (failed > 0) {
      applicationBadge.textContent =
        successful > 0
          ? "Partially filled"
          : "Needs review";

      applicationMeta.textContent =
        `${filled} filled • ${alreadyMatched} already correct • ${failed} failed`;
    } else {
      applicationBadge.textContent =
        successful > 0
          ? "Filled ✓"
          : "No changes";

      applicationMeta.textContent =
        `${filled} filled • ${alreadyMatched} already correct`;
    }

    console.log(
      "[Ask Nagesh] Autofill profile:",
      profile
    );

    console.table(
      results.map(
        (item) => ({
          field:
            item.mappedKey,
          status:
            item.status,
          success:
            item.success,
          reason:
            item.reason || "",
          value:
            item.value || ""
        })
      )
    );

  } catch (error) {
    console.error(
      "[Ask Nagesh] Autofill error:",
      error
    );

    applicationBadge.textContent =
      "Error";

    applicationMeta.textContent =
      error?.message ||
      "Unable to autofill this page.";
  } finally {
    autofillButton.disabled =
      false;

    autofillButton.textContent =
      "✨ Autofill My Information";
  }
}

editProfileButton.addEventListener(
  "click",
  () => {
    profileEditor.classList.toggle(
      "open"
    );

    editProfileButton.textContent =
      profileEditor.classList.contains(
        "open"
      )
        ? "Close"
        : "Edit";
  }
);

saveProfileButton.addEventListener(
  "click",
  saveProfile
);

autofillButton.addEventListener(
  "click",
  autofillApplication
);

loadProfileIntoForm();

scanPage();
