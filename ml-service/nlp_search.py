"""
NLP Smart Search Engine
Parses natural language queries into structured filters
"""

import pandas as pd
import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


class NLPSearchEngine:
    def __init__(self, csv_path: str):
        self.df = pd.read_csv(csv_path)
        self._preprocess()
        self._build_search_index()

    def _preprocess(self):
        df = self.df
        for col in ["director", "cast", "country", "listed_in", "description", "rating", "type"]:
            df[col] = df[col].fillna("")
        df["release_year"] = pd.to_numeric(df["release_year"], errors="coerce").fillna(0).astype(int)

        def parse_duration(d):
            if "min" in str(d):
                try:
                    return int(re.search(r"\d+", str(d)).group())
                except:
                    return 0
            return 0

        df["duration_mins"] = df["duration"].apply(parse_duration)
        df["search_text"] = (
            df["title"] + " " + df["description"] + " " +
            df["listed_in"] + " " + df["director"] + " " + df["cast"]
        ).str.lower()
        self.df = df

    def _build_search_index(self):
        self.vectorizer = TfidfVectorizer(stop_words="english", max_features=8000, ngram_range=(1, 2))
        self.tfidf_matrix = self.vectorizer.fit_transform(self.df["search_text"])

    def _parse_query(self, query: str) -> dict:
        """Extract structured filters from natural language query"""
        q = query.lower()
        filters = {}

        # Type detection
        if any(w in q for w in ["movie", "film", "movies"]):
            filters["type"] = "Movie"
        elif any(w in q for w in ["show", "series", "tv show", "tv series"]):
            filters["type"] = "TV Show"

        # Year filters
        after_match = re.search(r"after (\d{4})", q)
        before_match = re.search(r"before (\d{4})", q)
        in_match = re.search(r"\bin (\d{4})\b", q)
        if after_match:
            filters["year_after"] = int(after_match.group(1))
        if before_match:
            filters["year_before"] = int(before_match.group(1))
        if in_match:
            filters["year_exact"] = int(in_match.group(1))

        # Duration filters
        under_match = re.search(r"under (\d+)\s*hour", q)
        over_match = re.search(r"over (\d+)\s*hour", q)
        if under_match:
            filters["duration_max"] = int(under_match.group(1)) * 60
        if over_match:
            filters["duration_min"] = int(over_match.group(1)) * 60

        # Genre keywords
        genres = [
            "action", "comedy", "drama", "thriller", "horror", "romance", "romantic",
            "documentary", "animation", "anime", "sci-fi", "science fiction", "crime",
            "mystery", "fantasy", "adventure", "family", "kids", "reality", "stand-up"
        ]
        found_genres = [g for g in genres if g in q]
        if found_genres:
            filters["genres"] = found_genres

        # Rating filters
        ratings = ["pg-13", "pg", "r", "tv-ma", "tv-14", "tv-pg", "g", "nc-17"]
        for r in ratings:
            if r in q:
                filters["rating"] = r.upper()
                break

        # Country
        countries = ["american", "british", "indian", "korean", "japanese", "french", "spanish"]
        country_map = {
            "american": "United States", "british": "United Kingdom",
            "indian": "India", "korean": "South Korea",
            "japanese": "Japan", "french": "France", "spanish": "Spain"
        }
        for c in countries:
            if c in q:
                filters["country"] = country_map[c]
                break

        return filters

    def _apply_filters(self, df: pd.DataFrame, filters: dict) -> pd.DataFrame:
        if "type" in filters:
            df = df[df["type"] == filters["type"]]
        if "year_after" in filters:
            df = df[df["release_year"] > filters["year_after"]]
        if "year_before" in filters:
            df = df[df["release_year"] < filters["year_before"]]
        if "year_exact" in filters:
            df = df[df["release_year"] == filters["year_exact"]]
        if "duration_max" in filters:
            df = df[(df["duration_mins"] > 0) & (df["duration_mins"] <= filters["duration_max"])]
        if "duration_min" in filters:
            df = df[df["duration_mins"] >= filters["duration_min"]]
        if "rating" in filters:
            df = df[df["rating"].str.upper() == filters["rating"]]
        if "country" in filters:
            df = df[df["country"].str.contains(filters["country"], case=False, na=False)]
        if "genres" in filters:
            genre_pattern = "|".join(filters["genres"])
            df = df[df["listed_in"].str.lower().str.contains(genre_pattern, na=False)]
        return df

    def search(self, query: str, limit: int = 20) -> dict:
        filters = self._parse_query(query)
        filtered_df = self._apply_filters(self.df.copy(), filters)

        if filtered_df.empty:
            filtered_df = self.df.copy()

        # TF-IDF semantic search on filtered results
        clean_query = re.sub(
            r"(after|before|under|over|in)\s+\d+|romantic|movies?|shows?|series|\d{4}",
            "", query
        ).strip()

        if clean_query:
            try:
                sub_matrix = self.vectorizer.transform(filtered_df["search_text"])
                q_vec = self.vectorizer.transform([clean_query.lower()])
                scores = cosine_similarity(q_vec, sub_matrix).flatten()
                top_idx = scores.argsort()[::-1][:limit]
                results_df = filtered_df.iloc[top_idx]
                scores_top = scores[top_idx]
            except:
                results_df = filtered_df.head(limit)
                scores_top = [1.0] * len(results_df)
        else:
            results_df = filtered_df.head(limit)
            scores_top = [1.0] * len(results_df)

        items = []
        for i, (_, row) in enumerate(results_df.iterrows()):
            items.append({
                "show_id": row.get("show_id", ""),
                "type": row.get("type", ""),
                "title": row.get("title", ""),
                "director": row.get("director", ""),
                "cast": row.get("cast", ""),
                "country": row.get("country", ""),
                "release_year": int(row.get("release_year", 0)),
                "rating": row.get("rating", ""),
                "duration": row.get("duration", ""),
                "listed_in": row.get("listed_in", ""),
                "description": row.get("description", ""),
                "relevance_score": round(float(scores_top[i]) if i < len(scores_top) else 0, 4),
            })

        return {
            "query": query,
            "filters_detected": filters,
            "total": len(items),
            "results": items
        }
