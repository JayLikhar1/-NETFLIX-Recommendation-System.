"""
AI Chatbot Service using Groq API (llama3)
Falls back to rule-based responses if API key not set
"""

import os
import re
import pandas as pd
from groq import AsyncGroq


SYSTEM_PROMPT = """You are NetflixAI, an intelligent assistant for a Netflix analytics platform.
You help users discover movies and TV shows, explain recommendations, and answer questions about content.
You have access to the Netflix dataset with 8000+ titles.
Be concise, friendly, and helpful. When suggesting content, mention genre, year, and why it's relevant.
Keep responses under 200 words unless asked for detail."""


class ChatbotService:
    def __init__(self):
        api_key = os.getenv("GROQ_API_KEY", "")
        self.use_groq = bool(api_key and api_key != "your_groq_api_key_here")
        if self.use_groq:
            self.client = AsyncGroq(api_key=api_key)
        # Load dataset for rule-based fallback
        try:
            self.df = pd.read_csv("../data/netflix_titles.csv")
            for col in ["listed_in", "description", "title", "type"]:
                self.df[col] = self.df[col].fillna("")
        except:
            self.df = None

    async def respond(self, message: str, history: list) -> dict:
        if self.use_groq:
            return await self._groq_respond(message, history)
        return self._rule_based_respond(message)

    async def _groq_respond(self, message: str, history: list) -> dict:
        messages = [{"role": "system", "content": SYSTEM_PROMPT}]
        for h in history[-6:]:  # last 6 turns
            messages.append({"role": h.get("role", "user"), "content": h.get("content", "")})
        messages.append({"role": "user", "content": message})

        try:
            response = await self.client.chat.completions.create(
                model="llama3-8b-8192",
                messages=messages,
                max_tokens=300,
                temperature=0.7,
            )
            text = response.choices[0].message.content
            suggestions = self._extract_suggestions(message)
            return {"response": text, "suggestions": suggestions, "source": "groq"}
        except Exception as e:
            return self._rule_based_respond(message)

    def _rule_based_respond(self, message: str) -> dict:
        msg = message.lower()
        suggestions = self._extract_suggestions(message)

        if any(w in msg for w in ["recommend", "suggest", "watch", "similar"]):
            response = (
                "I'd love to help you find something great to watch! "
                "Try searching for a title you enjoyed and I'll find similar content. "
                "You can also explore our AI recommendations on the Explore page."
            )
        elif any(w in msg for w in ["trending", "popular", "top"]):
            response = (
                "Check out our Trending Dashboard for the hottest content right now. "
                "Recent hits include dramas, thrillers, and international shows that are dominating viewership."
            )
        elif any(w in msg for w in ["genre", "action", "comedy", "drama", "horror"]):
            genre = next((w for w in ["action", "comedy", "drama", "horror", "thriller", "romance"] if w in msg), "drama")
            response = f"Great taste! {genre.capitalize()} is one of the most popular genres on the platform. Use the search bar to filter by genre and discover hidden gems."
        elif any(w in msg for w in ["hello", "hi", "hey"]):
            response = "Hey there! I'm NetflixAI, your personal entertainment assistant. Ask me to recommend movies, find shows by genre, or explore trending content!"
        elif any(w in msg for w in ["how many", "count", "total"]):
            count = len(self.df) if self.df is not None else 8807
            response = f"The Netflix dataset contains {count} titles including movies and TV shows from around the world."
        else:
            response = (
                "I'm here to help you discover amazing content! You can ask me to recommend movies, "
                "find shows by genre or year, or explain why something was recommended to you."
            )

        return {"response": response, "suggestions": suggestions, "source": "rule-based"}

    def _extract_suggestions(self, message: str) -> list:
        if self.df is None:
            return []
        msg = message.lower()
        genres = ["action", "comedy", "drama", "thriller", "horror", "romance", "documentary", "anime"]
        matched_genre = next((g for g in genres if g in msg), None)
        if matched_genre:
            mask = self.df["listed_in"].str.lower().str.contains(matched_genre, na=False)
            sample = self.df[mask].sample(min(3, mask.sum())).to_dict("records")
            return [{"title": r["title"], "type": r["type"], "listed_in": r["listed_in"]} for r in sample]
        return []
