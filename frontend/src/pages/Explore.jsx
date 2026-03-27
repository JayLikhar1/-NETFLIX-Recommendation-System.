import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Mic, X, Filter, Sparkles } from 'lucide-react'
import { mlAPI, historyAPI } from '../utils/api'
import { useApp } from '../context/AppContext'
import ContentCard from '../components/ui/ContentCard'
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
  const [tab, setTab] = useState('trending') // trending | search
  const debounceRef = useRef(null)

  useEffect(() => {
    mlAPI.trending().then(r => setTrending(r.data.trending || [])).catch(() => {})
  }, [])

  const doSearch = useCallback(async (q) => {
    if (!q.trim()) { setResults([]); setFilters(null); setTab('trending'); return }
    setLoading(true)
    setTab('search')
    try {
      const res = await mlAPI.search(q, 30)
      setResults(res.data.results || [])
      setFilters(res.data.filters_detected || {})
      if (user) historyAPI.logSearch(user.id, q, res.data.total || 0).catch(() => {})
    } catch { setResults([]) }
    finally { setLoading(false) }
  }, [user])

  const handleInput = (val) => {
    setQuery(val)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => doSearch(val), 500)
  }

  // Voice search
  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return alert('Voice search not supported in this browser')
    const rec = new SR()
    rec.lang = 'en-US'
    rec.onstart = () => setListening(true)
    rec.onend = () => setListening(false)
    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript
      setQuery(transcript)
      doSearch(transcript)
    }
    rec.start()
  }

  const displayItems = tab === 'search' ? results : trending

  return (
    <div className="min-h-screen pt-20 px-4 max-w-7xl mx-auto pb-10">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-black text-white/80 mb-2">Explore <span className="gradient-text">Content</span></h1>
        <p className="text-white/30 text-sm">Search naturally: "romantic movies after 2018 under 2 hours"</p>
      </motion.div>

      {/* Search bar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="relative mb-6"
      >
        <div className="glass-strong rounded-2xl flex items-center gap-3 px-4 py-3 border border-white/10 focus-within:border-red-500/30 transition-colors">
          <Search size={18} className="text-white/30 shrink-0" />
          <input
            value={query}
            onChange={e => handleInput(e.target.value)}
            placeholder="Search movies, shows, genres, directors..."
            className="flex-1 bg-transparent text-white/80 placeholder-white/20 outline-none text-sm"
          />
          {query && (
            <button onClick={() => { setQuery(''); setResults([]); setTab('trending') }}>
              <X size={14} className="text-white/30 hover:text-white/60" />
            </button>
          )}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={startVoice}
            className={`p-1.5 rounded-lg transition-colors ${listening ? 'bg-red-600/30 text-red-400' : 'text-white/30 hover:text-white/60'}`}
          >
            <Mic size={16} />
          </motion.button>
        </div>

        {/* Detected filters */}
        <AnimatePresence>
          {filters && Object.keys(filters).length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-wrap gap-2 mt-3"
            >
              <span className="flex items-center gap-1 text-xs text-white/30"><Filter size={10} /> Detected:</span>
              {Object.entries(filters).map(([k, v]) => (
                <span key={k} className="text-xs px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
                  {k}: {Array.isArray(v) ? v.join(', ') : String(v)}
                </span>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-3 mb-6">
        {['trending', 'search'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`text-sm font-medium px-4 py-1.5 rounded-lg transition-all capitalize
              ${tab === t ? 'bg-red-600/20 text-red-400 border border-red-500/20' : 'text-white/30 hover:text-white/60'}`}
          >
            {t === 'trending' ? '🔥 Trending' : `🔍 Results ${results.length > 0 ? `(${results.length})` : ''}`}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {Array(12).fill(0).map((_, i) => (
            <div key={i} className="glass rounded-xl h-48 shimmer" />
          ))}
        </div>
      )}

      {/* Results */}
      {!loading && (
        <motion.div
          layout
          className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3"
        >
          {displayItems.map((item, i) => (
            <ContentCard
              key={item.show_id}
              item={item}
              index={i}
              showScore={tab === 'search'}
              onClick={setSelected}
            />
          ))}
        </motion.div>
      )}

      {!loading && displayItems.length === 0 && tab === 'search' && query && (
        <div className="text-center py-20 text-white/30">
          <Sparkles size={40} className="mx-auto mb-4 opacity-20" />
          <p>No results found. Try a different query.</p>
        </div>
      )}

      <Modal item={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
