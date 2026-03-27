import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Gem, Layers } from 'lucide-react'
import { mlAPI } from '../utils/api'
import { useApp } from '../context/AppContext'
import Carousel from '../components/ui/Carousel'
import Modal from '../components/ui/Modal'

const MOODS = [
  { id: 'thrilled',  label: 'Thrilled',  emoji: '😱', color: '#ff2d55' },
  { id: 'relaxed',   label: 'Relaxed',   emoji: '😌', color: '#32d74b' },
  { id: 'emotional', label: 'Emotional', emoji: '🥺', color: '#bf5af2' },
  { id: 'curious',   label: 'Curious',   emoji: '🤔', color: '#0a84ff' },
  { id: 'excited',   label: 'Excited',   emoji: '🤩', color: '#ff9f0a' },
  { id: 'funny',     label: 'Funny',     emoji: '😂', color: '#32d74b' },
  { id: 'dark',      label: 'Dark',      emoji: '🌑', color: '#98989d' },
  { id: 'inspired',  label: 'Inspired',  emoji: '💡', color: '#64d2ff' },
]

export default function Discover() {
  const { history } = useApp()
  const [selectedMood, setSelectedMood] = useState(null)
  const [moodResults, setMoodResults]   = useState([])
  const [hiddenGems, setHiddenGems]     = useState([])
  const [collections, setCollections]   = useState([])
  const [becauseOf, setBecauseOf]       = useState([])
  const [becauseTitle, setBecauseTitle] = useState('')
  const [selected, setSelected]         = useState(null)
  const [loadingMood, setLoadingMood]   = useState(false)

  useEffect(() => {
    mlAPI.hiddenGems(20).then(r => setHiddenGems(r.data.hidden_gems || [])).catch(() => {})
    mlAPI.smartCollections().then(r => setCollections(r.data.collections || [])).catch(() => {})
  }, [])

  // "Because you watched" from most recent history item
  useEffect(() => {
    if (history.length > 0) {
      const last = history[0]
      mlAPI.becauseYouWatched(last.show_id, 12).then(r => {
        setBecauseOf(r.data.recommendations || [])
        setBecauseTitle(last.title)
      }).catch(() => {})
    }
  }, [history])

  const selectMood = async (mood) => {
    setSelectedMood(mood.id)
    setLoadingMood(true)
    try {
      const r = await mlAPI.mood(mood.id, 20)
      setMoodResults(r.data.results || [])
    } catch {}
    setLoadingMood(false)
  }

  return (
    <div className="min-h-screen pt-20 pb-16 px-6 max-w-7xl mx-auto" style={{ background: '#000' }}>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="pt-8 mb-10">
        <h1 className="text-4xl font-black mb-1">
          <span className="text-white/90">Discover </span>
          <span className="gradient-text">More</span>
        </h1>
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>
          Mood-based picks · Hidden gems · Smart collections · Personalized carousels
        </p>
      </motion.div>

      {/* ── Mood Picker ── */}
      <section className="mb-12">
        <h2 className="text-lg font-bold text-white/80 mb-4 flex items-center gap-2">
          <Sparkles size={16} style={{ color: '#bf5af2' }} /> What's your mood?
        </h2>
        <div className="flex flex-wrap gap-3 mb-6">
          {MOODS.map((mood, i) => (
            <motion.button
              key={mood.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.08, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => selectMood(mood)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold transition-all"
              style={{
                background: selectedMood === mood.id ? `${mood.color}20` : 'rgba(255,255,255,0.04)',
                border: `1px solid ${selectedMood === mood.id ? mood.color + '50' : 'rgba(255,255,255,0.08)'}`,
                color: selectedMood === mood.id ? mood.color : 'rgba(255,255,255,0.55)',
                boxShadow: selectedMood === mood.id ? `0 0 20px ${mood.color}25` : 'none',
              }}
            >
              <span className="text-base">{mood.emoji}</span> {mood.label}
            </motion.button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {loadingMood && (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array(6).fill(0).map((_, i) => <div key={i} className="rounded-2xl h-48 shimmer" />)}
            </div>
          )}
          {!loadingMood && moodResults.length > 0 && (
            <motion.div key={selectedMood} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Carousel items={moodResults} title={`${MOODS.find(m=>m.id===selectedMood)?.emoji} ${MOODS.find(m=>m.id===selectedMood)?.label} Picks`} onCardClick={setSelected} />
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* ── Because You Watched ── */}
      {becauseOf.length > 0 && (
        <section className="mb-12">
          <Carousel items={becauseOf} title="Because you watched" subtitle={becauseTitle} onCardClick={setSelected} showScore />
        </section>
      )}

      {/* ── Hidden Gems ── */}
      {hiddenGems.length > 0 && (
        <section className="mb-12">
          <Carousel
            items={hiddenGems}
            title={<span className="flex items-center gap-2"><Gem size={16} style={{ color: '#64d2ff' }} /> Hidden Gems</span>}
            subtitle="High quality, lesser-known titles you might have missed"
            onCardClick={setSelected}
          />
        </section>
      )}

      {/* ── Smart Collections ── */}
      {collections.length > 0 && (
        <section className="mb-12">
          <h2 className="text-lg font-bold text-white/80 mb-6 flex items-center gap-2">
            <Layers size={16} style={{ color: '#ff9f0a' }} /> Smart Collections
          </h2>
          <div className="space-y-10">
            {collections.map(col => (
              <Carousel
                key={col.id}
                items={col.items}
                title={`${col.emoji} ${col.name}`}
                onCardClick={setSelected}
              />
            ))}
          </div>
        </section>
      )}

      <Modal item={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
