const {getPool} = require('../config/db');
const { logActivity } = require('../utils/logActivity');

const getStudents = async (req, res) => {
    try {
        const pool = await getPool();
        const [rows] = await pool.query('SELECT * FROM students ORDER BY student_id DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message || err.toString() });
    }
};

const addStudent = async (req, res) => {
    try {
        const pool = await getPool();
        const { name, stud_class: studentClass } = req.body;
        const [result] = await pool.query('INSERT INTO students (name, stud_class) VALUES (?, ?)', [name, studentClass]);
        await logActivity(pool, `Added a new student: ${name}`);
        res.json({ student_id: result.insertId, name, stud_class: studentClass });
    } catch (err) {
        res.status(500).json({ error: err.message || err.toString() });
    }
};

const updateStudent = async (req, res) => {
    try {
        const pool = await getPool();
        const { name, stud_class: studentClass } = req.body;
        await pool.query('UPDATE students SET name = ?, stud_class = ? WHERE student_id = ?', [name, studentClass, req.params.id]);
        await logActivity(pool, `Updated student ID ${req.params.id}: ${name}`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message || err.toString() });
    }
};

const deleteStudent = async (req, res) => {
    try {
        const pool = await getPool();
        await pool.query('DELETE FROM students WHERE student_id = ?', [req.params.id]);
        await logActivity(pool, `Deleted student ID ${req.params.id}`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message || err.toString() });
    }
};

module.exports = {getStudents, addStudent, updateStudent, deleteStudent};