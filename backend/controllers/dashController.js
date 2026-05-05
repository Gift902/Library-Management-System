const {getPool} = require('../config/db');
const fetchForDash = async (req, res) => {
    try {
        const pool = await getPool();
        const [[{ totalBooks }]] = await pool.query('SELECT COUNT(*) as totalBooks FROM books');
        const [[{ totalStudents }]] = await pool.query('SELECT COUNT(*) as totalStudents FROM students');
        const [[{ borrowedBooks }]] = await pool.query('SELECT COUNT(*) as borrowedBooks FROM borrow WHERE status = "borrowed"');
        res.json({ totalBooks, totalStudents, borrowedBooks });
    } catch (err) {
        res.status(500).json({ error: err.message || err.toString() });
    }
};
module.exports = {fetchForDash};