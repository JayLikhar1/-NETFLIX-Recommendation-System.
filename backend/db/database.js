/**
 * SQLite database setup using better-sqlite3
 */

const Database = require("better-sqlite3");
const path = require("path");

const DB_PATH = path.join(__dirname, "netflix_app.db");
const db = new Database(DB_PATH);

// Enable WAL mode for better performance
db.pragma("journal_mode = WAL");

// ─── Schema ───────────────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    avatar TEXT DEFAULT '',
    theme TEXT DEFAULT 'dark',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS favorites (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    show_id TEXT NOT NULL,
    title TEXT NOT NULL,
    type TEXT,
    listed_in TEXT,
    release_year INTEGER,
    rating TEXT,
    description TEXT,
    added_at TEXT DEFAULT (datetime('now')),
    UNIQUE(user_id, show_id)
  );

  CREATE TABLE IF NOT EXISTS watch_history (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    show_id TEXT NOT NULL,
    title TEXT NOT NULL,
    type TEXT,
    listed_in TEXT,
    release_year INTEGER,
    progress INTEGER DEFAULT 0,
    watched_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS search_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    query TEXT NOT NULL,
    results_count INTEGER DEFAULT 0,
    searched_at TEXT DEFAULT (datetime('now'))
  );
`);

// Seed a default user if none exists
const existing = db.prepare("SELECT id FROM users LIMIT 1").get();
if (!existing) {
  const { v4: uuidv4 } = require("uuid");
  db.prepare(`
    INSERT OR IGNORE INTO users (id, username, email, avatar)
    VALUES (?, ?, ?, ?)
  `).run(uuidv4(), "netflix_user", "user@netflix.com", "");
}

module.exports = db;
