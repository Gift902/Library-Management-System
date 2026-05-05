const {getPool} = require('../config/db');
const { logActivity } = require('../utils/logActivity');
const fetchBooks = async(req, res) => {
    try {
        const pool = await getPool();
        const [rows] = await pool.query('SELECT * FROM books ORDER BY book_id DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message || err.toString() });
    }
};
const addBooks = async(req, res) => {
    try {
        const pool = await getPool();
        const { title, author, quantity } = req.body;
        const [result] = await pool.query('INSERT INTO books (title, author, quantity) VALUES (?, ?, ?)', [title, author, quantity]);
        await logActivity(pool, `Added a new book: ${title}`);
        res.json({ book_id: result.insertId, title, author, quantity });
    } catch (err) {
        res.status(500).json({ error: err.message || err.toString() });
    }
};
const updateBook = async(req, res) => {
    try {
        const pool = await getPool();
        const { title, author, quantity } = req.body;
        await pool.query('UPDATE books SET title = ?, author = ?, quantity = ? WHERE book_id = ?', [title, author, quantity, req.params.id]);
        await logActivity(pool, `Updated book ID ${req.params.id}: ${title}`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message || err.toString() });
    }
};
const deleteBook = async (req, res) => {
    try {
        const pool = await getPool();
        const [result] = await pool.query('DELETE FROM books WHERE book_id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Book not found' });
        }
        await logActivity(pool, `Deleted book ID ${req.params.id}`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message || err.toString() });
    }
}
module.exports = {fetchBooks, addBooks, updateBook, deleteBook};
