// Simple self-hosted team sync server (Node.js + Express)
// Usage: node server.js
// Then set URL to http://localhost:8787 in the app

const express = require('express')
const cors = require('cors')
const app = express()
app.use(cors())
app.use(express.json())

const teams = new Map() // token -> team data

app.get('/team', (req, res) => {
  const token = req.headers['x-team-token']
  if (!token || !teams.has(token)) return res.status(404).json({ error: 'Not found' })
  res.json(teams.get(token))
})

app.put('/team', (req, res) => {
  const token = req.headers['x-team-token']
  if (!token) return res.status(401).json({ error: 'Missing token' })
  teams.set(token, req.body)
  res.json({ success: true })
})

app.listen(8787, () => console.log('Self-hosted sync on http://localhost:8787'))
