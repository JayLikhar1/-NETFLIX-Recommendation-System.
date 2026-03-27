import { useState } from 'react'
import { motion } from 'framer-motion'
import { Heart, Clock, Trash2, BookMarked, Play } from 'lucide-react'
import { useApp } from '../context/AppContext'
import ContentCard from '../components/ui/ContentCard'
import Modal from '../components/ui/Modal'
import { historyAPI } from '../utils/api'

export default function Library() {
  const { favorites, history, continueWatching, user, refreshData, markNotInterested } = useApp()
  const [tab, setTab]       = useState('favorites')
  const [selected, setSelected] = useState(null)

  const clearHistory = async () => {
    if (!user) return
    await historyAPI.clear(user.id)
    refreshData()
  }

  const TABS = [
    { id: 'favorites', label: 'Favorites',         icon: Heart,  count: favorites.length,       color: '#ff2d55' },
    { id: 'history',   label: 'History',            icon: Clock,  count: history.length,         color: '#0a84ff' },
    { id: 'continue',  label: 'Continue Watching',  icon: Play,   count: continueWatching.length, color: '#32d74b' },
  ]

  const items = tab === 'favorites' ? favorites : tab === 'history' ? history : continueWatching

  return (
    <div className="min-h-screen pt-20 pb-16 px-6 max-w-7xl mx-auto" style={{ background: '#000' }}>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="pt-8 mb-8">
        <h1 className="text-4xl font-black mb-1">
          <span className="text-white/90">My </span>
          <span className="gradient-text">Library</span>
        </h1>
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>Your saved content and watch history</p>
      </motion.div>

      <div className="flex items-center gap-3 mb-8">
        {TABS.map(t => (
          <motion.button key={t.id} whileTap={{ scale: 0.95 }} onClick={() => setTab(t.id)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
            style={{
              background: tab === t.id ? `${t.color}15` : 'rgba(255,255,255,0.03)',
              border: `1px solid ${tab === t.id ? `${t.color}30` : 'rgba(255,255,255,0.06)'}`,
              color: tab === t.id ? t.color : 'rgba(255,255,255,0.35)',
            }}>
            <t.icon size={14} /> {t.label}
            <span className="px-1.5 py-0.5 rounded-full text-[10px]"
              style={{ background: tab === t.id ? `${t.color}20` : 'rgba(255,255,255,0.05)' }}>
              {t.count}
            </span>
          </motion.button>
        ))}
        {tab === 'history' && history.length > 0 && (
          <motion.button whileTap={{ scale: 0.95 }} onClick={clearHistory}
            className="ml-auto flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl transition-all"
            style={{ color: 'rgba(255,255,255,0.3)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Trash2 size={12} /> Clear All
          </motion.button>
        )}
      </div>

      {items.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-28">
          <BookMarked size={52} className="mx-auto mb-4" style={{ color: 'rgba(255,255,255,0.08)' }} />
          <p className="text-lg font-semibold" style={{ color: 'rgba(255,255,255,0.2)' }}>
            {tab === 'favorites' ? 'No favorites yet' : 'No watch history'}
          </p>
          <p className="text-sm mt-2" style={{ color: 'rgba(255,255,255,0.15)' }}>
            {tab === 'favorites' ? 'Heart content to save it here' : 'Click play on any title to track it'}
          </p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {items.map((item, i) => (
            <ContentCard key={item.show_id || item.id} item={item} index={i} onClick={setSelected} />
          ))}
        </div>
      )}

      <Modal item={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
