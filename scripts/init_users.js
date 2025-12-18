import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../database/movies.sqlite');
const db = new Database(dbPath);

console.log('Initializing User & Tracking tables...');

try {
    // 1. Users Table
    // Stores basic profile + explicit preferences
    db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT, -- In production, hash this!
            preferences TEXT, -- JSON array of genres e.g. ["Action", "Horror"]
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    `);
    console.log('✔ Table "users" ready.');

    // 2. User Actions Table
    // Stores micro-interactions (Implicit Feedback)
    db.exec(`
        CREATE TABLE IF NOT EXISTS user_actions (
            action_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            session_id TEXT, -- For guest tracking
            action_type TEXT NOT NULL, -- SEARCH, VIEW, CLICK, RATE
            target TEXT, -- Search query or Movie ID
            duration INTEGER, -- In seconds (for VIEW)
            meta_data TEXT, -- JSON for extra details
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );
    `);
    console.log('✔ Table "user_actions" ready.');

} catch (err) {
    console.error('Error initializing tables:', err);
    process.exit(1);
}

db.close();
console.log('Done.');
