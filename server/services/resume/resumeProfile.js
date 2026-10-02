const { getSection, getResumeData } = require('./resumeData');
const { getWorkHistory } = require('./workHistory');
const { getEducation } = require('./education');
const { getSkills } = require('./skills');
const { getLanguages } = require('./languages');
const { getProjects } = require('./projects');
const { getProfessionalExperience } = require('./resumeExperience');
const { getCertifications } = require('./certifications');

function getField(content, field) {
  const match = String(content || '').match(
    new RegExp(`-\\s*\\*\\*${field}:\\*\\*\\s*(.+)`, 'i')
  );
  return match ? match[1].trim() : '';
}

function getContact() {
  const section = getSection('Contact Information');
  const content = section?.content || '';
  return {
    phone: getField(content, 'Phone'),
    email: getField(content, 'Email'),
    linkedin: getField(content, 'LinkedIn'),
    github: getField(content, 'GitHub'),
    location: getField(content, 'Location'),
  };
}

function getProfile() {
  return getSection('Professional Profile')?.content || '';
}

function getTechnicalFocus() {
  const section = getSection('Technical Focus');
  if (!section) return [];
  return section.content
    .split(/\r?\n/)
    .map(line => line.replace(/^[-*]\s+/, '').trim())
    .filter(Boolean);
}

function getDevelopment() {
  const section = getSection('AI and Professional Development');
  if (!section) return [];
  return section.subsections.map(item => ({
    title: item.heading,
    content: item.content,
  }));
}

function getResumeProfile() {
  const experience = getProfessionalExperience();
  return {
    name: getResumeData().title,
    contact: getContact(),
    profile: getProfile(),
    workHistory: getWorkHistory(),
    experience: {
      totalMonths: experience.totalMonths,
      totalYears: experience.totalYears,
      display: experience.display,
    },
    skills: getSkills(),
    projects: getProjects(),
    education: getEducation(),
    languages: getLanguages(),
    technicalFocus: getTechnicalFocus(),
    professionalDevelopment: getDevelopment(),
    certifications: getCertifications(),
  };
}

module.exports = { getResumeProfile };
