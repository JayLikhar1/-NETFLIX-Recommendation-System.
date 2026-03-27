const express = require('express')
const router = express.Router()
const { v4: uuidv4 } = require('uuid')
const { getDb } = require('../db/database')

router.get('/:userId', async (req, res) => {
  const db = await getDb()
  const favs = db.prepare('SELECT * FROM favorites WHERE user_id = ? ORDER BY added_at DESC').all(req.params.userId)
  res.json(favs)
})

router.post('/:userId', async (req, res) => {
  const { show_id, title, type, listed_in, release_year, rating, description } = req.body
  if (!show_id || !title) return res.status(400).json({ error: 'show_id and title required' })
  try {
    const db = await getDb()
    const id = uuidv4()
    db.prepare(`INSERT INTO favorites (id, user_id, show_id, title, type, listed_in, release_year, rating, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(id, req.params.userId, show_id, title, type, listed_in, release_year, rating, description)
    res.status(201).json({ id, success: true })
  } catch (e) {
    res.status(409).json({ error: 'Already in favorites' })
  }
})

router.delete('/:userId/:showId', async (req, res) => {
  const db = await getDb()
  db.prepare('DELETE FROM favorites WHERE user_id = ? AND show_id = ?').run(req.params.userId, req.params.showId)
  res.json({ success: true })
})

router.get('/:userId/check/:showId', async (req, res) => {
  const db = await getDb()
  const fav = db.prepare('SELECT id FROM favorites WHERE user_id = ? AND show_id = ?').get(req.params.userId, req.params.showId)
  res.json({ favorited: !!fav })
})

module.exports = router
