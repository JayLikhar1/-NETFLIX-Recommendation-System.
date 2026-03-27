import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Trophy, Flame, Calendar, Share2, Copy, Check } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { featuresAPI } from '../utils/api'
import toast from 'react-hot-toast'

export default function Achievements() {
  const { user, achievements, streak, favorites, history } = useApp()
  const [digest, setDigest]     = useState(null)
  const [shareToken, setShareToken] = useState(null)
  const [copied, setCopied]     = useState(false)

  useEffect(() => {
    if (!user) return
    featuresAPI.weeklyDigest(user.id).then(r => setDigest(r.data)).catch(() => {})
  }, [user])

  const createShare = async () => {
    if (!user) return
    const r = await featuresAPI.share.create(user.id)
    setShareToken(r.data.token)
  }

  const copyLink = () => {
    const url = `${window.location.origin}/shared/${shareToken}`
    navigator.clipboard.writeText(url)
    setCopied(true)
    toast.success('Link copied!')
    setTimeout(() => setCopied(false), 2000)
  }

  const earned   = achievements.filter(b => b.earned)
  const unearned = achievements.filter(b => !b.earned)

  return (
    <div className="min-h-screen pt-20 pb-16 px-6 max-w-3xl mx-auto" style={{ background: '#000' }}>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="pt-8 mb-8">
        <h1 className="text-4xl font-black mb-1">
          <span className="text-white/90">Achievements </span>
          <span className="gradient-text">& Stats</span>
        </h1>
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>
          Streaks, badges, weekly digest, and watchlist sharing
        </p>
      </motion.div>

      {/* ── Streak ── */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
        className="rounded-2xl p-6 mb-5 flex items-center gap-6"
        style={{ background: 'rgba(255,159,10,0.08)', border: '1px solid rgba(255,159,10,0.2)' }}>
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
          style={{ background: 'rgba(255,159,10,0.15)', border: '1px solid rgba(255,159,10,0.3)' }}>
          🔥
        </motion.div>
        <div className="flex-1">
          <p className="text-xs font-semibold mb-1" style={{ color: 'rgba(255,159,10,0.7)' }}>Current Streak</p>
          <p className="text-4xl font-black text-white">{streak.current_streak} <span className="text-lg font-medium" style={{ color: 'rgba(255,255,255,0.4)' }}>days</span></p>
          <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.3)' }}>Longest: {streak.longest_streak} days</p>
        </div>
        <div className="text-right">
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>Total Watched</p>
          <p className="text-2xl font-black text-white">{history.length}</p>
        </div>
      </motion.div>

      {/* ── Weekly Digest ── */}
      {digest && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="rounded-2xl p-5 mb-5"
          style={{ background: 'rgba(10,132,255,0.06)', border: '1px solid rgba(10,132,255,0.15)' }}>
          <h2 className="text-sm font-bold mb-4 flex items-center gap-2" style={{ color: '#64d2ff' }}>
            <Calendar size={14} /> This Week's Digest
          </h2>
          <div className="grid grid-cols-3 gap-4 mb-4">
            {[
              { label: 'Watched',    value: digest.week_watched,   color: '#0a84ff' },
              { label: 'New Favs',   value: digest.new_favorites,  color: '#ff2d55' },
              { label: 'Day Streak', value: digest.current_streak, color: '#ff9f0a' },
            ].map(s => (
              <div key={s.label} className="text-center rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <p className="text-2xl font-black" style={{ color: s.color }}>{s.value}</p>
                <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.35)' }}>{s.label}</p>
              </div>
            ))}
          </div>
          {digest.top_genres?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <span className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>Top genres:</span>
              {digest.top_genres.map(g => (
                <span key={g.genre} className="text-xs px-2 py-0.5 rounded-full"
                  style={{ background: 'rgba(10,132,255,0.15)', color: '#64d2ff', border: '1px solid rgba(10,132,255,0.2)' }}>
                  {g.genre} ({g.count})
                </span>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* ── Badges earned ── */}
      {earned.length > 0 && (
        <div className="mb-5">
          <h2 className="text-sm font-semibold mb-3" style={{ color: 'rgba(255,255,255,0.5)' }}>
            Earned Badges ({earned.length})
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {earned.map((b, i) => (
              <motion.div key={b.type} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.06 }}
                whileHover={{ y: -4 }}
                className="rounded-2xl p-4 text-center"
                style={{ background: 'rgba(50,215,75,0.08)', border: '1px solid rgba(50,215,75,0.2)' }}>
                <div className="text-3xl mb-2">{b.emoji}</div>
                <p className="text-xs font-bold text-white/80">{b.name}</p>
                <p className="text-[10px] mt-1" style={{ color: 'rgba(255,255,255,0.3)' }}>{b.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* ── Locked badges ── */}
      {unearned.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-semibold mb-3" style={{ color: 'rgba(255,255,255,0.3)' }}>
            Locked ({unearned.length})
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {unearned.map((b, i) => (
              <div key={b.type} className="rounded-2xl p-4 text-center opacity-40"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="text-3xl mb-2 grayscale">{b.emoji}</div>
                <p className="text-xs font-bold text-white/50">{b.name}</p>
                <p className="text-[10px] mt-1" style={{ color: 'rgba(255,255,255,0.2)' }}>{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Share Watchlist ── */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
        className="rounded-2xl p-5"
        style={{ background: 'rgba(191,90,242,0.06)', border: '1px solid rgba(191,90,242,0.15)' }}>
        <h2 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: '#bf5af2' }}>
          <Share2 size={14} /> Share Your Watchlist
        </h2>
        <p className="text-xs mb-4" style={{ color: 'rgba(255,255,255,0.4)' }}>
          Generate a shareable link to your {favorites.length} favorites
        </p>
        {!shareToken ? (
          <motion.button whileTap={{ scale: 0.97 }} onClick={createShare}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
            style={{ background: 'rgba(191,90,242,0.15)', border: '1px solid rgba(191,90,242,0.3)', color: '#bf5af2' }}>
            Generate Share Link
          </motion.button>
        ) : (
          <div className="flex items-center gap-3">
            <div className="flex-1 px-3 py-2 rounded-xl text-xs font-mono truncate"
              style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.08)' }}>
              {window.location.origin}/shared/{shareToken}
            </div>
            <motion.button whileTap={{ scale: 0.9 }} onClick={copyLink}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all"
              style={{ background: copied ? 'rgba(50,215,75,0.2)' : 'rgba(191,90,242,0.15)', border: `1px solid ${copied ? 'rgba(50,215,75,0.3)' : 'rgba(191,90,242,0.3)'}` }}>
              {copied ? <Check size={14} style={{ color: '#32d74b' }} /> : <Copy size={14} style={{ color: '#bf5af2' }} />}
            </motion.button>
          </div>
        )}
      </motion.div>
    </div>
  )
}
