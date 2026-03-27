import { motion } from 'framer-motion'
import { Moon, Sun, Bell, Shield, Trash2, Info } from 'lucide-react'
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
      items: [
        {
          icon: theme === 'dark' ? Moon : Sun,
          label: 'Theme',
          desc: `Currently ${theme} mode`,
          action: <button onClick={toggleTheme} className={`relative w-12 h-6 rounded-full transition-colors ${theme === 'dark' ? 'bg-red-600' : 'bg-white/20'}`}>
            <motion.div animate={{ x: theme === 'dark' ? 24 : 2 }} className="absolute top-1 w-4 h-4 bg-white rounded-full" />
          </button>
        },
      ]
    },
    {
      title: 'Privacy',
      items: [
        {
          icon: Trash2,
          label: 'Clear Watch History',
          desc: 'Remove all watched titles',
          action: <button onClick={clearHistory} className="text-xs text-red-400 hover:text-red-300 px-3 py-1.5 rounded-lg border border-red-500/20 hover:border-red-500/40 transition-all">Clear</button>
        },
      ]
    },
    {
      title: 'About',
      items: [
        { icon: Info, label: 'Netflix Recommendation System', desc: 'v1.0.0 · MERN + Python ML + Groq AI', action: null },
        { icon: Shield, label: 'Tech Stack', desc: 'React · Node.js · FastAPI · TF-IDF · Random Forest', action: null },
      ]
    }
  ]

  return (
    <div className="min-h-screen pt-20 px-4 max-w-2xl mx-auto pb-10">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <h1 className="text-3xl font-black text-white/80 mb-1">Settings</h1>
        <p className="text-white/30 text-sm">Customize your experience</p>
      </motion.div>

      <div className="space-y-6">
        {sections.map((section, si) => (
          <motion.div key={section.title} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: si * 0.1 }}>
            <h2 className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-3">{section.title}</h2>
            <div className="glass rounded-2xl border border-white/5 overflow-hidden">
              {section.items.map((item, i) => (
                <div key={item.label} className={`flex items-center gap-4 p-4 ${i > 0 ? 'border-t border-white/5' : ''}`}>
                  <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center">
                    <item.icon size={14} className="text-white/40" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-white/70">{item.label}</p>
                    <p className="text-xs text-white/30">{item.desc}</p>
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
