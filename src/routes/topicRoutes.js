const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Create Topic
router.post('/', (req, res) => {
    const { name, description, userId } = req.body;
    if (!name || !userId) return res.status(400).json({ error: "Name and User ID required" });

    const sql = 'INSERT INTO topics (name, description, created_by) VALUES (?, ?, ?)';
    db.run(sql, [name, description, userId], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "success", topicId: this.lastID });
    });
});

// Get Topics (with follow status)
router.get('/', (req, res) => {
    const userId = req.query.userId;
    const sql = `
        SELECT t.*, 
        (SELECT COUNT(*) FROM topic_followers WHERE topic_id = t.id) as followers_count,
        (SELECT COUNT(*) FROM topic_followers WHERE topic_id = t.id AND user_id = ?) as is_following
        FROM topics t
    `;
    db.all(sql, [userId], (err, rows) => {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "success", data: rows });
    });
});

// Follow/Unfollow Topic
router.post('/:id/follow', (req, res) => {
    const topicId = req.params.id;
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: "User ID required" });

    db.get('SELECT * FROM topic_followers WHERE user_id = ? AND topic_id = ?', [userId, topicId], (err, row) => {
        if (err) return res.status(400).json({ error: err.message });

        if (row) {
            // Unfollow
            db.run('DELETE FROM topic_followers WHERE user_id = ? AND topic_id = ?', [userId, topicId], (err) => {
                if (err) return res.status(400).json({ error: err.message });
                res.json({ message: "unfollowed" });
            });
        } else {
            // Follow
            db.run('INSERT INTO topic_followers (user_id, topic_id) VALUES (?, ?)', [userId, topicId], (err) => {
                if (err) return res.status(400).json({ error: err.message });
                res.json({ message: "followed" });
            });
        }
    });
});

module.exports = router;
