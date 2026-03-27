/**
 * New feature routes: continue watching, not interested,
 * watchlist sharing, achievements, streak tracking
 */

const express = require('express')
const router  = express.Router()
const { v4: uuidv4 } = require('uuid')
const { getDb } = require('../db/database')

// ─── Continue Watching ────────────────────────────────────────────────────────

router.get('/continue-watching/:userId', async (req, res) => {
  const db = await getDb()
  const items = db.prepare(
    'SELECT * FROM continue_watching WHERE user_id = ? AND progress < 100 ORDER BY last_watched DESC LIMIT 20'
  ).all(req.params.userId)
  res.json(items)
})

router.post('/continue-watching/:userId', async (req, res) => {
  const { show_id, title, type, listed_in, release_year, progress = 0 } = req.body
  if (!show_id || !title) return res.status(400).json({ error: 'show_id and title required' })
  const db = await getDb()
  const existing = db.prepare('SELECT id FROM continue_watching WHERE user_id = ? AND show_id = ?').get(req.params.userId, show_id)
  if (existing) {
    db.prepare("UPDATE continue_watching SET progress = ?, last_watched = datetime('now') WHERE id = ?").run(progress, existing.id)
    return res.json({ id: existing.id, updated: true })
  }
  const id = uuidv4()
  db.prepare('INSERT INTO continue_watching (id, user_id, show_id, title, type, listed_in, release_year, progress) VALUES (?,?,?,?,?,?,?,?)')
    .run(id, req.params.userId, show_id, title, type, listed_in, release_year, progress)
  res.status(201).json({ id })
})

router.delete('/continue-watching/:userId/:showId', async (req, res) => {
  const db = await getDb()
  db.prepare('DELETE FROM continue_watching WHERE user_id = ? AND show_id = ?').run(req.params.userId, req.params.showId)
  res.json({ success: true })
})

// ─── Not Interested ───────────────────────────────────────────────────────────

router.get('/not-interested/:userId', async (req, res) => {
  const db = await getDb()
  const items = db.prepare('SELECT show_id FROM not_interested WHERE user_id = ?').all(req.params.userId)
  res.json(items.map(i => i.show_id))
})

router.post('/not-interested/:userId/:showId', async (req, res) => {
  const db = await getDb()
  try {
    db.prepare('INSERT INTO not_interested (id, user_id, show_id) VALUES (?,?,?)').run(uuidv4(), req.params.userId, req.params.showId)
    res.json({ success: true })
  } catch { res.json({ success: true }) } // already exists
})

router.delete('/not-interested/:userId/:showId', async (req, res) => {
  const db = await getDb()
  db.prepare('DELETE FROM not_interested WHERE user_id = ? AND show_id = ?').run(req.params.userId, req.params.showId)
  res.json({ success: true })
})

// ─── Watchlist Sharing ────────────────────────────────────────────────────────

router.post('/share/:userId', async (req, res) => {
  const db = await getDb()
  // Check if share already exists
  const existing = db.prepare('SELECT share_token FROM watchlist_shares WHERE user_id = ?').get(req.params.userId)
  if (existing) return res.json({ token: existing.share_token })
  const token = uuidv4().replace(/-/g, '').slice(0, 12)
  db.prepare('INSERT INTO watchlist_shares (id, user_id, share_token) VALUES (?,?,?)').run(uuidv4(), req.params.userId, token)
  res.json({ token })
})

router.get('/share/:token', async (req, res) => {
  const db = await getDb()
  const share = db.prepare('SELECT user_id FROM watchlist_shares WHERE share_token = ?').get(req.params.token)
  if (!share) return res.status(404).json({ error: 'Share not found' })
  const favs = db.prepare('SELECT * FROM favorites WHERE user_id = ? ORDER BY added_at DESC').all(share.user_id)
  const user = db.prepare('SELECT username FROM users WHERE id = ?').get(share.user_id)
  res.json({ username: user?.username || 'Netflix User', favorites: favs })
})

// ─── Achievements ─────────────────────────────────────────────────────────────

const BADGES = {
  first_watch:    { name: 'First Watch',      emoji: '🎬', desc: 'Watched your first title' },
  binge_5:        { name: 'Binge Starter',    emoji: '📺', desc: 'Watched 5 titles' },
  binge_20:       { name: 'Binge Master',     emoji: '🔥', desc: 'Watched 20 titles' },
  genre_explorer: { name: 'Genre Explorer',   emoji: '🗺️', desc: 'Explored 5+ different genres' },
  world_cinema:   { name: 'World Cinema Fan', emoji: '🌍', desc: 'Watched international content' },
  fav_10:         { name: 'Curator',          emoji: '❤️', desc: 'Saved 10 favorites' },
  streak_3:       { name: 'On a Roll',        emoji: '⚡', desc: '3-day watch streak' },
  streak_7:       { name: 'Weekly Warrior',   emoji: '🏆', desc: '7-day watch streak' },
}

