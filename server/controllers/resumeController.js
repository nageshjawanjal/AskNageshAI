const { getResumeProfile } = require('../services/resume/resumeProfile');

function resumeController(req, res) {
  try {
    res.json(getResumeProfile());
  } catch (error) {
    console.error('Resume API error:', error);
    res.status(500).json({
      error: 'Unable to load resume data.',
    });
  }
}

module.exports = resumeController;
