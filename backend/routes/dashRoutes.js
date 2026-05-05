const express = require('express');
const router = express.Router();
const {fetchForDash} = require('../controllers/dashController');
router.get('/dashboard', fetchForDash);
module.exports = router;