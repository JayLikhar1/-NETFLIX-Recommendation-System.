import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Play, BarChart2, Search, MessageCircle, Zap, Star, TrendingUp } from 'lucide-react'
import { useState, useEffect } from 'react'
import { mlAPI } from '../utils/api'

const features = [
  { icon: Zap, title: 'AI Recommendations', desc: 'TF-IDF + Cosine Similarity engine finds your next binge', color: 'text-red-400' },
  { icon: Search, title: 'NLP Smart Search', desc: 'Natural language queries like "romantic movies after 2018"', color: 'text-blue-400' },
  { icon: MessageCircle, title: 'AI Chatbot', desc: 'Conversational assistant powered by Groq LLM', color: 'text-purple-400' },
  { icon: BarChart2, title: '15 Dashboards', desc: 'Deep analytics on 8000+ Netflix titles', color: 'text-green-400' },
  { icon: TrendingUp, title: 'ML Predictions', desc: 'Random Forest predicts content success probability', color: 'text-orange-400' },
  { icon: Star, title: 'Personalization', desc: 'Watch history, favorites, and tailored picks', color: 'text-yellow-400' },
]

export default function Landing() {
  const [stats, setStats] = useState(null)
  const [trending, setTrending] = useState([])

  useEffect(() => {
    mlAPI.analytics.overview().then(r => setStats(r.data)).catch(() => {})
    mlAPI.trending().then(r => setTrending(r.data.trending?.slice(0, 6) || [])).catch(() => {})
  }, [])

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-600/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-blue-600/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-xs text-white/50 mb-8"
          >
            <div className="pulse-dot" />
            AI-Powered OTT Analytics Platform
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-black mb-4 leading-tight"
          >
            <span className="gradient-text">NETFLIX</span>
            <br />
            <span className="text-white/90">Recommendation</span>
            <br />
            <span className="text-white/40">System</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-white/40 text-lg mb-10 max-w-xl mx-auto"
          >
            Discover content with AI, explore deep analytics, and get personalized recommendations from 8000+ titles.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-wrap gap-4 justify-center"
          >
            <Link to="/explore">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 px-8 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl glow-red transition-colors"
              >
                <Play size={16} fill="white" /> Start Exploring
              </motion.button>
            </Link>
            <Link to="/dashboard">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 px-8 py-3 glass border border-white/10 text-white/70 font-bold rounded-xl hover:border-white/20 transition-all"
              >
                <BarChart2 size={16} /> View Analytics
              </motion.button>
            </Link>
          </motion.div>

          {/* Stats row */}
          {stats && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="flex flex-wrap justify-center gap-8 mt-16 text-center"
            >
              {[
                { label: 'Total Titles', value: stats.total_titles?.toLocaleString() },
                { label: 'Movies', value: stats.movies?.toLocaleString() },
                { label: 'TV Shows', value: stats.tv_shows?.toLocaleString() },
                { label: 'Countries', value: stats.unique_countries },
                { label: 'Genres', value: stats.unique_genres },
              ].map(s => (
                <div key={s.label}>
                  <div className="text-2xl font-black gradient-text">{s.value}</div>
                  <div className="text-xs text-white/30 mt-1">{s.label}</div>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 max-w-6xl mx-auto">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="text-3xl font-black text-center text-white/80 mb-12"
        >
          Everything you need to <span className="gradient-text">discover</span>
        </motion.h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4 }}
              className="glass rounded-xl p-6 border border-white/5"
            >
              <f.icon size={24} className={`${f.color} mb-3`} />
              <h3 className="font-bold text-white/80 mb-2">{f.title}</h3>
              <p className="text-sm text-white/40">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Trending preview */}
      {trending.length > 0 && (
        <section className="py-16 px-4 max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-black text-white/80">Trending Now</h2>
            <Link to="/explore" className="text-sm text-red-400 hover:text-red-300">View all →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {trending.map((item, i) => (
              <motion.div
                key={item.show_id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -4 }}
                className="glass rounded-xl p-3 text-center border border-white/5"
              >
                <div className="text-2xl font-black text-white/10 mb-2">{i + 1}</div>
                <p className="text-xs font-semibold text-white/70 truncate">{item.title}</p>
                <p className="text-[10px] text-white/30 mt-1">{item.type}</p>
              </motion.div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
