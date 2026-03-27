import { motion, AnimatePresence } from 'framer-motion'
import { X, Heart, Play, Star, Clock, Globe, User } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { mlAPI } from '../../utils/api'
import { useState, useEffect } from 'react'
import ContentCard from './ContentCard'

export default function Modal({ item, onClose }) {
  const { toggleFavorite, isFavorited, addToHistory } = useApp()
  const [recs, setRecs] = useState([])
  const favorited = isFavorited(item?.show_id)

  useEffect(() => {
    if (!item) return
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
        style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)' }}
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: 'spring', damping: 25 }}
          className="glass-strong rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="relative h-48 bg-gradient-to-br from-red-900/40 to-purple-900/40 rounded-t-2xl flex items-end p-6">
            <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center hover:bg-black/70 transition-colors">
              <X size={14} className="text-white" />
            </button>
            <div>
              <div className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full mb-2
                ${item.type === 'Movie' ? 'bg-blue-500/80' : 'bg-purple-500/80'} text-white`}>
                {item.type}
              </div>
              <h2 className="text-2xl font-black text-white">{item.title}</h2>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {/* Meta */}
            <div className="flex flex-wrap gap-3 text-sm">
              {item.release_year > 0 && (
                <span className="flex items-center gap-1 text-white/50"><Star size={12} />{item.release_year}</span>
              )}
              {item.duration && (
                <span className="flex items-center gap-1 text-white/50"><Clock size={12} />{item.duration}</span>
              )}
              {item.rating && (
                <span className="px-2 py-0.5 rounded bg-white/10 text-white/60 text-xs">{item.rating}</span>
              )}
              {item.country && (
                <span className="flex items-center gap-1 text-white/50"><Globe size={12} />{item.country.split(',')[0]}</span>
              )}
            </div>

            {/* Genres */}
            {item.listed_in && (
              <div className="flex flex-wrap gap-2">
                {item.listed_in.split(',').map(g => (
                  <span key={g} className="text-xs px-2 py-1 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
                    {g.trim()}
                  </span>
                ))}
              </div>
            )}

            {/* Description */}
            {item.description && (
              <p className="text-sm text-white/60 leading-relaxed">{item.description}</p>
            )}

            {/* Director / Cast */}
            {item.director && (
              <p className="text-xs text-white/40"><span className="text-white/60">Director:</span> {item.director}</p>
            )}
            {item.cast && (
              <p className="text-xs text-white/40 line-clamp-2"><span className="text-white/60">Cast:</span> {item.cast}</p>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <motion.button
                whileTap={{ scale: 0.95 }}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-sm transition-colors glow-red"
              >
                <Play size={14} fill="white" /> Watch Now
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleFavorite(item)}
                className={`px-4 py-2.5 rounded-xl border font-semibold text-sm transition-all
                  ${favorited ? 'bg-red-600/20 border-red-500/40 text-red-400' : 'border-white/10 text-white/60 hover:border-white/20'}`}
              >
                <Heart size={14} className={favorited ? 'fill-red-400' : ''} />
              </motion.button>
            </div>

            {/* Similar */}
            {recs.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-white/60 mb-3">Similar Titles</h3>
                <div className="grid grid-cols-3 gap-2">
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
