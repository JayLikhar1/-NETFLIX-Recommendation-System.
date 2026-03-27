/**
 * ML proxy routes - forwards requests to Python FastAPI service
 */

const express = require("express");
const router = express.Router();
const axios = require("axios");

const ML_URL = process.env.ML_SERVICE_URL || "http://localhost:8000";

const mlProxy = async (req, res, path, method = "GET", body = null) => {
  try {
    const config = { method, url: `${ML_URL}${path}`, timeout: 30000 };
    if (body) config.data = body;
    if (req.query && Object.keys(req.query).length) config.params = req.query;
    const response = await axios(config);
    res.json(response.data);
  } catch (err) {
    const status = err.response?.status || 503;
    const message = err.response?.data?.detail || err.message || "ML service unavailable";
    res.status(status).json({ error: message });
  }
};

router.post("/recommend", (req, res) => mlProxy(req, res, "/recommend", "POST", req.body));
router.get("/recommend/trending", (req, res) => mlProxy(req, res, "/recommend/trending"));
router.get("/recommend/top-rated", (req, res) => mlProxy(req, res, "/recommend/top-rated"));
router.post("/search", (req, res) => mlProxy(req, res, "/search", "POST", req.body));
router.post("/chat", (req, res) => mlProxy(req, res, "/chat", "POST", req.body));
router.get("/analytics/overview", (req, res) => mlProxy(req, res, "/analytics/overview"));
router.get("/analytics/genres", (req, res) => mlProxy(req, res, "/analytics/genres"));
router.get("/analytics/yearly", (req, res) => mlProxy(req, res, "/analytics/yearly"));
router.get("/analytics/countries", (req, res) => mlProxy(req, res, "/analytics/countries"));
router.get("/analytics/duration", (req, res) => mlProxy(req, res, "/analytics/duration"));
router.get("/analytics/ratings", (req, res) => mlProxy(req, res, "/analytics/ratings"));
router.get("/analytics/trending-genres", (req, res) => mlProxy(req, res, "/analytics/trending-genres"));
router.get("/analytics/content-lifecycle", (req, res) => mlProxy(req, res, "/analytics/content-lifecycle"));
router.get("/analytics/quality-scores", (req, res) => mlProxy(req, res, "/analytics/quality-scores"));
router.get("/titles/search", (req, res) => mlProxy(req, res, "/titles/search"));
router.get("/titles", (req, res) => mlProxy(req, res, "/titles"));
router.get("/titles/:id", (req, res) => mlProxy(req, res, `/titles/${req.params.id}`));
router.get("/health", (req, res) => mlProxy(req, res, "/health"));

// New feature ML routes
router.get("/recommend/because-you-watched/:showId", (req, res) => mlProxy(req, res, `/recommend/because-you-watched/${req.params.showId}`));
router.get("/recommend/mood/:mood", (req, res) => mlProxy(req, res, `/recommend/mood/${req.params.mood}`));
router.get("/recommend/hidden-gems", (req, res) => mlProxy(req, res, "/recommend/hidden-gems"));
router.get("/recommend/director/:name", (req, res) => mlProxy(req, res, `/recommend/director/${encodeURIComponent(req.params.name)}`));
router.get("/recommend/cast/:name", (req, res) => mlProxy(req, res, `/recommend/cast/${encodeURIComponent(req.params.name)}`));
router.get("/recommend/smart-collections", (req, res) => mlProxy(req, res, "/recommend/smart-collections"));
router.get("/analytics/director-stats", (req, res) => mlProxy(req, res, "/analytics/director-stats"));
router.get("/analytics/decade-stats", (req, res) => mlProxy(req, res, "/analytics/decade-stats"));
router.get("/analytics/sentiment", (req, res) => mlProxy(req, res, "/analytics/sentiment"));
router.get("/analytics/cast-stats", (req, res) => mlProxy(req, res, "/analytics/cast-stats"));

module.exports = router;
