const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Send Message
router.post('/messages', (req, res) => {
    const { senderId, receiverId, content } = req.body;
    if (!senderId || !receiverId || !content) return res.status(400).json({ error: "Missing fields" });

    const sql = 'INSERT INTO messages (sender_id, receiver_id, content) VALUES (?, ?, ?)';
    db.run(sql, [senderId, receiverId, content], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "success", id: this.lastID });
    });
});

// Get Conversation
router.get('/messages/:otherUserId', (req, res) => {
    const otherUserId = req.params.otherUserId;
    const currentUserId = req.query.userId;
    if (!currentUserId) return res.status(400).json({ error: "User ID required" });

    const sql = `
        SELECT * FROM messages 
        WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
        ORDER BY timestamp ASC
    `;
    db.all(sql, [currentUserId, otherUserId, otherUserId, currentUserId], (err, rows) => {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "success", data: rows });
    });
});

// Get Recent Conversations
router.get('/conversations', (req, res) => {
    const userId = req.query.userId;
    if (!userId) return res.status(400).json({ error: "User ID required" });

    const robustSql = `
        SELECT 
            u.id as user_id, 
            u.full_name, 
            u.email, 
            u.profile_photo,
            m.content as last_message,
            m.timestamp as last_message_time
        FROM users u
        JOIN (
            SELECT id, sender_id, receiver_id, content, timestamp
            FROM messages
            WHERE id IN (
                SELECT MAX(id)
                FROM messages
                WHERE sender_id = ? OR receiver_id = ?
                GROUP BY CASE WHEN sender_id = ? THEN receiver_id ELSE sender_id END
            )
        ) m ON (m.sender_id = u.id OR m.receiver_id = u.id)
        WHERE u.id != ?
        ORDER BY m.timestamp DESC
    `;

    db.all(robustSql, [userId, userId, userId, userId], (err, rows) => {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "success", data: rows });
    });
});

module.exports = router;
