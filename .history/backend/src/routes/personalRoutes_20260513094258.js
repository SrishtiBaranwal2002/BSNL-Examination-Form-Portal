const express = require('express');
const router = express.Router();
const { savePersonalInfo } = require('../controllers/candidateController');

// POST: /api/v1/candidate_details/personalinfo
router.post('/personalinfo', savePersonalInfo);

module.exports = router;