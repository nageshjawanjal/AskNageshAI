const {
  getApplicantProfile,
} = require('../services/applicant/applicantProfileService');

function applicantProfileController(req, res) {
  try {
    res.json({
      success: true,
      profile: getApplicantProfile(),
    });
  } catch (error) {
    console.error('Applicant Profile API error:', error);

    res.status(500).json({
      success: false,
      error: 'Unable to load applicant profile.',
    });
  }
}

module.exports = applicantProfileController;
