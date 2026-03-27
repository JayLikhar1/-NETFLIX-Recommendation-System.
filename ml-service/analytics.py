"""
Analytics Engine - Powers all 15 dashboards
"""

import pandas as pd
import numpy as np
import re
from collections import Counter


class AnalyticsEngine:
    def __init__(self, csv_path: str):
        self.df = pd.read_csv(csv_path)
        self._preprocess()

    def _preprocess(self):
        df = self.df
        for col in ["listed_in", "rating", "type", "country", "description", "director", "cast"]:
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
        df["desc_length"] = df["description"].str.len()

        # Parse date_added
        df["date_added"] = pd.to_datetime(df["date_added"], errors="coerce")
        df["year_added"] = df["date_added"].dt.year
        df["month_added"] = df["date_added"].dt.month
        self.df = df

    def get_overview(self):
        df = self.df
        movies = len(df[df["type"] == "Movie"])
        shows = len(df[df["type"] == "TV Show"])
        countries = df["country"].apply(lambda x: x.split(",")[0].strip()).nunique()
        genres_all = []
        for g in df["listed_in"]:
            genres_all.extend([x.strip() for x in g.split(",")])
        return {
            "total_titles": len(df),
            "movies": movies,
            "tv_shows": shows,
            "unique_countries": countries,
            "unique_genres": len(set(genres_all)),
            "year_range": {"min": int(df["release_year"].min()), "max": int(df["release_year"].max())},
            "avg_movie_duration": round(df[df["duration_mins"] > 0]["duration_mins"].mean(), 1),
        }

    def get_genre_stats(self):
        genres_all = []
        for g in self.df["listed_in"]:
            genres_all.extend([x.strip() for x in g.split(",")])
        counts = Counter(genres_all)
        top = counts.most_common(20)

        # Genre by type
        genre_by_type = {"Movie": Counter(), "TV Show": Counter()}
        for _, row in self.df.iterrows():
            for g in row["listed_in"].split(","):
                genre_by_type[row["type"]][g.strip()] += 1

        return {
            "top_genres": [{"genre": g, "count": c} for g, c in top],
            "movie_genres": [{"genre": g, "count": c} for g, c in genre_by_type["Movie"].most_common(10)],
            "show_genres": [{"genre": g, "count": c} for g, c in genre_by_type["TV Show"].most_common(10)],
        }

    def get_yearly_stats(self):
        df = self.df[self.df["release_year"] > 1990]
        yearly = df.groupby(["release_year", "type"]).size().reset_index(name="count")
        movies = yearly[yearly["type"] == "Movie"][["release_year", "count"]].rename(columns={"count": "movies"})
        shows = yearly[yearly["type"] == "TV Show"][["release_year", "count"]].rename(columns={"count": "shows"})
        merged = movies.merge(shows, on="release_year", how="outer").fillna(0)
        merged = merged.sort_values("release_year")

        # Added by year
        added = self.df.dropna(subset=["year_added"])
        added_yearly = added.groupby("year_added").size().reset_index(name="count")

        return {
            "by_release_year": merged.to_dict("records"),
            "by_added_year": added_yearly.to_dict("records"),
        }

    def get_country_stats(self):
        country_counts = Counter()
        for c in self.df["country"]:
            primary = c.split(",")[0].strip()
            if primary:
                country_counts[primary] += 1
        top = country_counts.most_common(30)
        return {"top_countries": [{"country": c, "count": n} for c, n in top]}

    def get_duration_stats(self):
        movies = self.df[(self.df["type"] == "Movie") & (self.df["duration_mins"] > 0)]
        bins = [0, 60, 90, 120, 150, 180, 300]
        labels = ["<60min", "60-90min", "90-120min", "120-150min", "150-180min", "180min+"]
        movies = movies.copy()
        movies["bucket"] = pd.cut(movies["duration_mins"], bins=bins, labels=labels)
        dist = movies["bucket"].value_counts().sort_index()

        # TV Show seasons
        shows = self.df[self.df["type"] == "TV Show"].copy()
        def parse_seasons(d):
            m = re.search(r"\d+", str(d))
            return int(m.group()) if m else 1
        shows["seasons"] = shows["duration"].apply(parse_seasons)
        season_dist = shows["seasons"].value_counts().sort_index().head(10)

        return {
            "movie_duration_distribution": [{"bucket": str(k), "count": int(v)} for k, v in dist.items()],
            "avg_movie_duration": round(float(movies["duration_mins"].mean()), 1),
            "median_movie_duration": round(float(movies["duration_mins"].median()), 1),
            "tv_season_distribution": [{"seasons": int(k), "count": int(v)} for k, v in season_dist.items()],
        }

    def get_rating_stats(self):
        rating_counts = self.df["rating"].value_counts().head(15)
        rating_by_type = self.df.groupby(["rating", "type"]).size().reset_index(name="count")
        return {
            "rating_distribution": [{"rating": r, "count": int(c)} for r, c in rating_counts.items()],
            "rating_by_type": rating_by_type.to_dict("records"),
        }

    def get_trending_genres(self):
        recent = self.df[self.df["release_year"] >= 2018]
        genres_by_year = {}
        for year in range(2018, 2022):
            yr_df = recent[recent["release_year"] == year]
            all_g = []
            for g in yr_df["listed_in"]:
                all_g.extend([x.strip() for x in g.split(",")])
            top5 = Counter(all_g).most_common(5)
            genres_by_year[str(year)] = [{"genre": g, "count": c} for g, c in top5]
        return {"trending_by_year": genres_by_year}

    def get_content_lifecycle(self):
        df = self.df.dropna(subset=["year_added"])
        df = df[df["release_year"] > 0]
        df = df.copy()
        df["gap_years"] = df["year_added"] - df["release_year"]
        df = df[df["gap_years"] >= 0]

        avg_gap = round(float(df["gap_years"].mean()), 1)
        gap_dist = df["gap_years"].value_counts().sort_index().head(20)

        # Monthly additions
        monthly = self.df.dropna(subset=["month_added"])
        monthly_counts = monthly["month_added"].value_counts().sort_index()
        month_names = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]

        return {
            "avg_gap_release_to_netflix": avg_gap,
            "gap_distribution": [{"gap": int(k), "count": int(v)} for k, v in gap_dist.items()],
            "monthly_additions": [{"month": month_names[int(m)-1], "count": int(c)} for m, c in monthly_counts.items()],
        }

    def get_quality_scores(self):
        df = self.df.copy()
        # Composite quality score
        df["desc_score"] = (df["desc_length"] / df["desc_length"].max() * 40).fillna(0)
        df["year_score"] = ((df["release_year"] - 1990) / (2022 - 1990) * 30).clip(0, 30).fillna(0)
        popular_ratings = {"TV-MA": 30, "TV-14": 25, "R": 25, "PG-13": 20, "TV-PG": 15, "PG": 15, "G": 10}
        df["rating_score"] = df["rating"].map(popular_ratings).fillna(10)
        df["quality_score"] = (df["desc_score"] + df["year_score"] + df["rating_score"]).round(1)

        top_movies = df[df["type"] == "Movie"].nlargest(10, "quality_score")[["title", "quality_score", "release_year", "rating"]]
        top_shows = df[df["type"] == "TV Show"].nlargest(10, "quality_score")[["title", "quality_score", "release_year", "rating"]]

        return {
            "top_quality_movies": top_movies.to_dict("records"),
            "top_quality_shows": top_shows.to_dict("records"),
            "avg_quality_score": round(float(df["quality_score"].mean()), 1),
        }

    def get_director_stats(self):
        df = self.df[self.df["director"] != ""].copy()
        director_data = {}
        for _, row in df.iterrows():
            for d in row["director"].split(","):
                d = d.strip()
                if not d: continue
                if d not in director_data:
                    director_data[d] = {"titles": 0, "genres": [], "ratings": [], "years": []}
                director_data[d]["titles"] += 1
                director_data[d]["genres"].extend([g.strip() for g in row["listed_in"].split(",")])
                if row["rating"]: director_data[d]["ratings"].append(row["rating"])
                if row["release_year"] > 0: director_data[d]["years"].append(row["release_year"])

        top = sorted(director_data.items(), key=lambda x: x[1]["titles"], reverse=True)[:20]
        return {
            "top_directors": [
                {
                    "director": name,
                    "title_count": v["titles"],
                    "top_genre": Counter(v["genres"]).most_common(1)[0][0] if v["genres"] else "",
                    "avg_year": round(np.mean(v["years"]), 0) if v["years"] else 0,
                    "most_common_rating": Counter(v["ratings"]).most_common(1)[0][0] if v["ratings"] else "",
                }
                for name, v in top
            ]
        }

    def get_decade_stats(self):
        df = self.df[self.df["release_year"] > 0].copy()
        df["decade"] = (df["release_year"] // 10 * 10).astype(str) + "s"
        decade_counts = df.groupby(["decade", "type"]).size().reset_index(name="count")
        decade_genres = {}
        for decade, group in df.groupby("decade"):
            all_g = []
            for g in group["listed_in"]:
                all_g.extend([x.strip() for x in g.split(",") if x.strip()])
            top5 = Counter(all_g).most_common(5)
            decade_genres[decade] = [{"genre": g, "count": c} for g, c in top5]
        return {
            "by_decade": decade_counts.to_dict("records"),
            "genre_by_decade": decade_genres,
        }

    def get_sentiment_stats(self):
        """Simple keyword-based sentiment on descriptions."""
        df = self.df.copy()
        positive_words = ["love", "joy", "triumph", "hope", "friendship", "adventure", "comedy", "laugh", "happy", "inspire"]
        negative_words = ["dark", "murder", "crime", "death", "horror", "terror", "war", "violence", "tragedy", "fear"]
        intense_words  = ["thriller", "suspense", "mystery", "twist", "shocking", "explosive", "intense", "gripping"]

        def score(desc):
            d = desc.lower()
            pos = sum(1 for w in positive_words if w in d)
            neg = sum(1 for w in negative_words if w in d)
            ins = sum(1 for w in intense_words if w in d)
            if ins >= 2: return "Intense"
            if pos > neg: return "Uplifting"
            if neg > pos: return "Dark"
            return "Neutral"

        df["sentiment"] = df["description"].apply(score)
        dist = df["sentiment"].value_counts().to_dict()
        by_genre = {}
        for sent, group in df.groupby("sentiment"):
            all_g = []
            for g in group["listed_in"]:
                all_g.extend([x.strip() for x in g.split(",") if x.strip()])
            by_genre[sent] = Counter(all_g).most_common(5)

        return {
            "distribution": [{"sentiment": k, "count": v} for k, v in dist.items()],
            "genre_by_sentiment": {k: [{"genre": g, "count": c} for g, c in v] for k, v in by_genre.items()},
        }

    def get_cast_stats(self):
        df = self.df[self.df["cast"] != ""].copy()
        actor_counts = Counter()
        for cast in df["cast"]:
            for a in cast.split(","):
                a = a.strip()
                if a: actor_counts[a] += 1
        top = actor_counts.most_common(20)
        return {"top_actors": [{"actor": a, "count": c} for a, c in top]}
