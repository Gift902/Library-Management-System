const {getPool} = require('../config/db');
const { logActivity } = require('../utils/logActivity');

const getBorrows = async (req, res) => {
    try {
        const pool = await getPool();
        // Join with students and books to get readable details
        const [rows] = await pool.query(`
        SELECT 
            b.borrow_id, b.student_id, b.book_id, b.borrow_date, b.return_date, b.actual_return_date, b.status,
            s.name as student_name, 
            bk.title as book_title
        FROM borrow b
        JOIN students s ON b.student_id = s.student_id
        JOIN books bk ON b.book_id = bk.book_id
        ORDER BY b.borrow_id DESC
        `);
        res.json(rows);
    }catch (err) {
        res.status(500).json({ error: err.message || err.toString() });
    }
};

const addBorrow = async (req, res) => {
    try {
        const pool = await getPool();
        const { student_id, book_id, return_date } = req.body;
        const borrow_date = new Date().toISOString().split('T')[0];

        // Check availability
        const [books] = await pool.query('SELECT quantity FROM books WHERE book_id = ?', [book_id]);
        if (books.length === 0) return res.status(404).json({ error: 'Book not found' });
        const quantity = books[0].quantity;
        if (quantity <= 0) return res.status(400).json({ error: 'Book is out of stock' });

        // Decrease quantity
        await pool.query('UPDATE books SET quantity = quantity - 1 WHERE book_id = ?', [book_id]);

        // Insert record
        const [result] = await pool.query(
          'INSERT INTO borrow (student_id, book_id, borrow_date, return_date, status) VALUES (?, ?, ?, ?, ?)',
          [student_id, book_id, borrow_date, return_date || null, 'borrowed']
        );
        await logActivity(pool, `Issued book ID ${book_id} to student ID ${student_id}`);
        res.json({ borrow_id: result.insertId, success: true });
    } catch (err) {
        res.status(500).json({ error: err.message || err.toString() });
    }
};

const updateBorrow = async (req, res) => {
    try {
        const pool = await getPool();
        // Check record
        const [borrowRecords] = await pool.query('SELECT * FROM borrow WHERE borrow_id = ? AND status = "borrowed"', [req.params.id]);
        if (borrowRecords.length === 0) return res.status(400).json({ error: 'Record not found or already returned' });
        const record = borrowRecords[0];

        // Increase quantity
        await pool.query('UPDATE books SET quantity = quantity + 1 WHERE book_id = ?', [record.book_id]);

        // Mark as returned
        const actual_return_date = new Date().toISOString().split('T')[0];
        await pool.query('UPDATE borrow SET status = ?, actual_return_date = ? WHERE borrow_id = ?', ['returned', actual_return_date, req.params.id]);
        await logActivity(pool, `Marked borrow record ID ${req.params.id} as returned`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message || err.toString() });
    }
};

module.exports = {getBorrows, addBorrow, updateBorrow};