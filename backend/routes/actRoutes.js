const express = require('express');
const router = express.Router();
const {getActivities} = require('../controllers/actController');
router.get('/activities', getActivities);
module.exports = router;