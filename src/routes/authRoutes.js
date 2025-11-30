const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Register User
router.post('/register', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: "Email and password required" });
    }
    // In a real app, hash password here
    const sql = 'INSERT INTO users (email, password, streak, last_post_date) VALUES (?, ?, 0, NULL)';
    db.run(sql, [email, password], function (err) {
        if (err) {
            return res.status(400).json({ error: "User already exists" });
        }
        res.json({ message: "success", userId: this.lastID });
    });
});

// Login User
router.post('/login', (req, res) => {
    const { email, password } = req.body;
    const sql = 'SELECT * FROM users WHERE email = ? AND password = ?';
    db.get(sql, [email, password], (err, row) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        if (row) {
            res.json({ message: "success", user: { id: row.id, email: row.email, streak: row.streak } });
        } else {
            res.status(401).json({ error: "Invalid credentials" });
        }
    });
});

module.exports = router;
