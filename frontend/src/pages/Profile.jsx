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
        const t = g.trim(); if (t) counts[t] = (counts[t] || 0) + 1
      })
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6)
  })()

  const GENRE_COLORS = ['#ff2d55','#bf5af2','#0a84ff','#32d74b','#ff9f0a','#64d2ff']

  return (
    <div className="min-h-screen pt-20 pb-16 px-6 max-w-2xl mx-auto" style={{ background: '#000' }}>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {/* Avatar hero */}
        <div className="text-center py-12">
          <motion.div
            animate={{ boxShadow: ['0 0 30px rgba(191,90,242,0.3)','0 0 60px rgba(191,90,242,0.5)','0 0 30px rgba(191,90,242,0.3)'] }}
            transition={{ repeat: Infinity, duration: 3 }}
            className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-5"
            style={{ background: 'linear-gradient(135deg, #ff2d55, #bf5af2, #0a84ff)' }}
          >
            <User size={32} className="text-white" />
          </motion.div>
          <h1 className="text-2xl font-black text-white/90">{user?.username || 'Netflix User'}</h1>
          <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.3)' }}>{user?.email}</p>
          <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.2)' }}>
            Member since {user?.created_at?.split('T')[0] || '2024'}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { icon: Heart, label: 'Favorites', value: favorites.length, color: '#ff2d55' },
            { icon: Clock, label: 'Watched',   value: history.length,   color: '#0a84ff' },
            { icon: Star,  label: 'Genres',    value: topGenres.length, color: '#ff9f0a' },
          ].map(s => (
            <motion.div key={s.label} whileHover={{ y: -4 }}
              className="rounded-2xl p-4 text-center"
              style={{ background: `${s.color}10`, border: `1px solid ${s.color}20` }}>
              <s.icon size={18} className="mx-auto mb-2" style={{ color: s.color }} />
              <div className="text-2xl font-black text-white">{s.value}</div>
              <div className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.35)' }}>{s.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Top genres */}
        {topGenres.length > 0 && (
          <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <h2 className="text-sm font-semibold mb-5" style={{ color: 'rgba(255,255,255,0.5)' }}>Your Taste Profile</h2>
            <div className="space-y-3.5">
              {topGenres.map(([genre, count], i) => (
                <div key={genre} className="flex items-center gap-3">
                  <span className="text-xs w-4" style={{ color: 'rgba(255,255,255,0.2)' }}>{i + 1}</span>
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span style={{ color: 'rgba(255,255,255,0.6)' }}>{genre}</span>
                      <span style={{ color: 'rgba(255,255,255,0.25)' }}>{count}</span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(count / topGenres[0][1]) * 100}%` }}
                        transition={{ delay: i * 0.1, duration: 0.7, ease: [0.16,1,0.3,1] }}
                        className="h-full rounded-full"
                        style={{ background: GENRE_COLORS[i % GENRE_COLORS.length] }}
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
