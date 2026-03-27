import { motion } from 'framer-motion'
import { Heart, Play, Star, Clock } from 'lucide-react'
import { useApp } from '../../context/AppContext'

// Genre → gradient map
const genreColors = {
  'Dramas': 'from-purple-900/60 to-blue-900/60',
  'Comedies': 'from-yellow-900/60 to-orange-900/60',
  'Action': 'from-red-900/60 to-orange-900/60',
  'Thrillers': 'from-gray-900/60 to-red-900/60',
  'Horror': 'from-gray-900/60 to-purple-900/60',
  'Documentaries': 'from-green-900/60 to-teal-900/60',
  'Anime': 'from-pink-900/60 to-purple-900/60',
  'Romance': 'from-pink-900/60 to-red-900/60',
  'default': 'from-gray-900/60 to-slate-900/60',
}

function getGradient(listed_in = '') {
  for (const [key, val] of Object.entries(genreColors)) {
    if (listed_in.includes(key)) return val
  }
  return genreColors.default
}

export default function ContentCard({ item, onClick, showScore = false, index = 0 }) {
  const { toggleFavorite, isFavorited, addToHistory } = useApp()
  const favorited = isFavorited(item.show_id)
  const gradient = getGradient(item.listed_in)

  const handlePlay = (e) => {
    e.stopPropagation()
    addToHistory(item)
    if (onClick) onClick(item)
  }

  const handleFav = (e) => {
    e.stopPropagation()
    toggleFavorite(item)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      whileHover={{ y: -6, scale: 1.02 }}
      className="glass rounded-xl overflow-hidden cursor-pointer card-hover group relative"
      onClick={() => onClick && onClick(item)}
    >
      {/* Poster area */}
      <div className={`h-36 bg-gradient-to-br ${gradient} relative flex items-center justify-center`}>
        <div className="text-4xl opacity-20 font-black text-white">
          {item.title?.charAt(0)}
        </div>
        {/* Type badge */}
        <div className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full
          ${item.type === 'Movie' ? 'bg-blue-500/80' : 'bg-purple-500/80'} text-white`}>
          {item.type}
        </div>
        {/* Rating */}
        {item.rating && (
          <div className="absolute top-2 right-2 text-[10px] font-medium px-1.5 py-0.5 rounded bg-black/50 text-white/70">
            {item.rating}
          </div>
        )}
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handlePlay}
            className="w-9 h-9 rounded-full bg-red-600 flex items-center justify-center glow-red"
          >
            <Play size={14} fill="white" className="text-white ml-0.5" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleFav}
            className={`w-9 h-9 rounded-full flex items-center justify-center border
              ${favorited ? 'bg-red-600/30 border-red-500/50' : 'bg-white/10 border-white/20'}`}
          >
            <Heart size={14} className={favorited ? 'text-red-400 fill-red-400' : 'text-white'} />
          </motion.button>
        </div>
        {/* Similarity score */}
        {showScore && item.similarity_score !== undefined && (
          <div className="absolute bottom-2 right-2 flex items-center gap-1 text-[10px] bg-black/60 px-1.5 py-0.5 rounded text-yellow-400">
            <Star size={9} fill="currentColor" />
            {Math.round(item.similarity_score * 100)}%
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="text-sm font-semibold text-white/90 truncate">{item.title}</h3>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-[11px] text-white/40">{item.release_year || '—'}</span>
          {item.duration && (
            <span className="flex items-center gap-0.5 text-[11px] text-white/30">
              <Clock size={9} /> {item.duration}
            </span>
          )}
        </div>
        <p className="text-[11px] text-white/30 mt-1 line-clamp-2 leading-relaxed">
          {item.listed_in}
        </p>
      </div>
    </motion.div>
  )
}
