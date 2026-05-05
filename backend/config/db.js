const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

let pool;

async function initDB() {
  try {
    const dbHost = process.env.DB_HOST || 'localhost';
    const dbUser = process.env.DB_USER || 'root';
    const dbPassword = process.env.DB_PASSWORD || '';
    const dbName = process.env.DB_NAME || 'library_db';

    // Connect to MySQL server without selecting a database first
    const connection = await mysql.createConnection({
      host: dbHost,
      user: dbUser,
      password: dbPassword,
    });

    // Create database if it doesn't exist
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    await connection.end();

    // Create a connection pool to the database
    pool = mysql.createPool({
      host: dbHost,
      user: dbUser,
      password: dbPassword,
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // Create tables
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        user_id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS books (
        book_id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        author VARCHAR(255) NOT NULL,
        quantity INT NOT NULL DEFAULT 0
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS students (
        student_id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        stud_class VARCHAR(100) NOT NULL
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS borrow (
        borrow_id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT NOT NULL,
        book_id INT NOT NULL,
        borrow_date DATE NOT NULL,
        return_date DATE,
        actual_return_date DATE,
        status ENUM('borrowed', 'returned') DEFAULT 'borrowed',
        FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
        FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE
      )
    `);

    // Migration for existing tables: add actual_return_date if it doesn't exist
    try {
      await pool.query(`ALTER TABLE borrow ADD COLUMN actual_return_date DATE`);
      console.log('Migration: Added actual_return_date to borrow table');
    } catch (err) {
      // Ignore error if column already exists (ER_DUP_FIELDNAME)
      if (err.code !== 'ER_DUP_FIELDNAME') {
        console.warn('Migration warning for borrow table:', err.message);
      }
    }

    // Migration: Fix foreign keys to use ON DELETE CASCADE
    // The original table may have been created without CASCADE, so we
    // drop the old constraints and re-add them with ON DELETE CASCADE.
    try {
      const [fks] = await pool.query(`
        SELECT CONSTRAINT_NAME FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'borrow'
        AND REFERENCED_TABLE_NAME IS NOT NULL
      `, [dbName]);

      for (const fk of fks) {
        await pool.query(`ALTER TABLE borrow DROP FOREIGN KEY \`${fk.CONSTRAINT_NAME}\``);
      }

      await pool.query(`ALTER TABLE borrow ADD CONSTRAINT fk_borrow_student FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE`);
      await pool.query(`ALTER TABLE borrow ADD CONSTRAINT fk_borrow_book FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE`);
      console.log('Migration: Foreign keys updated with ON DELETE CASCADE');
    } catch (err) {
      console.warn('FK migration warning:', err.message);
    }

    await pool.query(`
      CREATE TABLE IF NOT EXISTS activities (
        activity_id INT AUTO_INCREMENT PRIMARY KEY,
        action VARCHAR(255) NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insert default admin user if no users exist
    const [rows] = await pool.query('SELECT * FROM users');
    if (rows.length === 0) {
      const hashedPassword = await bcrypt.hash('Olivier123', 10);
      await pool.query('INSERT INTO users (username, password) VALUES (?, ?)', ['Olivier', hashedPassword]);
      console.log('Default admin created (username: Olivier, password: Olivier123)');
    }

    console.log('Database and tables initialized properly.');
    return pool;

  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  }
}

// Ensure initDB completes before queries run by exposing a function to get the connection
let isInitialized = false;

async function getPool() {
  if (!isInitialized) {
    await initDB();
    isInitialized = true;
  }
  return pool;
}

module.exports = {
  getPool
};
