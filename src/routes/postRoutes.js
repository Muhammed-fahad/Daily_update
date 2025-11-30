const express = require('express');
const router = express.Router();
const db = require('../config/database');
const upload = require('../middleware/upload');

// Get all posts (with author info, like counts, reply counts, and streak)
router.get('/', (req, res) => {
    const userId = req.query.userId;
    const topicId = req.query.topicId;

    let sql = `
        SELECT
            p.*,
            u.email as author_email,
            u.full_name as author_name,
            u.streak as author_streak,
            (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as like_count,
            (SELECT COUNT(*) FROM replies WHERE post_id = p.id) as reply_count,
            t.name as topic_name
        FROM posts p
        LEFT JOIN users u ON p.user_id = u.id
        LEFT JOIN topics t ON p.topic_id = t.id
    `;

    const params = [];
    const conditions = [];

    if (userId) {
        conditions.push('p.user_id = ?');
        params.push(userId);
    }

    if (topicId) {
        conditions.push('p.topic_id = ?');
        params.push(topicId);
    }

    if (conditions.length > 0) {
        sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY p.timestamp DESC';

    db.all(sql, params, (err, rows) => {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }

        const currentUserId = req.query.currentUserId;
        if (currentUserId) {
            const promises = rows.map(row => {
                return new Promise((resolve) => {
                    db.get('SELECT 1 FROM likes WHERE user_id = ? AND post_id = ?', [currentUserId, row.id], (err, likeRow) => {
                        row.user_liked = !!likeRow;
                        resolve(row);
                    });
                });
            });

            Promise.all(promises).then(updatedRows => {
                res.json({
                    "message": "success",
                    "data": updatedRows
                });
            });
        } else {
            res.json({
                "message": "success",
                "data": rows
            });
        }
    });
});

// Create a new post
router.post('/', upload.single('image'), (req, res) => {
    const { content, userId } = req.body;
    let image_url = null;
    if (req.file) {
        image_url = '/uploads/' + req.file.filename;
    }
    if (!content || !userId) {
        res.status(400).json({ "error": "Content and User ID required" });
        return;
    }

    // Streak Logic
    db.get('SELECT streak, last_post_date FROM users WHERE id = ?', [userId], (err, row) => {
        if (err) return res.status(400).json({ error: err.message });

        const today = new Date().toISOString().split('T')[0];
        let newStreak = row.streak || 0;
        let lastDate = row.last_post_date;

        if (lastDate !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];

            if (lastDate === yesterdayStr) {
                newStreak++;
            } else {
                newStreak = 1; // Reset or start new
            }

            // Update user streak
            db.run('UPDATE users SET streak = ?, last_post_date = ? WHERE id = ?', [newStreak, today, userId]);
        }

        const sql = 'INSERT INTO posts (content, user_id, topic_id, image_url) VALUES (?, ?, ?, ?)';
        const params = [content, userId, req.body.topicId || null, image_url];
        db.run(sql, params, function (err) {
            if (err) {
                res.status(400).json({ "error": err.message });
                return;
            }

            // Fetch user email, name and topic name for response
            db.get(`
                SELECT u.email, u.full_name, t.name as topic_name 
                FROM users u 
                LEFT JOIN topics t ON t.id = ?
                WHERE u.id = ?
            `, [req.body.topicId, userId], (err, row) => {
                res.json({
                    "message": "success",
                    "data": {
                        id: this.lastID,
                        content: content,
                        image_url: image_url,
                        author_email: row ? row.email : 'Unknown',
                        author_name: row ? row.full_name : null,
                        topic_name: row ? row.topic_name : null,
                        timestamp: new Date(),
                        like_count: 0,
                        reply_count: 0
                    },
                    "streak": newStreak
                });
            });
        });
    });
});

