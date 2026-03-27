/**
 * SQLite via sql.js (pure JS/WASM - no native compilation needed)
 * Persists to disk as a binary .db file on every write.
 */

const initSqlJs = require('sql.js')
const fs = require('fs')
const path = require('path')
const { v4: uuidv4 } = require('uuid')

const DB_PATH = path.join(__dirname, 'netflix_app.db')

let db = null

// ─── Schema ───────────────────────────────────────────────────────────────────
const SCHEMA = `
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

  CREATE TABLE IF NOT EXISTS continue_watching (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    show_id TEXT NOT NULL,
    title TEXT NOT NULL,
    type TEXT,
    listed_in TEXT,
    release_year INTEGER,
    progress INTEGER DEFAULT 0,
    last_watched TEXT DEFAULT (datetime('now')),
    UNIQUE(user_id, show_id)
  );

  CREATE TABLE IF NOT EXISTS not_interested (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    show_id TEXT NOT NULL,
    marked_at TEXT DEFAULT (datetime('now')),
    UNIQUE(user_id, show_id)
  );

  CREATE TABLE IF NOT EXISTS watchlist_shares (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    share_token TEXT UNIQUE NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS achievements (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    badge_type TEXT NOT NULL,
    badge_name TEXT NOT NULL,
    earned_at TEXT DEFAULT (datetime('now')),
    UNIQUE(user_id, badge_type)
  );

  CREATE TABLE IF NOT EXISTS streak (
    user_id TEXT PRIMARY KEY,
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_watch_date TEXT DEFAULT ''
  );
`

// Save DB to disk
function persist() {
  const data = db.export()
  fs.writeFileSync(DB_PATH, Buffer.from(data))
}

// Wrap sql.js to look like better-sqlite3 (sync API)
function makeWrapper(sqlJsDb) {
  return {
    prepare(sql) {
      return {
        run(...params) {
          try {
            sqlJsDb.run(sql, params)
            persist()
            return { changes: 1 }
          } catch (e) {
            throw e
          }
        },
        get(...params) {
          const stmt = sqlJsDb.prepare(sql)
          stmt.bind(params)
          if (stmt.step()) {
            const row = stmt.getAsObject()
            stmt.free()
            return row
          }
          stmt.free()
          return undefined
        },
        all(...params) {
          const results = []
          const stmt = sqlJsDb.prepare(sql)
          stmt.bind(params)
          while (stmt.step()) results.push(stmt.getAsObject())
          stmt.free()
          return results
        },
      }
    },
    exec(sql) {
      sqlJsDb.run(sql)
      persist()
    },
    // Alias
    run(sql, params = []) {
      sqlJsDb.run(sql, params)
      persist()
    },
  }
}

// ─── Async init - called once at startup ─────────────────────────────────────
let dbWrapper = null
let initPromise = null

async function getDb() {
  if (dbWrapper) return dbWrapper
  if (initPromise) return initPromise

  initPromise = (async () => {
    const SQL = await initSqlJs()
    if (fs.existsSync(DB_PATH)) {
      const fileBuffer = fs.readFileSync(DB_PATH)
      db = new SQL.Database(fileBuffer)
    } else {
      db = new SQL.Database()
    }
    dbWrapper = makeWrapper(db)
    // Create schema
    db.run(SCHEMA)
    persist()

    // Seed default user if none
    const stmt = db.prepare('SELECT id FROM users LIMIT 1')
    const hasUser = stmt.step()
    stmt.free()
    if (!hasUser) {
      db.run(
        `INSERT OR IGNORE INTO users (id, username, email, avatar) VALUES (?, ?, ?, ?)`,
        [uuidv4(), 'netflix_user', 'user@netflix.com', '']
      )
      persist()
    }
    return dbWrapper
  })()

  return initPromise
}

module.exports = { getDb }
