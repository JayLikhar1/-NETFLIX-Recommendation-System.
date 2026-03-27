const express = require("express");
const router = express.Router();
const { v4: uuidv4 } = require("uuid");
const db = require("../db/database");

// GET all users (for demo)
router.get("/", (req, res) => {
  const users = db.prepare("SELECT id, username, email, avatar, theme, created_at FROM users").all();
  res.json(users);
});

// GET user by id
router.get("/:id", (req, res) => {
  const user = db.prepare("SELECT id, username, email, avatar, theme, created_at FROM users WHERE id = ?").get(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

// POST create user
router.post("/", (req, res) => {
  const { username, email, avatar = "" } = req.body;
  if (!username || !email) return res.status(400).json({ error: "username and email required" });
  try {
    const id = uuidv4();
    db.prepare("INSERT INTO users (id, username, email, avatar) VALUES (?, ?, ?, ?)").run(id, username, email, avatar);
    res.status(201).json({ id, username, email, avatar });
  } catch (e) {
    res.status(409).json({ error: "Username or email already exists" });
  }
});

// PATCH update user
router.patch("/:id", (req, res) => {
  const { theme, avatar, username } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  db.prepare("UPDATE users SET theme = COALESCE(?, theme), avatar = COALESCE(?, avatar), username = COALESCE(?, username), updated_at = datetime('now') WHERE id = ?")
    .run(theme, avatar, username, req.params.id);
  res.json({ success: true });
});

module.exports = router;