// Toggle Like
router.post('/:id/like', (req, res) => {
    const postId = req.params.id;
    const { userId } = req.body;

    if (!userId) return res.status(400).json({ error: "User ID required" });

    // Check if already liked
    db.get('SELECT * FROM likes WHERE user_id = ? AND post_id = ?', [userId, postId], (err, row) => {
        if (err) return res.status(400).json({ error: err.message });

        if (row) {
            // Unlike
            db.run('DELETE FROM likes WHERE user_id = ? AND post_id = ?', [userId, postId], (err) => {
                if (err) return res.status(400).json({ error: err.message });
                res.json({ message: "unliked" });
            });
        } else {
            // Like
            db.run('INSERT INTO likes (user_id, post_id) VALUES (?, ?)', [userId, postId], (err) => {
                if (err) return res.status(400).json({ error: err.message });
                res.json({ message: "liked" });
            });
        }
    });
});

// Get Replies
router.get('/:id/replies', (req, res) => {
    const postId = req.params.id;
    const sql = `
        SELECT r.*, u.email as author_email, u.full_name as author_name
        FROM replies r 
        LEFT JOIN users u ON r.user_id = u.id 
        WHERE r.post_id = ? 
        ORDER BY r.timestamp ASC
    `;
    db.all(sql, [postId], (err, rows) => {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "success", data: rows });
    });
});

// Add Reply
router.post('/:id/replies', (req, res) => {
    const postId = req.params.id;
    const { content, userId } = req.body;

    if (!content || !userId) return res.status(400).json({ error: "Content and User ID required" });

    const sql = 'INSERT INTO replies (post_id, user_id, content) VALUES (?, ?, ?)';
    db.run(sql, [postId, userId, content], function (err) {
        if (err) return res.status(400).json({ error: err.message });

        db.get('SELECT email, full_name FROM users WHERE id = ?', [userId], (err, row) => {
            res.json({
                message: "success",
                data: {
                    id: this.lastID,
                    content,
                    author_email: row ? row.email : 'Unknown',
                    author_name: row ? row.full_name : null,
                    timestamp: new Date()
                }
            });
        });
    });
});

// Edit Post
router.put('/:id', (req, res) => {
    const postId = req.params.id;
    const { content, userId } = req.body;

    if (!content || !userId) return res.status(400).json({ error: "Content and User ID required" });

    // Verify ownership
    db.get('SELECT user_id FROM posts WHERE id = ?', [postId], (err, row) => {
        if (err) return res.status(400).json({ error: err.message });
        if (!row) return res.status(404).json({ error: "Post not found" });

        if (row.user_id != userId) {
            return res.status(403).json({ error: "Unauthorized" });
        }

        const sql = 'UPDATE posts SET content = ? WHERE id = ?';
        db.run(sql, [content, postId], (err) => {
            if (err) return res.status(400).json({ error: err.message });
            res.json({ message: "success" });
        });
    });
});

// Delete Post
router.delete('/:id', (req, res) => {
    const postId = req.params.id;
    const userId = req.query.userId; // Passed as query param for DELETE

    if (!userId) return res.status(400).json({ error: "User ID required" });

    // Verify ownership
    db.get('SELECT user_id FROM posts WHERE id = ?', [postId], (err, row) => {
        if (err) return res.status(400).json({ error: err.message });
        if (!row) return res.status(404).json({ error: "Post not found" });

        if (row.user_id != userId) {
            return res.status(403).json({ error: "Unauthorized" });
        }

        // Delete associated data first
        db.run('DELETE FROM likes WHERE post_id = ?', [postId], (err) => {
            if (err) console.error("Error deleting likes:", err);
            db.run('DELETE FROM replies WHERE post_id = ?', [postId], (err) => {
                if (err) console.error("Error deleting replies:", err);
                // Finally delete the post
                db.run('DELETE FROM posts WHERE id = ?', [postId], (err) => {
                    if (err) return res.status(400).json({ error: err.message });
                    res.json({ message: "success" });
                });
            });
        });
    });
});

module.exports = router;