router.get('/achievements/:userId', async (req, res) => {
  const db = await getDb()
  const earned = db.prepare('SELECT badge_type, badge_name, earned_at FROM achievements WHERE user_id = ?').all(req.params.userId)
  const earnedTypes = new Set(earned.map(e => e.badge_type))
  const all = Object.entries(BADGES).map(([type, info]) => ({
    type, ...info, earned: earnedTypes.has(type),
    earned_at: earned.find(e => e.badge_type === type)?.earned_at || null
  }))
  res.json({ badges: all })
})

router.post('/achievements/:userId/check', async (req, res) => {
  const db = await getDb()
  const userId = req.params.userId
  const history = db.prepare('SELECT COUNT(*) as cnt FROM watch_history WHERE user_id = ?').get(userId)
  const favs    = db.prepare('SELECT COUNT(*) as cnt FROM favorites WHERE user_id = ?').get(userId)
  const streak  = db.prepare('SELECT current_streak FROM streak WHERE user_id = ?').get(userId)
  const newBadges = []

  const award = (type) => {
    const b = BADGES[type]
    if (!b) return
    try {
      db.prepare('INSERT INTO achievements (id, user_id, badge_type, badge_name) VALUES (?,?,?,?)').run(uuidv4(), userId, type, b.name)
      newBadges.push({ type, ...b })
    } catch {} // already earned
  }

  const cnt = history?.cnt || 0
  const fav = favs?.cnt || 0
  const str = streak?.current_streak || 0

  if (cnt >= 1)  award('first_watch')
  if (cnt >= 5)  award('binge_5')
  if (cnt >= 20) award('binge_20')
  if (fav >= 10) award('fav_10')
  if (str >= 3)  award('streak_3')
  if (str >= 7)  award('streak_7')

  // Genre explorer
  const histItems = db.prepare('SELECT listed_in FROM watch_history WHERE user_id = ?').all(userId)
  const genres = new Set()
  histItems.forEach(h => (h.listed_in || '').split(',').forEach(g => { if (g.trim()) genres.add(g.trim()) }))
  if (genres.size >= 5) award('genre_explorer')

  // World cinema
  const intl = histItems.some(h => (h.listed_in || '').toLowerCase().includes('international'))
  if (intl) award('world_cinema')

  res.json({ new_badges: newBadges })
})

// ─── Streak ───────────────────────────────────────────────────────────────────

router.get('/streak/:userId', async (req, res) => {
  const db = await getDb()
  const s = db.prepare('SELECT * FROM streak WHERE user_id = ?').get(req.params.userId)
  res.json(s || { current_streak: 0, longest_streak: 0, last_watch_date: '' })
})

router.post('/streak/:userId/update', async (req, res) => {
  const db = await getDb()
  const userId = req.params.userId
  const today  = new Date().toISOString().split('T')[0]
  const s = db.prepare('SELECT * FROM streak WHERE user_id = ?').get(userId)

  if (!s) {
    db.prepare('INSERT INTO streak (user_id, current_streak, longest_streak, last_watch_date) VALUES (?,1,1,?)').run(userId, today)
    return res.json({ current_streak: 1, longest_streak: 1 })
  }

  const last = s.last_watch_date
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
  let current = s.current_streak

  if (last === today) return res.json({ current_streak: current, longest_streak: s.longest_streak })
  if (last === yesterday) current += 1
  else current = 1

  const longest = Math.max(current, s.longest_streak)
  db.prepare('UPDATE streak SET current_streak = ?, longest_streak = ?, last_watch_date = ? WHERE user_id = ?').run(current, longest, today, userId)
  res.json({ current_streak: current, longest_streak: longest })
})

// ─── Weekly Digest ────────────────────────────────────────────────────────────

router.get('/weekly-digest/:userId', async (req, res) => {
  const db = await getDb()
  const userId = req.params.userId

  // Last 7 days of history
  const history = db.prepare(
    "SELECT * FROM watch_history WHERE user_id = ? AND watched_at >= datetime('now', '-7 days') ORDER BY watched_at DESC"
  ).all(userId)

  // Genre breakdown
  const genreCounts = {}
  history.forEach(h => {
    (h.listed_in || '').split(',').forEach(g => {
      const t = g.trim(); if (t) genreCounts[t] = (genreCounts[t] || 0) + 1
    })
  })
  const topGenres = Object.entries(genreCounts).sort((a,b) => b[1]-a[1]).slice(0,3)

  const streak = db.prepare('SELECT current_streak FROM streak WHERE user_id = ?').get(userId)
  const favs   = db.prepare("SELECT COUNT(*) as cnt FROM favorites WHERE user_id = ? AND added_at >= datetime('now', '-7 days')").get(userId)

  res.json({
    week_watched:   history.length,
    top_genres:     topGenres.map(([genre, count]) => ({ genre, count })),
    new_favorites:  favs?.cnt || 0,
    current_streak: streak?.current_streak || 0,
    recent_titles:  history.slice(0, 5),
  })
})

module.exports = router
