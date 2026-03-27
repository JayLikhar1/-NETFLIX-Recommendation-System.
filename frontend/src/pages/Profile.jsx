import { motion } from 'framer-motion'
import { User, Heart, Clock, Star } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function Profile() {
  const { user, favorites, history } = useApp()

  const topGenres = (() => {
    const all = [...favorites, ...history]
    const counts = {}
    all.forEach(item => {
      (item.listed_in || '').split(',').forEach(g => {
        const t = g.trim()
        if (t) counts[t] = (counts[t] || 0) + 1
      })
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5)
  })()

  return (
    <div className="min-h-screen pt-20 px-4 max-w-3xl mx-auto pb-10">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {/* Avatar */}
        <div className="text-center py-10">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-600 to-purple-600 flex items-center justify-center mx-auto mb-4 glow-red">
            <User size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-black text-white/80">{user?.username || 'Netflix User'}</h1>
          <p className="text-white/30 text-sm mt-1">{user?.email || 'user@netflix.com'}</p>
          <p className="text-xs text-white/20 mt-1">Member since {user?.created_at?.split('T')[0] || '2024'}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { icon: Heart, label: 'Favorites', value: favorites.length, color: 'text-red-400' },
            { icon: Clock, label: 'Watched', value: history.length, color: 'text-blue-400' },
            { icon: Star, label: 'Top Genres', value: topGenres.length, color: 'text-yellow-400' },
          ].map(s => (
            <div key={s.label} className="glass rounded-xl p-4 text-center border border-white/5">
              <s.icon size={18} className={`${s.color} mx-auto mb-2`} />
              <div className="text-xl font-black text-white">{s.value}</div>
              <div className="text-xs text-white/30 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Top genres */}
        {topGenres.length > 0 && (
          <div className="glass rounded-2xl p-5 border border-white/5">
            <h2 className="font-bold text-white/60 mb-4 text-sm">Your Top Genres</h2>
            <div className="space-y-3">
              {topGenres.map(([genre, count], i) => (
                <div key={genre} className="flex items-center gap-3">
                  <span className="text-xs text-white/30 w-4">{i + 1}</span>
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-white/60">{genre}</span>
                      <span className="text-white/30">{count}</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(count / topGenres[0][1]) * 100}%` }}
                        transition={{ delay: i * 0.1, duration: 0.6 }}
                        className="h-full bg-gradient-to-r from-red-600 to-purple-600 rounded-full"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
