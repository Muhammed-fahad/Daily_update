const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../../database.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initializeTables();
    }
});

function initializeTables() {
    // Users Table
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        password TEXT,
        streak INTEGER DEFAULT 0,
        last_post_date TEXT,
        full_name TEXT,
        age INTEGER,
        phone TEXT,
        country TEXT,
        district TEXT,
        state TEXT,
        profile_photo TEXT
    )`, (err) => {
        if (!err) {
            // Migration
            const migrations = [
                `ALTER TABLE users ADD COLUMN streak INTEGER DEFAULT 0`,
                `ALTER TABLE users ADD COLUMN last_post_date TEXT`,
                `ALTER TABLE users ADD COLUMN full_name TEXT`,
                `ALTER TABLE users ADD COLUMN age INTEGER`,
                `ALTER TABLE users ADD COLUMN phone TEXT`,
                `ALTER TABLE users ADD COLUMN country TEXT`,
                `ALTER TABLE users ADD COLUMN district TEXT`,
                `ALTER TABLE users ADD COLUMN state TEXT`,
                `ALTER TABLE users ADD COLUMN profile_photo TEXT`
            ];
            migrations.forEach(sql => db.run(sql, () => { }));
        }
    });

    // Posts Table
    db.run(`CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        content TEXT NOT NULL,
        user_id INTEGER,
        image_url TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        topic_id INTEGER,
        FOREIGN KEY(user_id) REFERENCES users(id)
    )`, (err) => {
        if (!err) {
            db.run(`ALTER TABLE posts ADD COLUMN user_id INTEGER`, () => { });
            db.run(`ALTER TABLE posts ADD COLUMN image_url TEXT`, () => { });
            db.run(`ALTER TABLE posts ADD COLUMN topic_id INTEGER`, () => { });
        }
    });

    // Likes Table
    db.run(`CREATE TABLE IF NOT EXISTS likes (
        user_id INTEGER,
        post_id INTEGER,
        PRIMARY KEY (user_id, post_id),
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(post_id) REFERENCES posts(id)
    )`);

    // Replies Table
    db.run(`CREATE TABLE IF NOT EXISTS replies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        post_id INTEGER,
        user_id INTEGER,
        content TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(post_id) REFERENCES posts(id),
        FOREIGN KEY(user_id) REFERENCES users(id)
    )`);

    // Topics Table
    db.run(`CREATE TABLE IF NOT EXISTS topics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE,
        description TEXT,
        created_by INTEGER,
        FOREIGN KEY(created_by) REFERENCES users(id)
    )`);

    // Topic Followers Table
    db.run(`CREATE TABLE IF NOT EXISTS topic_followers (
        user_id INTEGER,
        topic_id INTEGER,
        PRIMARY KEY (user_id, topic_id),
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(topic_id) REFERENCES topics(id)
    )`);

    // Messages Table
    db.run(`CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sender_id INTEGER,
        receiver_id INTEGER,
        content TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(sender_id) REFERENCES users(id),
        FOREIGN KEY(receiver_id) REFERENCES users(id)
    )`);
}

module.exports = db;
