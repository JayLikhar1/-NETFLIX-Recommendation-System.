"""
Content-Based Recommendation Engine using TF-IDF + Cosine Similarity
"""

import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import re


class RecommendationEngine:
    def __init__(self, csv_path: str):
        self.df = pd.read_csv(csv_path)
        self.df_size = len(self.df)
        self._preprocess()
        self._build_tfidf()

    def _preprocess(self):
        df = self.df
        # Fill nulls
        for col in ["director", "cast", "country", "listed_in", "description", "rating"]:
            df[col] = df[col].fillna("")

        # Build combined feature string for TF-IDF
        df["features"] = (
            df["listed_in"].str.replace(",", " ") + " " +
            df["description"] + " " +
            df["director"] + " " +
            df["cast"].apply(lambda x: " ".join(x.split(",")[:5])) + " " +
            df["type"] + " " +
            df["rating"]
        )
        df["features"] = df["features"].str.lower().str.strip()

        # Parse duration to minutes
        def parse_duration(d):
            if "min" in str(d):
                try:
                    return int(re.search(r"\d+", str(d)).group())
                except:
                    return 0
            return 0

        df["duration_mins"] = df["duration"].apply(parse_duration)
        df["release_year"] = pd.to_numeric(df["release_year"], errors="coerce").fillna(0).astype(int)
        self.df = df

    def _build_tfidf(self):
        self.tfidf = TfidfVectorizer(stop_words="english", max_features=5000)
        self.tfidf_matrix = self.tfidf.fit_transform(self.df["features"])
        # Build title index
        self.title_index = pd.Series(self.df.index, index=self.df["title"].str.lower())

    def _row_to_dict(self, row):
        return {
            "show_id": row.get("show_id", ""),
            "type": row.get("type", ""),
            "title": row.get("title", ""),
            "director": row.get("director", ""),
            "cast": row.get("cast", ""),
            "country": row.get("country", ""),
            "date_added": row.get("date_added", ""),
            "release_year": int(row.get("release_year", 0)),
            "rating": row.get("rating", ""),
            "duration": row.get("duration", ""),
            "listed_in": row.get("listed_in", ""),
            "description": row.get("description", ""),
            "duration_mins": int(row.get("duration_mins", 0)),
        }

    def get_recommendations(self, title: str, n: int = 10):
        title_lower = title.lower()
        # Fuzzy match
        matches = [t for t in self.title_index.index if title_lower in t]
        if not matches:
            raise ValueError(f"Title '{title}' not found in dataset")

        idx = self.title_index[matches[0]]
        if isinstance(idx, pd.Series):
            idx = idx.iloc[0]

        sim_scores = cosine_similarity(self.tfidf_matrix[idx], self.tfidf_matrix).flatten()
        sim_indices = sim_scores.argsort()[::-1][1:n+1]

        results = []
        for i in sim_indices:
            row = self.df.iloc[i].to_dict()
            row["similarity_score"] = round(float(sim_scores[i]), 4)
            results.append(self._row_to_dict(row) | {"similarity_score": row["similarity_score"]})
        return results

    def get_trending(self, n: int = 20):
        # Recent + high description length as proxy for trending
        recent = self.df[self.df["release_year"] >= 2019].copy()
        recent["score"] = recent["description"].str.len() / 100 + (recent["release_year"] - 2018)
        top = recent.nlargest(n, "score")
        return [self._row_to_dict(r) for _, r in top.iterrows()]

    def get_top_rated(self, n: int = 20):
        priority = ["TV-MA", "TV-14", "R", "PG-13", "TV-PG", "PG", "G"]
        df = self.df.copy()
        df["rating_rank"] = df["rating"].apply(
            lambda r: priority.index(r) if r in priority else len(priority)
        )
        top = df.nsmallest(n, "rating_rank")
        return [self._row_to_dict(r) for _, r in top.iterrows()]

    def get_titles(self, limit: int = 50, offset: int = 0, type_filter: str = None):
        df = self.df
        if type_filter:
            df = df[df["type"].str.lower() == type_filter.lower()]
        total = len(df)
        page = df.iloc[offset:offset+limit]
        return {
            "total": total,
            "offset": offset,
            "limit": limit,
            "items": [self._row_to_dict(r) for _, r in page.iterrows()]
        }

    def get_by_id(self, show_id: str):
        row = self.df[self.df["show_id"] == show_id]
        if row.empty:
            return None
        return self._row_to_dict(row.iloc[0].to_dict())

    def get_because_you_watched(self, show_id: str, n: int = 10):
        """Personalized 'Because you watched X' recommendations."""
        row = self.df[self.df["show_id"] == show_id]
        if row.empty:
            return []
        idx = row.index[0]
        sim_scores = cosine_similarity(self.tfidf_matrix[idx], self.tfidf_matrix).flatten()
        sim_indices = sim_scores.argsort()[::-1][1:n+1]
        results = []
        for i in sim_indices:
            r = self.df.iloc[i].to_dict()
            r["similarity_score"] = round(float(sim_scores[i]), 4)
            results.append(self._row_to_dict(r) | {"similarity_score": r["similarity_score"]})
        return results

    def get_mood_filtered(self, mood: str, n: int = 20):
        """Return content matching a mood keyword mapping."""
        mood_map = {
            "thrilled":  ["Thrillers", "Action", "Crime", "Horror"],
            "relaxed":   ["Comedies", "Romantic", "Family", "Animation"],
            "emotional": ["Dramas", "Romantic", "International"],
            "curious":   ["Documentaries", "Science", "Nature", "History"],
            "excited":   ["Action", "Adventure", "Sci-Fi", "Fantasy"],
            "funny":     ["Comedies", "Stand-Up", "Anime"],
            "dark":      ["Horror", "Crime", "Thrillers", "Mystery"],
            "inspired":  ["Documentaries", "Sports", "Biographies"],
        }
        genres = mood_map.get(mood.lower(), ["Dramas"])
        pattern = "|".join(genres)
        mask = self.df["listed_in"].str.contains(pattern, case=False, na=False)
        filtered = self.df[mask].copy()
        filtered["score"] = filtered["description"].str.len() / 100 + (filtered["release_year"] - 2000).clip(0)
        top = filtered.nlargest(n, "score")
        return [self._row_to_dict(r) for _, r in top.iterrows()]

    def get_hidden_gems(self, n: int = 20):
        """High quality but lesser-known titles (older or niche genres)."""
        df = self.df.copy()
        niche_genres = ["Documentaries", "International", "Anime", "Independent", "Classic"]
        pattern = "|".join(niche_genres)
        niche_mask = df["listed_in"].str.contains(pattern, case=False, na=False)
        df["gem_score"] = (
            (df["description"].str.len() / 300).clip(0, 1) * 40 +
            niche_mask.astype(int) * 30 +
            ((df["release_year"] - 1990) / 30).clip(0, 1) * 30
        )
        top = df.nlargest(n, "gem_score")
        return [self._row_to_dict(r) for _, r in top.iterrows()]

    def get_by_director(self, director_name: str, n: int = 20):
        """All titles by a specific director."""
        mask = self.df["director"].str.contains(director_name, case=False, na=False)
        results = self.df[mask].head(n)
        return [self._row_to_dict(r) for _, r in results.iterrows()]

    def get_by_cast(self, actor_name: str, n: int = 20):
        """All titles featuring a specific actor."""
        mask = self.df["cast"].str.contains(actor_name, case=False, na=False)
        results = self.df[mask].head(n)
        return [self._row_to_dict(r) for _, r in results.iterrows()]

    def get_smart_collections(self):
        """Auto-generated themed collections."""
        df = self.df
        collections = []

        # 90s Classics
        c90 = df[(df["release_year"] >= 1990) & (df["release_year"] < 2000)].sample(min(10, len(df[(df["release_year"] >= 1990) & (df["release_year"] < 2000)])))
        if len(c90): collections.append({"id": "90s", "name": "90s Classics", "emoji": "📼", "items": [self._row_to_dict(r) for _, r in c90.iterrows()]})

        # Short Films Under 60min
        short = df[(df["duration_mins"] > 0) & (df["duration_mins"] < 60)].sample(min(10, len(df[(df["duration_mins"] > 0) & (df["duration_mins"] < 60)])))
        if len(short): collections.append({"id": "short", "name": "Quick Watches", "emoji": "⚡", "items": [self._row_to_dict(r) for _, r in short.iterrows()]})

        # International Gems
        intl = df[df["listed_in"].str.contains("International", case=False, na=False)].sample(min(10, len(df[df["listed_in"].str.contains("International", case=False, na=False)])))
        if len(intl): collections.append({"id": "intl", "name": "World Cinema", "emoji": "🌍", "items": [self._row_to_dict(r) for _, r in intl.iterrows()]})

        # Binge-worthy Shows (3+ seasons)
        import re as _re
        def seasons(d):
            m = _re.search(r"(\d+)\s+Season", str(d))
            return int(m.group(1)) if m else 0
        df2 = df.copy()
        df2["seasons"] = df2["duration"].apply(seasons)
        binge = df2[df2["seasons"] >= 3].sample(min(10, len(df2[df2["seasons"] >= 3])))
        if len(binge): collections.append({"id": "binge", "name": "Binge-Worthy", "emoji": "🔥", "items": [self._row_to_dict(r) for _, r in binge.iterrows()]})

        # Award Season Picks (TV-MA dramas)
        award = df[df["listed_in"].str.contains("Drama", case=False, na=False) & (df["rating"] == "TV-MA")].sample(min(10, len(df[df["listed_in"].str.contains("Drama", case=False, na=False) & (df["rating"] == "TV-MA")])))
        if len(award): collections.append({"id": "award", "name": "Award Season Picks", "emoji": "🏆", "items": [self._row_to_dict(r) for _, r in award.iterrows()]})

        return collections
