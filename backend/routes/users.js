const express = require('express')
const router = express.Router()
const { v4: uuidv4 } = require('uuid')
const { getDb } = require('../db/database')

router.get('/', async (req, res) => {
  const db = await getDb()
  const users = db.prepare('SELECT id, username, email, avatar, theme, created_at FROM users').all()
  res.json(users)
})

router.get('/:id', async (req, res) => {
  const db = await getDb()
  const user = db.prepare('SELECT id, username, email, avatar, theme, created_at FROM users WHERE id = ?').get(req.params.id)
  if (!user) return res.status(404).json({ error: 'User not found' })
  res.json(user)
})

router.post('/', async (req, res) => {
  const { username, email, avatar = '' } = req.body
  if (!username || !email) return res.status(400).json({ error: 'username and email required' })
  try {
    const db = await getDb()
    const id = uuidv4()
    db.prepare('INSERT INTO users (id, username, email, avatar) VALUES (?, ?, ?, ?)').run(id, username, email, avatar)
    res.status(201).json({ id, username, email, avatar })
  } catch (e) {
    res.status(409).json({ error: 'Username or email already exists' })
  }
})

router.patch('/:id', async (req, res) => {
  const { theme, avatar, username } = req.body
  const db = await getDb()
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id)
  if (!user) return res.status(404).json({ error: 'User not found' })
  const newTheme = theme !== undefined ? theme : user.theme
  const newAvatar = avatar !== undefined ? avatar : user.avatar
  const newUsername = username !== undefined ? username : user.username
  db.prepare('UPDATE users SET theme = ?, avatar = ?, username = ?, updated_at = datetime(\'now\') WHERE id = ?')
    .run(newTheme, newAvatar, newUsername, req.params.id)
  res.json({ success: true })
})

module.exports = router
