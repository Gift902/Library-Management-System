const express = require('express');
const router = express.Router();
const {fetchBooks, addBooks, updateBook, deleteBook} = require('../controllers/bookController');
router.get('/books', fetchBooks);
router.post('/books', addBooks);
router.put('/books/:id', updateBook);
router.delete('/books/:id', deleteBook);
module.exports = router;