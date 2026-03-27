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
