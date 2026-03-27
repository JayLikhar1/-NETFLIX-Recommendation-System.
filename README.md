# Netflix Recommendation System 🎬

AI-powered OTT Analytics & Recommendation Platform built with MERN (no MongoDB) + Python ML + Groq LLM.

## Stack
- **Frontend**: React + Vite + Tailwind CSS + Framer Motion + Recharts
- **Backend**: Node.js + Express + SQLite (better-sqlite3)
- **ML Service**: Python FastAPI + scikit-learn (TF-IDF, Random Forest)
- **AI**: Groq API (llama3-8b)
- **Dataset**: Netflix Titles CSV (8800+ titles)

## Quick Start

### 1. ML Service (Python)
```bash
cd ml-service
pip install -r requirements.txt
cp .env.example .env   # add your GROQ_API_KEY
uvicorn main:app --reload --port 8000
```

### 2. Backend (Node.js)
```bash
cd backend
npm install
npm start   # runs on port 5000
```

### 3. Frontend (React)
```bash
cd frontend
npm install
npm run dev   # runs on port 3000
```

Open http://localhost:3000

## Features
- AI Recommendations (TF-IDF + Cosine Similarity)
- NLP Smart Search ("romantic movies after 2018 under 2 hours")
- AI Chatbot (Groq LLM)
- ML Success Predictor (Random Forest)
- 9 Analytics Dashboards
- Favorites & Watch History (SQLite)
- Voice Search (Web Speech API)
- Dark/Light theme

## Deployment
- Frontend: Firebase Hosting
- Backend: Render
- ML Service: Render
