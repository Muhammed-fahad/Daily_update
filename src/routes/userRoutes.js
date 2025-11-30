const express = require('express');
const router = express.Router();
const db = require('../config/database');
const upload = require('../middleware/upload');

// Search Users
router.get('/users/search', (req, res) => {
    const query = req.query.q;
    const currentUserId = req.query.userId;
    if (!query) return res.json({ message: "success", data: [] });

    const sql = `SELECT id, full_name, email, profile_photo FROM users WHERE (full_name LIKE ? OR email LIKE ?) LIMIT 20`;
    const searchPattern = `%${query}%`;
    db.all(sql, [searchPattern, searchPattern], (err, rows) => {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "success", data: rows });
    });
});

// Get Current User Info
router.get('/me', (req, res) => {
    const userId = req.query.userId;
    if (!userId) return res.status(400).json({ error: "User ID required" });

    db.get('SELECT id, email, streak, full_name, age, phone, country, district, state, profile_photo FROM users WHERE id = ?', [userId], (err, row) => {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "success", user: row });
    });
});

// Update User Profile (with file upload)
router.put('/me', upload.single('profile_photo'), (req, res) => {
    const { userId, full_name, age, phone, country, district, state } = req.body;
    let profile_photo = req.body.profile_photo_url; // Fallback or existing URL

    if (req.file) {
        profile_photo = '/uploads/' + req.file.filename;
    }

    if (!userId) return res.status(400).json({ error: "User ID required" });

    const sql = `UPDATE users SET full_name = ?, age = ?, phone = ?, country = ?, district = ?, state = ?, profile_photo = ? WHERE id = ?`;
    const params = [full_name, age, phone, country, district, state, profile_photo, userId];

    db.run(sql, params, function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "success", profile_photo });
    });
});

module.exports = router;
