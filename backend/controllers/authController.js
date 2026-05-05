const {getPool} = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const adminLogin = async (req, res) => {
    try {
        const pool = await getPool();
        const { username, password } = req.body;
        const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-library';
        const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
        if (rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });
        const token = jwt.sign({ userId: user.user_id, username: user.username }, JWT_SECRET, { expiresIn: '1d' });
        res.json({ token, username: user.username });
      } catch (err) {
        console.error('Auth error:', err);
        res.status(500).json({ error: err.message || err.toString() });
      }
}
module.exports = { adminLogin };