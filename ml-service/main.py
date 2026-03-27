"""
Netflix Recommendation System - ML Service (FastAPI)
Handles: Recommendations, NLP Search, Predictions, Chatbot
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import os
from dotenv import load_dotenv

load_dotenv()

from recommender import RecommendationEngine
from nlp_search import NLPSearchEngine
from predictor import ContentPredictor
from chatbot import ChatbotService
from analytics import AnalyticsEngine

app = FastAPI(title="Netflix ML Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize engines
print("Loading ML engines...")
recommender = RecommendationEngine("../data/netflix_titles.csv")
nlp_engine = NLPSearchEngine("../data/netflix_titles.csv")
predictor = ContentPredictor("../data/netflix_titles.csv")
chatbot = ChatbotService()
analytics = AnalyticsEngine("../data/netflix_titles.csv")
print("All engines loaded.")


# ─── Request Models ───────────────────────────────────────────────────────────

class RecommendRequest(BaseModel):
    title: str
    n: Optional[int] = 10

class SearchRequest(BaseModel):
    query: str
    limit: Optional[int] = 20

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[dict]] = []

class PredictRequest(BaseModel):
    title: str
    genre: str
    type: str
    release_year: int
    duration: Optional[str] = ""


# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"status": "Netflix ML Service running", "version": "1.0.0"}

@app.get("/health")
def health():
    return {"status": "healthy", "dataset_size": recommender.df_size}

@app.post("/recommend")
def recommend(req: RecommendRequest):
    try:
        results = recommender.get_recommendations(req.title, req.n)
        return {"recommendations": results, "based_on": req.title}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/recommend/trending")
def trending():
    return {"trending": recommender.get_trending()}

@app.get("/recommend/top-rated")
def top_rated():
    return {"top_rated": recommender.get_top_rated()}

@app.post("/search")
def search(req: SearchRequest):
    try:
        results = nlp_engine.search(req.query, req.limit)
        return results
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/chat")
async def chat(req: ChatRequest):
    try:
        response = await chatbot.respond(req.message, req.history)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict")
def predict(req: PredictRequest):
    try:
        result = predictor.predict_success(req.dict())
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/analytics/overview")
def analytics_overview():
    return analytics.get_overview()

@app.get("/analytics/genres")
def analytics_genres():
    return analytics.get_genre_stats()

@app.get("/analytics/yearly")
def analytics_yearly():
    return analytics.get_yearly_stats()

@app.get("/analytics/countries")
def analytics_countries():
    return analytics.get_country_stats()

@app.get("/analytics/duration")
def analytics_duration():
    return analytics.get_duration_stats()

@app.get("/analytics/ratings")
def analytics_ratings():
    return analytics.get_rating_stats()

@app.get("/analytics/trending-genres")
def trending_genres():
    return analytics.get_trending_genres()

@app.get("/analytics/content-lifecycle")
def content_lifecycle():
    return analytics.get_content_lifecycle()

@app.get("/analytics/quality-scores")
def quality_scores():
    return analytics.get_quality_scores()

@app.get("/titles")
def get_titles(limit: int = 50, offset: int = 0, type: Optional[str] = None):
    return recommender.get_titles(limit, offset, type)

@app.get("/titles/{show_id}")
def get_title(show_id: str):
    result = recommender.get_by_id(show_id)
    if not result:
        raise HTTPException(status_code=404, detail="Title not found")
    return result
