const express = require('express');

const applicantProfileController = require(
  '../controllers/applicantProfileController'
);

const router = express.Router();

router.get(
  '/applicant-profile',
  applicantProfileController
);

module.exports = router;
