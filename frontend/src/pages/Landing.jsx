import { motion, useScroll, useTransform } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Play, BarChart2, Sparkles, ArrowRight, Zap, Search, MessageCircle, TrendingUp, Star } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { mlAPI } from '../utils/api'
import Carousel from '../components/ui/Carousel'
import Modal from '../components/ui/Modal'

const FEATURES = [
  { icon: Zap,           title: 'AI Recommendations',  desc: 'TF-IDF + Cosine Similarity finds your perfect match',  color: '#ff2d55',  bg: 'rgba(255,45,85,0.08)'   },
  { icon: Search,        title: 'NLP Smart Search',     desc: '"Romantic movies after 2018 under 2 hours" — just ask', color: '#0a84ff',  bg: 'rgba(10,132,255,0.08)'  },
  { icon: MessageCircle, title: 'Groq AI Chatbot',      desc: 'Conversational LLM assistant powered by llama3',       color: '#bf5af2',  bg: 'rgba(191,90,242,0.08)'  },
  { icon: BarChart2,     title: '15 Dashboards',        desc: 'Deep analytics on 8800+ Netflix titles worldwide',     color: '#32d74b',  bg: 'rgba(50,215,75,0.08)'   },
  { icon: TrendingUp,    title: 'ML Predictor',         desc: 'Random Forest predicts content success probability',   color: '#ff9f0a',  bg: 'rgba(255,159,10,0.08)'  },
  { icon: Star,          title: 'Personalization',      desc: 'Watch history, favorites, and tailored picks',         color: '#64d2ff',  bg: 'rgba(100,210,255,0.08)' },
]

function FloatingOrbs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="orb w-[600px] h-[600px] -top-40 -left-40 opacity-20"
        style={{ background: 'radial-gradient(circle, #ff2d55, transparent 70%)' }} />
      <div className="orb w-[500px] h-[500px] top-1/3 -right-32 opacity-15"
        style={{ background: 'radial-gradient(circle, #bf5af2, transparent 70%)', animationDelay: '3s' }} />
      <div className="orb w-[400px] h-[400px] bottom-0 left-1/3 opacity-10"
        style={{ background: 'radial-gradient(circle, #0a84ff, transparent 70%)', animationDelay: '6s' }} />
    </div>
  )
}

export default function Landing() {
  const [stats, setStats] = useState(null)
  const [trending, setTrending] = useState([])
  const [topRated, setTopRated] = useState([])
  const [selected, setSelected] = useState(null)
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '30%'])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])

  useEffect(() => {
    mlAPI.analytics.overview().then(r => setStats(r.data)).catch(() => {})
    mlAPI.trending().then(r => setTrending(r.data.trending || [])).catch(() => {})
    mlAPI.topRated().then(r => setTopRated(r.data.top_rated || [])).catch(() => {})
  }, [])

  return (
    <div className="min-h-screen" style={{ background: '#000' }}>
      {/* ── Hero ── */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <FloatingOrbs />

        {/* Grid lines */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }} />

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 text-center px-6 max-w-5xl mx-auto"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2 mb-8 pill"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
          >
            <div className="pulse-dot" />
            <span className="text-xs text-white/50">AI-Powered OTT Analytics Platform</span>
            <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(191,90,242,0.2)', color: '#bf5af2' }}>v1.0</span>
          </motion.div>

          {/* Headline */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <h1 className="text-6xl md:text-8xl font-black leading-[0.9] tracking-tighter mb-6">
              <span className="gradient-text">NETFLIX</span>
              <br />
              <span className="text-white/90">Recommendation</span>
              <br />
              <span className="text-white/20">System</span>
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-lg md:text-xl text-white/40 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            Discover content with AI intelligence. Explore deep analytics across 8,800+ titles from 86 countries.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="flex flex-wrap gap-4 justify-center mb-16"
          >
            <Link to="/explore">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2.5 px-8 py-3.5 rounded-2xl font-bold text-sm text-white"
                style={{
                  background: 'linear-gradient(135deg, #ff2d55, #bf5af2)',
                  boxShadow: '0 0 40px rgba(255,45,85,0.3), 0 0 80px rgba(191,90,242,0.15)',
                }}
              >
                <Play size={15} fill="white" /> Start Exploring
              </motion.button>
            </Link>
            <Link to="/dashboard">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2.5 px-8 py-3.5 rounded-2xl font-bold text-sm"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'rgba(255,255,255,0.7)',
                  backdropFilter: 'blur(20px)',
                }}
              >
                <BarChart2 size={15} /> View Analytics <ArrowRight size={13} />
              </motion.button>
            </Link>
          </motion.div>

          {/* Stats row */}
          {stats && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-wrap justify-center gap-10"
            >
              {[
                { label: 'Total Titles', value: stats.total_titles?.toLocaleString(), color: '#ff2d55' },
                { label: 'Movies',       value: stats.movies?.toLocaleString(),       color: '#0a84ff' },
                { label: 'TV Shows',     value: stats.tv_shows?.toLocaleString(),     color: '#bf5af2' },
                { label: 'Countries',    value: stats.unique_countries,               color: '#32d74b' },
                { label: 'Genres',       value: stats.unique_genres,                  color: '#ff9f0a' },
              ].map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.7 + i * 0.08 }}
                  className="text-center"
                >
                  <div className="text-3xl font-black" style={{ color: s.color, textShadow: `0 0 30px ${s.color}60` }}>
                    {s.value}
                  </div>
                  <div className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.3)' }}>{s.label}</div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-xs text-white/20">Scroll to explore</span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="w-px h-8 rounded-full"
            style={{ background: 'linear-gradient(to bottom, rgba(255,255,255,0.3), transparent)' }}
          />
        </motion.div>
      </section>

      {/* ── Trending Carousel ── */}
      {trending.length > 0 && (
        <section className="py-16 px-6 max-w-7xl mx-auto">
          <Carousel
            items={trending}
            title="🔥 Trending Now"
            subtitle="Most popular content right now"
            onCardClick={setSelected}
            cardSize="lg"
          />
        </section>
      )}

      {/* ── Features Grid ── */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="text-4xl font-black text-white/90 mb-3">
            Everything you need to <span className="gradient-text">discover</span>
          </h2>
          <p className="text-white/30 text-base">Six powerful AI features in one platform</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -6, scale: 1.01 }}
              className="relative rounded-2xl p-6 overflow-hidden"
              style={{ background: f.bg, border: `1px solid ${f.color}18` }}
            >
              <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full opacity-20 blur-2xl"
                style={{ background: f.color }} />
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                style={{ background: `${f.color}20`, border: `1px solid ${f.color}30` }}>
                <f.icon size={18} style={{ color: f.color }} />
              </div>
              <h3 className="font-bold text-white/85 mb-2">{f.title}</h3>
              <p className="text-sm text-white/40 leading-relaxed">{f.desc}</p>
              <div className="absolute bottom-0 left-0 right-0 h-px"
                style={{ background: `linear-gradient(90deg, transparent, ${f.color}30, transparent)` }} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Top Rated Carousel ── */}
      {topRated.length > 0 && (
        <section className="py-8 pb-20 px-6 max-w-7xl mx-auto">
          <Carousel
            items={topRated}
            title="⭐ Top Rated"
            subtitle="Highest quality content on the platform"
            onCardClick={setSelected}
          />
        </section>
      )}

      <Modal item={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
