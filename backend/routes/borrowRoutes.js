const express = require('express');
const router = express.Router();
const {getBorrows, addBorrow, updateBorrow} = require('../controllers/borrowController');
router.get('/borrow', getBorrows);
router.post('/borrow', addBorrow);
router.put('/borrow/return/:id', updateBorrow);
module.exports = router;