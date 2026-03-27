import { useState } from 'react'
import { motion } from 'framer-motion'
import { Heart, Clock, Trash2, BookMarked } from 'lucide-react'
import { useApp } from '../context/AppContext'
import ContentCard from '../components/ui/ContentCard'
import Modal from '../components/ui/Modal'
import { historyAPI } from '../utils/api'

export default function Library() {
  const { favorites, history, user, refreshData } = useApp()
  const [tab, setTab] = useState('favorites')
  const [selected, setSelected] = useState(null)

  const clearHistory = async () => {
    if (!user) return
    await historyAPI.clear(user.id)
    refreshData()
  }

  const items = tab === 'favorites' ? favorites : history

  return (
    <div className="min-h-screen pt-20 px-4 max-w-7xl mx-auto pb-10">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <h1 className="text-3xl font-black text-white/80 mb-1">My <span className="gradient-text">Library</span></h1>
        <p className="text-white/30 text-sm">Your saved content and watch history</p>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setTab('favorites')}
          className={`flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl transition-all
            ${tab === 'favorites' ? 'bg-red-600/20 text-red-400 border border-red-500/20' : 'glass text-white/40 border border-white/5'}`}
        >
          <Heart size={14} /> Favorites ({favorites.length})
        </button>
        <button
          onClick={() => setTab('history')}
          className={`flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl transition-all
            ${tab === 'history' ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20' : 'glass text-white/40 border border-white/5'}`}
        >
          <Clock size={14} /> History ({history.length})
        </button>
        {tab === 'history' && history.length > 0 && (
          <button
            onClick={clearHistory}
            className="ml-auto flex items-center gap-1 text-xs text-white/30 hover:text-red-400 transition-colors"
          >
            <Trash2 size={12} /> Clear
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-24 text-white/20"
        >
          <BookMarked size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg font-semibold">
            {tab === 'favorites' ? 'No favorites yet' : 'No watch history'}
          </p>
          <p className="text-sm mt-2">
            {tab === 'favorites' ? 'Heart content to save it here' : 'Click play on any title to track it'}
          </p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {items.map((item, i) => (
            <ContentCard
              key={item.show_id || item.id}
              item={item}
              index={i}
              onClick={setSelected}
            />
          ))}
        </div>
      )}

      <Modal item={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
