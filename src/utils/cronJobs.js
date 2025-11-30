const db = require('../config/database');

function startCronJobs() {
    // Auto-delete posts older than 24 hours
    setInterval(() => {
        // SQLite stores dates as strings in ISO format by default with CURRENT_TIMESTAMP
        // We use datetime function in SQL to compare

        db.all("SELECT id FROM posts WHERE timestamp < datetime('now', '-1 day')", [], (err, rows) => {
            if (err) return console.error("Auto-delete error:", err);

            rows.forEach(row => {
                db.run("DELETE FROM likes WHERE post_id = ?", [row.id]);
                db.run("DELETE FROM replies WHERE post_id = ?", [row.id]);
                db.run("DELETE FROM posts WHERE id = ?", [row.id]);
                console.log(`Auto-deleted post ${row.id}`);
            });
        });
    }, 60 * 1000); // Run every minute
}

module.exports = startCronJobs;
