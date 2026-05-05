const {getPool} = require('../config/db');
const getActivities = async (req, res) => {
     try {
        const pool = await getPool();
        const [rows] = await pool.query('SELECT * FROM activities ORDER BY timestamp DESC LIMIT 20');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message || err.toString() });
    }
};
module.exports = {getActivities};