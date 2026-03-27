import { motion } from 'framer-motion'
import { Moon, Sun, Trash2, Info, Shield, Cpu } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { historyAPI } from '../utils/api'
import toast from 'react-hot-toast'

export default function Settings() {
  const { theme, toggleTheme, user, refreshData } = useApp()

  const clearHistory = async () => {
    if (!user) return
    await historyAPI.clear(user.id)
    refreshData()
    toast.success('Watch history cleared')
  }

  const sections = [
    {
      title: 'Appearance',
      items: [{
        icon: theme === 'dark' ? Moon : Sun,
        label: 'Theme',
        desc: `Currently ${theme} mode`,
        color: '#bf5af2',
        action: (
          <motion.button onClick={toggleTheme} whileTap={{ scale: 0.95 }}
            className="relative w-12 h-6 rounded-full transition-colors"
            style={{ background: theme === 'dark' ? '#bf5af2' : 'rgba(255,255,255,0.15)' }}>
            <motion.div animate={{ x: theme === 'dark' ? 26 : 2 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-md" />
          </motion.button>
        )
      }]
    },
    {
      title: 'Data & Privacy',
      items: [{
        icon: Trash2,
        label: 'Clear Watch History',
        desc: 'Remove all watched titles from your history',
        color: '#ff2d55',
        action: (
          <motion.button onClick={clearHistory} whileTap={{ scale: 0.95 }}
            className="text-xs px-3 py-1.5 rounded-xl transition-all"
            style={{ background: 'rgba(255,45,85,0.1)', border: '1px solid rgba(255,45,85,0.2)', color: '#ff2d55' }}>
            Clear
          </motion.button>
        )
      }]
    },
    {
      title: 'About',
      items: [
        { icon: Info,   label: 'Netflix Recommendation System', desc: 'v1.0.0 · AI-Powered OTT Analytics Platform', color: '#32d74b', action: null },
        { icon: Cpu,    label: 'ML Stack',   desc: 'TF-IDF · Cosine Similarity · Random Forest · Groq llama3', color: '#0a84ff', action: null },
        { icon: Shield, label: 'Tech Stack', desc: 'React · Node.js · FastAPI · SQLite · Tailwind · Framer Motion', color: '#ff9f0a', action: null },
      ]
    }
  ]

  return (
    <div className="min-h-screen pt-20 pb-16 px-6 max-w-2xl mx-auto" style={{ background: '#000' }}>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="pt-8 mb-8">
        <h1 className="text-4xl font-black mb-1 text-white/90">Settings</h1>
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>Customize your experience</p>
      </motion.div>

      <div className="space-y-6">
        {sections.map((section, si) => (
          <motion.div key={section.title} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: si * 0.1 }}>
            <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'rgba(255,255,255,0.2)' }}>
              {section.title}
            </p>
            <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
              {section.items.map((item, i) => (
                <div key={item.label}
                  className="flex items-center gap-4 p-4"
                  style={{ borderTop: i > 0 ? '1px solid rgba(255,255,255,0.04)' : 'none', background: 'rgba(255,255,255,0.02)' }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: `${item.color}15`, border: `1px solid ${item.color}20` }}>
                    <item.icon size={15} style={{ color: item.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.75)' }}>{item.label}</p>
                    <p className="text-xs mt-0.5 truncate" style={{ color: 'rgba(255,255,255,0.3)' }}>{item.desc}</p>
                  </div>
                  {item.action}
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
