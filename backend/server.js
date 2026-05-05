const dotenv = require('dotenv');
dotenv.config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { getPool } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const actRoutes = require('./routes/actRoutes');
const dashRoutes = require('./routes/dashRoutes');
const bookRoutes = require('./routes/bookRoutes');
const studentRoutes = require('./routes/studentRoutes');
const borrowRoutes = require('./routes/borrowRoutes');
const app = express();
app.use(cors());
app.use(express.json());
const JWT_SECRET = process.env.JWT_SECRET;
// Middleware to authenticate
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};
// --- AUTH ROUTE (public, must be first) --- //
app.use('/api', authRoutes);
// --- PROTECTED ROUTES --- //
app.use('/api', authenticate, actRoutes);
app.use('/api', authenticate, dashRoutes);
app.use('/api', authenticate, bookRoutes);
app.use('/api', authenticate, studentRoutes);
app.use('/api', authenticate, borrowRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
  await getPool();
});
