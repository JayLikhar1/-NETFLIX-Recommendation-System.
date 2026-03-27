"""
ML Prediction Engine - Real dataset-driven success scoring
Uses Random Forest with meaningful features derived from actual Netflix data patterns.
For known titles: returns real dataset stats.
For new titles: predicts based on comparable content in the dataset.
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import cross_val_score
from collections import Counter
import re


class ContentPredictor:
    def __init__(self, csv_path: str):
        self.df = pd.read_csv(csv_path)
        self._preprocess()
        self._build_reference_stats()
        self._train()

    # ─── Preprocessing ────────────────────────────────────────────────────────

    def _preprocess(self):
        df = self.df.copy()
        for col in ["listed_in", "rating", "type", "country", "description", "title", "cast", "director"]:
            df[col] = df[col].fillna("")

        df["release_year"] = pd.to_numeric(df["release_year"], errors="coerce").fillna(0).astype(int)
        df["date_added"]   = pd.to_datetime(df["date_added"], errors="coerce")
        df["year_added"]   = df["date_added"].dt.year.fillna(0).astype(int)

        def parse_duration(d):
            if "min" in str(d):
                m = re.search(r"\d+", str(d))
                return int(m.group()) if m else 90
            elif "Season" in str(d):
                m = re.search(r"\d+", str(d))
                return int(m.group()) * 12 if m else 12  # seasons → episode proxy
            return 90

        df["duration_mins"] = df["duration"].apply(parse_duration)
        df["desc_length"]   = df["description"].str.len().fillna(0)
        df["cast_count"]    = df["cast"].apply(lambda x: len([c for c in x.split(",") if c.strip()]))
        df["genre_count"]   = df["listed_in"].apply(lambda x: len([g for g in x.split(",") if g.strip()]))
        df["has_director"]  = (df["director"].str.strip() != "").astype(int)
        df["is_movie"]      = (df["type"] == "Movie").astype(int)

        # Gap between release and Netflix addition (freshness signal)
        df["gap_years"] = (df["year_added"] - df["release_year"]).clip(0, 30).fillna(5)

        # Genre popularity rank (how often each genre appears in dataset)
        all_genres = []
        for g in df["listed_in"]:
            all_genres.extend([x.strip() for x in g.split(",") if x.strip()])
        genre_counts = Counter(all_genres)
        total_genres = sum(genre_counts.values())

        def genre_popularity(listed_in):
            genres = [x.strip() for x in listed_in.split(",") if x.strip()]
            if not genres:
                return 0.0
            return np.mean([genre_counts.get(g, 0) / total_genres for g in genres])

        df["genre_popularity"] = df["listed_in"].apply(genre_popularity)

        # Rating tier (audience reach proxy)
        rating_tier = {
            "TV-MA": 0.85, "R": 0.80, "TV-14": 0.90, "PG-13": 0.88,
            "TV-PG": 0.75, "PG": 0.72, "G": 0.60, "TV-G": 0.58,
            "TV-Y7": 0.55, "TV-Y": 0.50, "NC-17": 0.40, "NR": 0.50, "UR": 0.48,
        }
        df["rating_reach"] = df["rating"].map(rating_tier).fillna(0.55)

        # Country diversity (international appeal)
        df["country_count"] = df["country"].apply(
            lambda x: len([c for c in x.split(",") if c.strip()])
        ).clip(0, 5)

        # Year recency score (0–1, newer = higher)
        min_yr, max_yr = 1990, 2022
        df["recency_score"] = ((df["release_year"] - min_yr) / (max_yr - min_yr)).clip(0, 1).fillna(0)

        # Description quality (longer + richer = more curated)
        df["desc_quality"] = (df["desc_length"] / 300).clip(0, 1)

        self.df_processed = df
        self.genre_counts = genre_counts
        self.total_genres = total_genres
        self.rating_tier  = rating_tier

    # ─── Reference stats (for known titles) ───────────────────────────────────

    def _build_reference_stats(self):
        df = self.df_processed

        # Genre-level stats: avg recency, avg desc quality, count
        genre_stats = {}
        for _, row in df.iterrows():
            for g in row["listed_in"].split(","):
                g = g.strip()
                if not g:
                    continue
                if g not in genre_stats:
                    genre_stats[g] = {"recency": [], "desc": [], "rating_reach": [], "count": 0}
                genre_stats[g]["recency"].append(row["recency_score"])
                genre_stats[g]["desc"].append(row["desc_quality"])
                genre_stats[g]["rating_reach"].append(row["rating_reach"])
                genre_stats[g]["count"] += 1

        self.genre_stats = {
            g: {
                "avg_recency":      np.mean(v["recency"]),
                "avg_desc":         np.mean(v["desc"]),
                "avg_rating_reach": np.mean(v["rating_reach"]),
                "count":            v["count"],
            }
            for g, v in genre_stats.items()
        }

        # Build title lookup (lowercase → row)
        self.title_lookup = {
            row["title"].lower(): row
            for _, row in df.iterrows()
        }

    # ─── Build training target: composite real score ───────────────────────────

    def _compute_score(self, row):
        """
        Real composite score (0–100) based on actual dataset signals:
        - Recency (30%): newer content scores higher
        - Genre popularity (20%): how popular the genre is on Netflix
        - Description quality (15%): well-described content is better curated
        - Rating reach (15%): audience size proxy
        - Cast richness (10%): more cast info = more notable
        - Country diversity (5%): international appeal
        - Freshness gap (5%): added quickly after release = more relevant
        """
        recency       = float(row["recency_score"])       * 30
        genre_pop     = float(row["genre_popularity"])    * 20 * 5   # normalize 0–0.04 → 0–20
        desc_q        = float(row["desc_quality"])        * 15
        rating_r      = float(row["rating_reach"])        * 15
        cast_r        = min(float(row["cast_count"]) / 10, 1.0) * 10
        country_r     = min(float(row["country_count"]) / 3, 1.0) * 5
        gap_penalty   = max(0, 1 - float(row["gap_years"]) / 10) * 5

        raw = recency + min(genre_pop, 20) + desc_q + rating_r + cast_r + country_r + gap_penalty
        return round(min(raw, 100), 2)

    def _train(self):
        df = self.df_processed.copy()
        df["target_score"] = df.apply(self._compute_score, axis=1)

        features = [
            "recency_score", "genre_popularity", "desc_quality",
            "rating_reach", "cast_count", "genre_count",
            "country_count", "gap_years", "is_movie",
            "has_director", "duration_mins",
        ]

        X = df[features].fillna(0).values
        y = df["target_score"].values

        self.model = RandomForestRegressor(
            n_estimators=200,
            max_depth=12,
            min_samples_leaf=3,
            random_state=42,
            n_jobs=-1,
        )
        self.model.fit(X, y)
        self.feature_names = features

        # Store score distribution for percentile ranking
        self.all_scores = sorted(y)

    # ─── Public predict method ─────────────────────────────────────────────────

    def predict_success(self, content: dict) -> dict:
        title = content.get("title", "").strip()

        # ── If title exists in dataset, use real data ──────────────────────────
        title_lower = title.lower()
        exact_match = None
        for key in self.title_lookup:
            if key == title_lower or title_lower in key:
                exact_match = self.title_lookup[key]
                break

        if exact_match is not None:
            return self._score_from_row(exact_match, is_known=True)

        # ── Otherwise predict from form inputs ────────────────────────────────
        return self._score_from_inputs(content)

    def _score_from_row(self, row, is_known=True) -> dict:
        """Score a known title using its actual dataset features."""
        score = self._compute_score(row)
        percentile = self._percentile(score)

        genre_list = [g.strip() for g in row["listed_in"].split(",") if g.strip()]
        insights = self._real_insights(row, score, genre_list)

        return {
            "title":               row["title"],
            "success_probability": round(score, 1),
            "percentile":          percentile,
            "prediction":          self._label(score),
            "confidence":          round(min(score + 10, 99), 1),
            "is_known_title":      is_known,
            "feature_breakdown": {
                "Recency Score":       round(float(row["recency_score"]) * 100, 1),
                "Genre Popularity":    round(float(row["genre_popularity"]) * 100, 1),
                "Description Quality": round(float(row["desc_quality"]) * 100, 1),
                "Rating Reach":        round(float(row["rating_reach"]) * 100, 1),
                "Cast Richness":       round(min(float(row["cast_count"]) / 10, 1.0) * 100, 1),
            },
            "feature_importance":  {f: round(float(v), 4) for f, v in zip(self.feature_names, self.model.feature_importances_)},
            "trending_genres":     self._get_genre_trends(),
            "insights":            insights,
            "dataset_info": {
                "release_year": int(row["release_year"]),
                "rating":       row["rating"],
                "type":         row["type"],
                "genres":       row["listed_in"],
                "duration":     row.get("duration", ""),
            }
        }

    def _score_from_inputs(self, content: dict) -> dict:
        """Predict score for a new/unknown title from form inputs."""
        genre_str = content.get("genre", "")
        genres    = [g.strip() for g in genre_str.split(",") if g.strip()]

        # Genre popularity
        genre_pop = np.mean([
            self.genre_counts.get(g, 0) / self.total_genres
            for g in genres
        ]) if genres else 0.0

        # Duration
        dur_str = str(content.get("duration", "90 min"))
        if "min" in dur_str:
            m = re.search(r"\d+", dur_str)
            duration_mins = int(m.group()) if m else 90
        else:
            duration_mins = 90

        release_year = int(content.get("release_year", 2020))
        recency      = max(0, min(1, (release_year - 1990) / 32))
        rating       = content.get("rating", "TV-MA")
        rating_reach = self.rating_tier.get(rating, 0.55)
        is_movie     = 1 if content.get("type", "Movie") == "Movie" else 0
        desc_quality = 0.6   # unknown title — assume average
        cast_count   = 5     # assume average
        genre_count  = len(genres) if genres else 1
        country_count = 1
        gap_years    = 1
        has_director = 0

        X = np.array([[
            recency, genre_pop, desc_quality,
            rating_reach, cast_count, genre_count,
            country_count, gap_years, is_movie,
            has_director, duration_mins,
        ]])

        raw_score = float(self.model.predict(X)[0])
        score     = round(min(max(raw_score, 0), 100), 1)
        percentile = self._percentile(score)

        insights = self._input_insights(score, content, genres, release_year)

        return {
            "title":               content.get("title", "Unknown"),
            "success_probability": score,
            "percentile":          percentile,
            "prediction":          self._label(score),
            "confidence":          round(min(score + 8, 95), 1),
            "is_known_title":      False,
            "feature_breakdown": {
                "Recency Score":       round(recency * 100, 1),
                "Genre Popularity":    round(genre_pop * 100, 1),
                "Description Quality": round(desc_quality * 100, 1),
                "Rating Reach":        round(rating_reach * 100, 1),
                "Cast Richness":       50.0,
            },
            "feature_importance":  {f: round(float(v), 4) for f, v in zip(self.feature_names, self.model.feature_importances_)},
            "trending_genres":     self._get_genre_trends(),
            "insights":            insights,
        }

    # ─── Helpers ──────────────────────────────────────────────────────────────

    def _label(self, score: float) -> str:
        if score >= 72:  return "High Success"
        if score >= 50:  return "Moderate"
        if score >= 30:  return "Below Average"
        return "Low"

    def _percentile(self, score: float) -> int:
        """What % of dataset titles score below this."""
        below = sum(1 for s in self.all_scores if s < score)
        return round(below / len(self.all_scores) * 100)

    def _real_insights(self, row, score: float, genres: list) -> list:
        insights = []
        yr = int(row["release_year"])
        if yr >= 2018:
            insights.append(f"Released in {yr} — recent content performs well on streaming")
        elif yr < 2005:
            insights.append(f"Classic from {yr} — niche audience but loyal fanbase")

        if float(row["desc_quality"]) > 0.7:
            insights.append("Rich description signals high editorial curation")
        if float(row["cast_count"]) >= 8:
            insights.append(f"Large cast ({int(row['cast_count'])} members) indicates high production value")
        if float(row["rating_reach"]) >= 0.85:
            insights.append(f"{row['rating']} rating maximizes audience reach")

        top_genre = genres[0] if genres else ""
        if top_genre in self.genre_stats:
            gs = self.genre_stats[top_genre]
            insights.append(f"{top_genre} has {gs['count']} titles on Netflix — {'popular' if gs['count'] > 200 else 'niche'} category")

        if score >= 72:
            insights.append("Top-tier content profile — strong recommendation candidate")
        elif score < 40:
            insights.append("Lower visibility factors — may benefit from better metadata")
        return insights[:4]

    def _input_insights(self, score: float, content: dict, genres: list, year: int) -> list:
        insights = []
        if year >= 2019:
            insights.append(f"Release year {year} aligns with Netflix's recent content push")
        rating = content.get("rating", "")
        if rating in ["TV-MA", "TV-14", "R", "PG-13"]:
            insights.append(f"{rating} rating covers the largest streaming audience segment")
        if genres:
            top = genres[0]
            if top in self.genre_stats:
                cnt = self.genre_stats[top]["count"]
                insights.append(f"{top}: {cnt} similar titles on Netflix — {'high' if cnt > 200 else 'moderate'} competition")
        if score >= 72:
            insights.append("Strong predicted profile — comparable to top-performing content")
        elif score < 40:
            insights.append("Tip: adding more genres and a detailed description improves score")
        return insights[:4]

    def _get_genre_trends(self):
        df = self.df_processed
        recent = df[df["release_year"] >= 2018]
        all_genres = []
        for g in recent["listed_in"]:
            all_genres.extend([x.strip() for x in g.split(",") if x.strip()])
        counts = Counter(all_genres)
        return [{"genre": g, "count": c} for g, c in counts.most_common(10)]
