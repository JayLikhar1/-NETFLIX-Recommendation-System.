import { motion, AnimatePresence } from 'framer-motion'
import { X, Heart, Play, Star, Clock, Globe, User } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { mlAPI } from '../../utils/api'
import { useState, useEffect } from 'react'
import ContentCard from './ContentCard'

const GENRE_THEMES = {
  'Dramas':   { accent: '#bf5af2', from: '#1a0533', to: '#0d0020' },
  'Action':   { accent: '#ff2d55', from: '#1a0000', to: '#0d0008' },
  'Comedies': { accent: '#ff9f0a', from: '#1a1200', to: '#0d0900' },
  'Sci-Fi':   { accent: '#64d2ff', from: '#001020', to: '#000810' },
  'default':  { accent: '#bf5af2', from: '#0d0d1a', to: '#050510' },
}

function getTheme(listed_in = '') {
  for (const [k, v] of Object.entries(GENRE_THEMES)) {
    if (listed_in.includes(k)) return v
  }
  return GENRE_THEMES.default
}

export default function Modal({ item, onClose }) {
  const { toggleFavorite, isFavorited, addToHistory } = useApp()
  const [recs, setRecs] = useState([])
  const favorited = isFavorited(item?.show_id)
  const theme = getTheme(item?.listed_in || '')

  useEffect(() => {
    if (!item) return
    setRecs([])
    mlAPI.recommend(item.title, 6).then(r => setRecs(r.data.recommendations || [])).catch(() => {})
    addToHistory(item)
  }, [item?.show_id])

  if (!item) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(20px)' }}
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.88, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 10 }}
          transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl"
          style={{
            background: `linear-gradient(160deg, ${theme.from}, ${theme.to}, #000)`,
            border: `1px solid ${theme.accent}20`,
            boxShadow: `0 40px 100px rgba(0,0,0,0.8), 0 0 60px ${theme.accent}15`,
          }}
          onClick={e => e.stopPropagation()}
        >
          {/* Hero */}
          <div className="relative h-52 overflow-hidden rounded-t-3xl flex items-end p-6">
            {/* Orbs */}
            <div className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-20 blur-3xl"
              style={{ background: theme.accent }} />
            <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full opacity-10 blur-2xl"
              style={{ background: theme.accent }} />

            {/* Big letter bg */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[160px] font-black opacity-[0.04] select-none leading-none"
                style={{ color: theme.accent }}>
                {item.title?.charAt(0)}
              </span>
            </div>

            <button onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center transition-all"
              style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <X size={14} className="text-white/70" />
            </button>

            <div className="relative z-10">
              <div className="flex gap-2 mb-2">
                <span className="pill text-[10px]"
                  style={{
                    background: item.type === 'Movie' ? 'rgba(10,132,255,0.25)' : 'rgba(191,90,242,0.25)',
                    border: `1px solid ${item.type === 'Movie' ? 'rgba(10,132,255,0.4)' : 'rgba(191,90,242,0.4)'}`,
                    color: item.type === 'Movie' ? '#64d2ff' : '#bf5af2',
                  }}>
                  {item.type}
                </span>
                {item.rating && (
                  <span className="pill text-[10px]"
                    style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.6)' }}>
                    {item.rating}
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-black text-white leading-tight">{item.title}</h2>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* Meta row */}
            <div className="flex flex-wrap gap-3">
              {[
                item.release_year > 0 && { icon: Star, text: item.release_year },
                item.duration && { icon: Clock, text: item.duration },
                item.country && { icon: Globe, text: item.country.split(',')[0] },
              ].filter(Boolean).map((m, i) => (
                <div key={i} className="flex items-center gap-1.5 text-xs"
                  style={{ color: 'rgba(255,255,255,0.4)' }}>
                  <m.icon size={11} style={{ color: theme.accent }} />
                  {m.text}
                </div>
              ))}
            </div>

            {/* Genres */}
            {item.listed_in && (
              <div className="flex flex-wrap gap-2">
                {item.listed_in.split(',').map(g => (
                  <span key={g} className="pill text-[10px]"
                    style={{ background: `${theme.accent}12`, border: `1px solid ${theme.accent}25`, color: theme.accent }}>
                    {g.trim()}
                  </span>
                ))}
              </div>
            )}

            {/* Description */}
            {item.description && (
              <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)' }}>
                {item.description}
              </p>
            )}

            {/* Credits */}
            <div className="space-y-1.5">
              {item.director && (
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
                  <span style={{ color: 'rgba(255,255,255,0.55)' }}>Director: </span>{item.director}
                </p>
              )}
              {item.cast && (
                <p className="text-xs line-clamp-2" style={{ color: 'rgba(255,255,255,0.35)' }}>
                  <span style={{ color: 'rgba(255,255,255,0.55)' }}>Cast: </span>{item.cast}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm text-white"
                style={{
                  background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent}99)`,
                  boxShadow: `0 0 30px ${theme.accent}40`,
                }}
              >
                <Play size={14} fill="white" /> Watch Now
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleFavorite(item)}
                className="px-5 py-3 rounded-2xl font-bold text-sm transition-all"
                style={{
                  background: favorited ? 'rgba(255,45,85,0.2)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${favorited ? 'rgba(255,45,85,0.4)' : 'rgba(255,255,255,0.1)'}`,
                  color: favorited ? '#ff2d55' : 'rgba(255,255,255,0.5)',
                }}
              >
                <Heart size={14} className={favorited ? 'fill-current' : ''} />
              </motion.button>
            </div>

            {/* Similar */}
            {recs.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold mb-3" style={{ color: 'rgba(255,255,255,0.4)' }}>
                  Similar Titles
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  {recs.slice(0, 3).map((r, i) => (
                    <ContentCard key={r.show_id} item={r} index={i} showScore />
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
