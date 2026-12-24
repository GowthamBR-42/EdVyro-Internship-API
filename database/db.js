const Database = require('better-sqlite3');

const db = new Database('database/internships.db');

db.prepare(`
    CREATE TABLE IF NOT EXISTS internships (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        company TEXT NOT NULL,
        domain TEXT NOT NULL,
        location TEXT NOT NULL,
        workMode TEXT NOT NULL,
        description TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`).run();

console.log('Database connected successfully!');

module.exports = db;