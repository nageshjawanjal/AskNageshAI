const fs = require('fs');
const path = require('path');

const {
  getResumeProfile,
} = require('../resume/resumeProfile');

const PROFILE_PATH = path.join(
  __dirname,
  '../../data/applicantProfile.json'
);

function readApplicationProfile() {
  try {
    const raw =
      fs.readFileSync(
        PROFILE_PATH,
        'utf8'
      );

    return JSON.parse(raw);
  } catch (error) {
    console.error(
      'Applicant profile read error:',
      error
    );

    return {
      application: {},
      demographics: {},
    };
  }
}

function splitName(name = '') {
  const normalized =
    String(name).trim();

  if (!normalized) {
    return {
      firstName: '',
      middleName: '',
      lastName: '',
    };
  }

  const parts =
    normalized.split(/\s+/);

  return {
    firstName:
      parts[0] || '',

    middleName:
      parts.length > 2
        ? parts.slice(1, -1).join(' ')
        : '',

    lastName:
      parts.length > 1
        ? parts[parts.length - 1]
        : '',
  };
}

function extractGraduationYear(
  education
) {
  if (!Array.isArray(education)) {
    return '';
  }

  const text =
    JSON.stringify(education);

  const match =
    text.match(
      /\b(19|20)\d{2}\b/
    );

  return match
    ? match[0]
    : '';
}

function getFirstEducation(
  education
) {
  if (
    !Array.isArray(education) ||
    !education.length
  ) {
    return {};
  }

  return education[0] || {};
}

function getApplicantProfile() {
  const resume =
    getResumeProfile();

  const application =
    readApplicationProfile();

  const name =
    splitName(resume.name);

  const contact =
    resume.contact || {};

  const education =
    getFirstEducation(
      resume.education
    );

  const graduationYear =
    extractGraduationYear(
      resume.education
    );

  const applicationData =
    application.application || {};

  const demographics =
    application.demographics || {};

  return {
    /*
     * Identity
     */
    firstName:
      name.firstName,

    middleName:
      name.middleName,

    lastName:
      name.lastName,

    fullName:
      String(
        resume.name || ''
      ).trim(),

    /*
     * Contact
     */
    email:
      String(
        contact.email || ''
      ),

    phone:
      String(
        contact.phone || ''
      ),

    location:
      String(
        contact.location || ''
      ),

    linkedinUrl:
      String(
        contact.linkedin || ''
      ),

    githubUrl:
      String(
        contact.github || ''
      ),

    /*
     * Professional
     */
    currentRole:
      String(
        resume.workHistory?.[0]?.role ||
        ''
      ),

    currentCompany:
      String(
        resume.workHistory?.[0]?.company ||
        ''
      ),

    totalExperience:
      String(
        resume.experience?.display ||
        ''
      ),

    /*
     * Education
     */
    degree:
      String(
        education.degree ||
        education.qualification ||
        ''
      ),

    university:
      String(
        education.university ||
        education.institution ||
        education.college ||
        ''
      ),

    graduationYear,

    /*
     * Application-specific data
     *
     * These are NEVER inferred from resume.md.
     */
    application: {
      visaSponsorshipRequired:
        applicationData
          .visaSponsorshipRequired ??
        null,

      workAuthorization:
        applicationData
          .workAuthorization ??
        null,

      willingToRelocate:
        applicationData
          .willingToRelocate ??
        null,

      noticePeriod:
        applicationData
          .noticePeriod ??
        null,

      salaryExpectation:
        applicationData
          .salaryExpectation ??
        null,
    },

    /*
     * Optional demographic data
     *
     * These are NEVER inferred from resume.md.
     */
    demographics: {
      gender:
        demographics.gender ??
        null,

      race:
        demographics.race ??
        null,

      disabilityStatus:
        demographics.disabilityStatus ??
        null,

      veteranStatus:
        demographics.veteranStatus ??
        null,
    },

    /*
     * Extension-ready normalized object.
     *
     * This is the only object the extension
     * needs to understand.
     */
    autofill: {
      firstName:
        name.firstName,

      lastName:
        name.lastName,

      fullName:
        String(
          resume.name || ''
        ).trim(),

      email:
        String(
          contact.email || ''
        ),

      phone:
        String(
          contact.phone || ''
        ),

      linkedin:
        String(
          contact.linkedin || ''
        ),

      github:
        String(
          contact.github || ''
        ),

      portfolio: '',

      address: '',

      city:
        extractCity(
          contact.location
        ),

      state: '',

      country:
        extractCountry(
          contact.location
        ),

      postalCode: '',

      yearsExperience:
        String(
          resume.experience?.display ||
          ''
        ),

      currentCompany:
        String(
          resume.workHistory?.[0]?.company ||
          ''
        ),

      currentRole:
        String(
          resume.workHistory?.[0]?.role ||
          ''
        ),

      noticePeriod:
        normalizeValue(
          applicationData.noticePeriod
        ),

      salaryExpectation:
        normalizeValue(
          applicationData.salaryExpectation
        ),

      visaSponsorship:
        normalizeValue(
          applicationData
            .visaSponsorshipRequired
        ),

      workAuthorization:
        normalizeValue(
          applicationData
            .workAuthorization
        ),

      willingToRelocate:
        normalizeValue(
          applicationData
            .willingToRelocate
        ),

      degree:
        String(
          education.degree ||
          education.qualification ||
          ''
        ),

      university:
        String(
          education.university ||
          education.institution ||
          education.college ||
          ''
        ),

      graduationYear,

      gender:
        normalizeValue(
          demographics.gender
        ),

      raceEthnicity:
        normalizeValue(
          demographics.race
        ),

      disability:
        normalizeValue(
          demographics.disabilityStatus
        ),

      veteranStatus:
        normalizeValue(
          demographics.veteranStatus
        ),
    },
  };
}

function normalizeValue(
  value
) {
  if (
    value === null ||
    value === undefined
  ) {
    return '';
  }

  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return String(value);
  }

  return '';
}

function extractCity(
  location = ''
) {
  const parts =
    String(location)
      .split(',')
      .map(
        (part) => part.trim()
      )
      .filter(Boolean);

  return parts[0] || '';
}

function extractCountry(
  location = ''
) {
  const parts =
    String(location)
      .split(',')
      .map(
        (part) => part.trim()
      )
      .filter(Boolean);

  return parts.length > 1
    ? parts[parts.length - 1]
    : '';
}

module.exports = {
  getApplicantProfile,
};
