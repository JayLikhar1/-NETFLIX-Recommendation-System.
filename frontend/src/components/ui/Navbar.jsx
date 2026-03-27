import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, BarChart2, Search, MessageCircle, BookMarked, User, Settings, Zap } from 'lucide-react'
import { useApp } from '../../context/AppContext'

const links = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/dashboard', icon: BarChart2, label: 'Analytics' },
  { to: '/explore', icon: Search, label: 'Explore' },
  { to: '/chat', icon: MessageCircle, label: 'AI Chat' },
  { to: '/library', icon: BookMarked, label: 'Library' },
  { to: '/predict', icon: Zap, label: 'Predict' },
  { to: '/profile', icon: User, label: 'Profile' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const { theme } = useApp()

  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <span className="text-xl font-black gradient-text tracking-tight">NETFLIX</span>
          <span className="text-xs text-white/40 font-medium mt-1">AI</span>
        </Link>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-1">
          {links.map(({ to, icon: Icon, label }) => {
            const active = pathname === to
            return (
              <Link key={to} to={to}>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                    ${active
                      ? 'bg-red-600/20 text-red-400 border border-red-500/20'
                      : 'text-white/50 hover:text-white/80 hover:bg-white/5'
                    }`}
                >
                  <Icon size={13} />
                  {label}
                </motion.div>
              </Link>
            )
          })}
        </div>

        {/* Mobile nav */}
        <div className="flex md:hidden items-center gap-1">
          {links.slice(0, 5).map(({ to, icon: Icon }) => {
            const active = pathname === to
            return (
              <Link key={to} to={to}>
                <div className={`p-2 rounded-lg ${active ? 'text-red-400' : 'text-white/40'}`}>
                  <Icon size={16} />
                </div>
              </Link>
            )
          })}
        </div>

        {/* Status dot */}
        <div className="hidden md:flex items-center gap-2 text-xs text-white/30">
          <div className="pulse-dot" />
          <span>Live</span>
        </div>
      </div>
    </motion.nav>
  )
}
