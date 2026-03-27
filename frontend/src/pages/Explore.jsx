import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Mic, X, Filter, Sparkles, SlidersHorizontal } from 'lucide-react'
import { mlAPI, historyAPI } from '../utils/api'
import { useApp } from '../context/AppContext'
import ContentCard from '../components/ui/ContentCard'
import Carousel from '../components/ui/Carousel'
import Modal from '../components/ui/Modal'

export default function Explore() {
  const { user } = useApp()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [trending, setTrending] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState(null)
  const [listening, setListening] = useState(false)
  const [tab, setTab] = useState('trending')
  const debounceRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    mlAPI.trending().then(r => setTrending(r.data.trending || [])).catch(() => {})
  }, [])

  const doSearch = useCallback(async (q) => {
    if (!q.trim()) { setResults([]); setFilters(null); setTab('trending'); return }
    setLoading(true); setTab('search')
    try {
      const res = await mlAPI.search(q, 40)
      setResults(res.data.results || [])
      setFilters(res.data.filters_detected || {})
      if (user) historyAPI.logSearch(user.id, q, res.data.total || 0).catch(() => {})
    } catch { setResults([]) }
    finally { setLoading(false) }
  }, [user])

  const handleInput = (val) => {
    setQuery(val)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => doSearch(val), 450)
  }

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return
    const rec = new SR()
    rec.lang = 'en-US'
    rec.onstart = () => setListening(true)
    rec.onend = () => setListening(false)
    rec.onresult = (e) => { const t = e.results[0][0].transcript; setQuery(t); doSearch(t) }
    rec.start()
  }

  const displayItems = tab === 'search' ? results : trending

  return (
    <div className="min-h-screen pt-20 pb-16" style={{ background: '#000' }}>
      {/* Header */}
      <div className="px-6 max-w-7xl mx-auto pt-8 mb-8">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-black mb-1">
            <span className="text-white/90">Explore </span>
            <span className="gradient-text">Content</span>
          </h1>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>
            Try: "romantic movies after 2018 under 2 hours" or "Korean thrillers"
          </p>
        </motion.div>
      </div>

      {/* Search bar */}
      <div className="px-6 max-w-7xl mx-auto mb-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative"
        >
          <div
            className="flex items-center gap-3 px-5 py-4 rounded-2xl transition-all duration-300"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: query ? '1px solid rgba(191,90,242,0.3)' : '1px solid rgba(255,255,255,0.07)',
              backdropFilter: 'blur(40px)',
              boxShadow: query ? '0 0 40px rgba(191,90,242,0.1)' : 'none',
            }}
          >
            <Search size={18} style={{ color: query ? '#bf5af2' : 'rgba(255,255,255,0.25)' }} className="shrink-0 transition-colors" />
            <input
              ref={inputRef}
              value={query}
              onChange={e => handleInput(e.target.value)}
              placeholder="Search movies, shows, genres, directors..."
              className="flex-1 bg-transparent text-white/80 placeholder-white/20 outline-none text-sm"
            />
            <AnimatePresence>
              {query && (
                <motion.button initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                  onClick={() => { setQuery(''); setResults([]); setTab('trending') }}>
                  <X size={14} style={{ color: 'rgba(255,255,255,0.3)' }} />
                </motion.button>
              )}
            </AnimatePresence>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={startVoice}
              className="p-1.5 rounded-xl transition-all"
              style={{
                background: listening ? 'rgba(255,45,85,0.2)' : 'transparent',
                color: listening ? '#ff2d55' : 'rgba(255,255,255,0.3)',
              }}
            >
              <Mic size={16} />
            </motion.button>
          </div>

          {/* Detected filters */}
          <AnimatePresence>
            {filters && Object.keys(filters).length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-wrap gap-2 mt-3"
              >
                <span className="flex items-center gap-1 text-xs" style={{ color: 'rgba(255,255,255,0.25)' }}>
                  <Filter size={10} /> Detected:
                </span>
                {Object.entries(filters).map(([k, v]) => (
                  <span key={k} className="pill text-[10px]"
                    style={{ background: 'rgba(10,132,255,0.12)', border: '1px solid rgba(10,132,255,0.25)', color: '#64d2ff' }}>
                    {k}: {Array.isArray(v) ? v.join(', ') : String(v)}
                  </span>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Tabs */}
      <div className="px-6 max-w-7xl mx-auto mb-6 flex gap-2">
        {[
          { id: 'trending', label: '🔥 Trending', color: '#ff9f0a' },
          { id: 'search',   label: `🔍 Results${results.length > 0 ? ` (${results.length})` : ''}`, color: '#bf5af2' },
        ].map(t => (
          <motion.button
            key={t.id}
            whileTap={{ scale: 0.95 }}
            onClick={() => setTab(t.id)}
            className="text-sm font-semibold px-5 py-2 rounded-xl transition-all"
            style={{
              background: tab === t.id ? `${t.color}15` : 'rgba(255,255,255,0.03)',
              border: `1px solid ${tab === t.id ? `${t.color}30` : 'rgba(255,255,255,0.06)'}`,
              color: tab === t.id ? t.color : 'rgba(255,255,255,0.35)',
            }}
          >
            {t.label}
          </motion.button>
        ))}
      </div>

      {/* Content */}
      <div className="px-6 max-w-7xl mx-auto">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array(12).fill(0).map((_, i) => (
              <div key={i} className="rounded-2xl h-52 shimmer" />
            ))}
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {displayItems.map((item, i) => (
              <ContentCard key={item.show_id} item={item} index={i} showScore={tab === 'search'} onClick={setSelected} />
            ))}
          </motion.div>
        )}

        {!loading && displayItems.length === 0 && tab === 'search' && query && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24">
            <Sparkles size={48} className="mx-auto mb-4 opacity-10 text-white" />
            <p className="text-white/30">No results found. Try a different query.</p>
          </motion.div>
        )}
      </div>

      <Modal item={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
