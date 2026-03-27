"""
ML Prediction Engine - Content Success & Trending Genre Prediction
Uses Random Forest classifier
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import re


class ContentPredictor:
    def __init__(self, csv_path: str):
        self.df = pd.read_csv(csv_path)
        self._preprocess()
        self._train()

    def _preprocess(self):
        df = self.df.copy()
        for col in ["listed_in", "rating", "type", "country", "description"]:
            df[col] = df[col].fillna("")
        df["release_year"] = pd.to_numeric(df["release_year"], errors="coerce").fillna(2000).astype(int)

        def parse_duration(d):
            if "min" in str(d):
                try:
                    return int(re.search(r"\d+", str(d)).group())
                except:
                    return 90
            elif "Season" in str(d):
                try:
                    return int(re.search(r"\d+", str(d)).group()) * 10
                except:
                    return 10
            return 90

        df["duration_mins"] = df["duration"].apply(parse_duration)
        df["desc_length"] = df["description"].str.len()
        df["genre_count"] = df["listed_in"].apply(lambda x: len(x.split(",")))

        # Encode categoricals
        self.le_rating = LabelEncoder()
        self.le_type = LabelEncoder()
        df["rating_enc"] = self.le_rating.fit_transform(df["rating"])
        df["type_enc"] = self.le_type.fit_transform(df["type"])

        # Synthetic success label: recent + long description + popular rating = success
        popular_ratings = ["TV-MA", "TV-14", "R", "PG-13"]
        df["success"] = (
            (df["release_year"] >= 2015).astype(int) +
            (df["desc_length"] > 100).astype(int) +
            (df["rating"].isin(popular_ratings)).astype(int) +
            (df["genre_count"] >= 2).astype(int)
        )
        df["success_label"] = (df["success"] >= 2).astype(int)

        self.df_processed = df

    def _train(self):
        features = ["release_year", "duration_mins", "desc_length", "genre_count", "rating_enc", "type_enc"]
        X = self.df_processed[features].fillna(0)
        y = self.df_processed["success_label"]

        self.model = RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1)
        self.model.fit(X, y)
        self.feature_names = features

    def predict_success(self, content: dict) -> dict:
        genre_count = len(content.get("genre", "").split(","))
        desc_length = len(content.get("description", "")) if content.get("description") else 80

        duration_str = content.get("duration", "90 min")
        if "min" in str(duration_str):
            try:
                duration_mins = int(re.search(r"\d+", str(duration_str)).group())
            except:
                duration_mins = 90
        else:
            duration_mins = 90

        rating = content.get("rating", "TV-MA")
        content_type = content.get("type", "Movie")

        try:
            rating_enc = self.le_rating.transform([rating])[0]
        except:
            rating_enc = 0
        try:
            type_enc = self.le_type.transform([content_type])[0]
        except:
            type_enc = 0

        X = np.array([[
            int(content.get("release_year", 2020)),
            duration_mins,
            desc_length,
            genre_count,
            rating_enc,
            type_enc
        ]])

        prob = self.model.predict_proba(X)[0]
        success_prob = round(float(prob[1]) * 100, 1)

        importances = dict(zip(self.feature_names, self.model.feature_importances_))

        # Trending genre prediction
        genre_trends = self._get_genre_trends()

        return {
            "title": content.get("title", "Unknown"),
            "success_probability": success_prob,
            "prediction": "High Success" if success_prob >= 60 else "Moderate" if success_prob >= 40 else "Low",
            "confidence": round(float(max(prob)) * 100, 1),
            "feature_importance": {k: round(float(v), 4) for k, v in importances.items()},
            "trending_genres": genre_trends,
            "insights": self._generate_insights(success_prob, content)
        }

    def _get_genre_trends(self):
        df = self.df_processed
        recent = df[df["release_year"] >= 2018]
        all_genres = []
        for g in recent["listed_in"]:
            all_genres.extend([x.strip() for x in g.split(",")])
        from collections import Counter
        counts = Counter(all_genres)
        top = counts.most_common(10)
        return [{"genre": g, "count": c} for g, c in top]

    def _generate_insights(self, prob: float, content: dict) -> list:
        insights = []
        year = int(content.get("release_year", 2020))
        if year >= 2019:
            insights.append("Recent release year boosts discoverability")
        if prob >= 60:
            insights.append("Strong content profile matches trending patterns")
        elif prob < 40:
            insights.append("Consider updating genre tags for better reach")
        genre = content.get("genre", "")
        if "drama" in genre.lower() or "thriller" in genre.lower():
            insights.append("Drama/Thriller genres have high engagement rates")
        return insights
