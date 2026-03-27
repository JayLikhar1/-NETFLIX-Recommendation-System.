const express = require("express");
const router = express.Router();
const { v4: uuidv4 } = require("uuid");
const db = require("../db/database");

// GET favorites for user
router.get("/:userId", (req, res) => {
  const favs = db.prepare("SELECT * FROM favorites WHERE user_id = ? ORDER BY added_at DESC").all(req.params.userId);
  res.json(favs);
});

// POST add favorite
router.post("/:userId", (req, res) => {
  const { show_id, title, type, listed_in, release_year, rating, description } = req.body;
  if (!show_id || !title) return res.status(400).json({ error: "show_id and title required" });
  try {
    const id = uuidv4();
    db.prepare(`
      INSERT INTO favorites (id, user_id, show_id, title, type, listed_in, release_year, rating, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.params.userId, show_id, title, type, listed_in, release_year, rating, description);
    res.status(201).json({ id, success: true });
  } catch (e) {
    res.status(409).json({ error: "Already in favorites" });
  }
});

// DELETE remove favorite
router.delete("/:userId/:showId", (req, res) => {
  db.prepare("DELETE FROM favorites WHERE user_id = ? AND show_id = ?").run(req.params.userId, req.params.showId);
  res.json({ success: true });
});

// GET check if favorited
router.get("/:userId/check/:showId", (req, res) => {
  const fav = db.prepare("SELECT id FROM favorites WHERE user_id = ? AND show_id = ?").get(req.params.userId, req.params.showId);
  res.json({ favorited: !!fav });
});

module.exports = router;
