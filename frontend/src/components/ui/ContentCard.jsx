import { motion } from 'framer-motion'
import { Heart, Play, Star, Clock, Globe } from 'lucide-react'
import { useApp } from '../../context/AppContext'

const GENRE_THEMES = {
  'Dramas':        { from: '#1a0533', to: '#2d1b69', accent: '#bf5af2' },
  'Comedies':      { from: '#1a1200', to: '#2d2000', accent: '#ff9f0a' },
  'Action':        { from: '#1a0000', to: '#2d0a0a', accent: '#ff2d55' },
  'Thrillers':     { from: '#0a0a1a', to: '#1a1a2d', accent: '#0a84ff' },
  'Horror':        { from: '#0d0010', to: '#1a0020', accent: '#bf5af2' },
  'Documentaries': { from: '#001a0d', to: '#002d1a', accent: '#32d74b' },
  'Anime':         { from: '#1a0020', to: '#2d0033', accent: '#ff375f' },
  'Romance':       { from: '#1a0010', to: '#2d0020', accent: '#ff2d55' },
  'Sci-Fi':        { from: '#001020', to: '#001a33', accent: '#64d2ff' },
  'default':       { from: '#0d0d1a', to: '#1a1a2d', accent: '#bf5af2' },
}

function getTheme(listed_in = '') {
  for (const [key, val] of Object.entries(GENRE_THEMES)) {
    if (listed_in.includes(key)) return val
  }
  return GENRE_THEMES.default
}

export default function ContentCard({ item, onClick, showScore = false, index = 0, size = 'md' }) {
  const { toggleFavorite, isFavorited, addToHistory } = useApp()
  const favorited = isFavorited(item.show_id)
  const theme = getTheme(item.listed_in)

  const isLarge = size === 'lg'
  const height = isLarge ? 'h-52' : 'h-40'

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
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -8, scale: 1.02 }}
      className="relative rounded-2xl overflow-hidden cursor-pointer group"
      style={{
        background: `linear-gradient(145deg, ${theme.from}, ${theme.to})`,
        border: `1px solid ${theme.accent}18`,
        transition: 'transform 0.35s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.35s ease',
      }}
      onClick={() => onClick && onClick(item)}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = `0 20px 60px rgba(0,0,0,0.5), 0 0 40px ${theme.accent}25`
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      {/* Glow orb */}
      <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-20 blur-2xl pointer-events-none"
        style={{ background: theme.accent }} />

      {/* Poster area */}
      <div className={`${height} relative flex items-center justify-center overflow-hidden`}>
        {/* Big letter */}
        <div className="text-7xl font-black opacity-[0.06] select-none"
          style={{ color: theme.accent }}>
          {item.title?.charAt(0)}
        </div>

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex gap-1.5">
          <span className="pill text-[10px]"
            style={{
              background: item.type === 'Movie' ? 'rgba(10,132,255,0.2)' : 'rgba(191,90,242,0.2)',
              border: `1px solid ${item.type === 'Movie' ? 'rgba(10,132,255,0.3)' : 'rgba(191,90,242,0.3)'}`,
              color: item.type === 'Movie' ? '#64d2ff' : '#bf5af2',
            }}>
            {item.type}
          </span>
        </div>

        {item.rating && (
          <div className="absolute top-2.5 right-2.5 pill text-[10px]"
            style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }}>
            {item.rating}
          </div>
        )}

        {/* Hover overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
          className="absolute inset-0 flex items-center justify-center gap-3"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handlePlay}
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ background: theme.accent, boxShadow: `0 0 20px ${theme.accent}60` }}
          >
            <Play size={14} fill="white" className="text-white ml-0.5" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleFav}
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{
              background: favorited ? 'rgba(255,45,85,0.3)' : 'rgba(255,255,255,0.1)',
              border: `1px solid ${favorited ? 'rgba(255,45,85,0.5)' : 'rgba(255,255,255,0.2)'}`,
            }}
          >
            <Heart size={14} className={favorited ? 'fill-red-400 text-red-400' : 'text-white'} />
          </motion.button>
        </motion.div>

        {/* Score badge */}
        {showScore && item.similarity_score !== undefined && (
          <div className="absolute bottom-2 right-2 pill text-[10px]"
            style={{ background: 'rgba(255,159,10,0.2)', border: '1px solid rgba(255,159,10,0.3)', color: '#ff9f0a' }}>
            <Star size={8} fill="currentColor" />
            {Math.round(item.similarity_score * 100)}%
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="text-sm font-semibold text-white/90 truncate leading-tight">{item.title}</h3>
        <div className="flex items-center gap-2 mt-1.5">
          {item.release_year > 0 && (
            <span className="text-[11px]" style={{ color: 'rgba(255,255,255,0.35)' }}>{item.release_year}</span>
          )}
          {item.duration && (
            <span className="flex items-center gap-0.5 text-[11px]" style={{ color: 'rgba(255,255,255,0.25)' }}>
              <Clock size={9} />{item.duration}
            </span>
          )}
        </div>
        {item.listed_in && (
          <p className="text-[10px] mt-1 truncate" style={{ color: theme.accent + '80' }}>
            {item.listed_in.split(',')[0].trim()}
          </p>
        )}
      </div>

      {/* Bottom accent line */}
      <div className="absolute bottom-0 left-0 right-0 h-px opacity-30"
        style={{ background: `linear-gradient(90deg, transparent, ${theme.accent}, transparent)` }} />
    </motion.div>
  )
}
