/**
 * Netflix Recommendation System - Node.js Backend
 * Uses sql.js (pure WASM SQLite - no native build tools needed)
 */

require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const compression = require('compression')
const rateLimit = require('express-rate-limit')
const { getDb } = require('./db/database')

const app = express()
const PORT = process.env.PORT || 5000

app.use(helmet({ crossOriginResourcePolicy: false }))
app.use(compression())
app.use(cors({ origin: '*', credentials: true }))
app.use(express.json({ limit: '10mb' }))
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 500 }))

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Netflix Backend', timestamp: new Date().toISOString() })
})

app.use('/api/users', require('./routes/users'))
app.use('/api/favorites', require('./routes/favorites'))
app.use('/api/history', require('./routes/history'))
app.use('/api/ml', require('./routes/ml'))
app.use('/api/features', require('./routes/features'))

app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: 'Internal server error', message: err.message })
})

// Init DB first, then start server
getDb().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Backend running on http://localhost:${PORT}`)
  })
}).catch(err => {
  console.error('Failed to init database:', err)
  process.exit(1)
})
