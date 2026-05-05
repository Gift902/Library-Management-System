async function logActivity(pool, action) {
  try {
    await pool.query('INSERT INTO activities (action) VALUES (?)', [action]);
  } catch (err) {
    console.error('Failed to log activity:', err);
  }
}

module.exports = { logActivity };
