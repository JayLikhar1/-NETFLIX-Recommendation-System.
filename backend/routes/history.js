const express = require('express')
const router = express.Router()
const { v4: uuidv4 } = require('uuid')
const { getDb } = require('../db/database')

router.get('/:userId', async (req, res) => {
  const db = await getDb()
  const history = db.prepare('SELECT * FROM watch_history WHERE user_id = ? ORDER BY watched_at DESC LIMIT 50').all(req.params.userId)
  res.json(history)
})

router.post('/:userId', async (req, res) => {
  const { show_id, title, type, listed_in, release_year, progress = 0 } = req.body
  if (!show_id || !title) return res.status(400).json({ error: 'show_id and title required' })
  const db = await getDb()
  const existing = db.prepare('SELECT id FROM watch_history WHERE user_id = ? AND show_id = ?').get(req.params.userId, show_id)
  if (existing) {
    db.prepare("UPDATE watch_history SET progress = ?, watched_at = datetime('now') WHERE id = ?").run(progress, existing.id)
    return res.json({ id: existing.id, updated: true })
  }
  const id = uuidv4()
  db.prepare(`INSERT INTO watch_history (id, user_id, show_id, title, type, listed_in, release_year, progress)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(id, req.params.userId, show_id, title, type, listed_in, release_year, progress)
  res.status(201).json({ id, success: true })
})

router.delete('/:userId', async (req, res) => {
  const db = await getDb()
  db.prepare('DELETE FROM watch_history WHERE user_id = ?').run(req.params.userId)
  res.json({ success: true })
})

router.get('/:userId/searches', async (req, res) => {
  const db = await getDb()
  const logs = db.prepare('SELECT * FROM search_logs WHERE user_id = ? ORDER BY searched_at DESC LIMIT 20').all(req.params.userId)
  res.json(logs)
})

router.post('/:userId/searches', async (req, res) => {
  const { query, results_count = 0 } = req.body
  const db = await getDb()
  const id = uuidv4()
  db.prepare('INSERT INTO search_logs (id, user_id, query, results_count) VALUES (?, ?, ?, ?)').run(id, req.params.userId, query, results_count)
  res.status(201).json({ id })
})

module.exports = router
