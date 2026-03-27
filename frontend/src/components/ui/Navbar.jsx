import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Home, BarChart2, Search, MessageCircle, BookMarked, User, Settings, Zap } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useState, useEffect } from 'react'

const links = [
  { to: '/',          icon: Home,          label: 'Home',      color: '#ff2d55' },
  { to: '/dashboard', icon: BarChart2,     label: 'Analytics', color: '#bf5af2' },
  { to: '/explore',   icon: Search,        label: 'Explore',   color: '#0a84ff' },
  { to: '/chat',      icon: MessageCircle, label: 'AI Chat',   color: '#32d74b' },
  { to: '/library',   icon: BookMarked,    label: 'Library',   color: '#ff9f0a' },
  { to: '/predict',   icon: Zap,           label: 'Predict',   color: '#ff375f' },
  { to: '/profile',   icon: User,          label: 'Profile',   color: '#64d2ff' },
  { to: '/settings',  icon: Settings,      label: 'Settings',  color: '#98989d' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [hovered, setHovered] = useState(null)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={{
        background: scrolled
          ? 'rgba(0,0,0,0.75)'
          : 'transparent',
        backdropFilter: scrolled ? 'blur(40px) saturate(200%)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="relative"
          >
            <span className="text-2xl font-black tracking-tighter gradient-text">N</span>
            <span className="text-2xl font-black tracking-tighter text-white/90">ETFLIX</span>
            <motion.div
              className="absolute -bottom-0.5 left-0 h-px w-0 group-hover:w-full transition-all duration-500"
              style={{ background: 'linear-gradient(90deg, #ff2d55, #bf5af2, #0a84ff)' }}
            />
          </motion.div>
          <div className="pill" style={{ background: 'rgba(191,90,242,0.12)', border: '1px solid rgba(191,90,242,0.2)', color: '#bf5af2' }}>
            AI
          </div>
        </Link>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-1">
          {links.map(({ to, icon: Icon, label, color }) => {
            const active = pathname === to
            return (
              <Link key={to} to={to}
                onMouseEnter={() => setHovered(to)}
                onMouseLeave={() => setHovered(null)}
              >
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200"
                  style={{
                    color: active ? color : 'rgba(255,255,255,0.4)',
                    background: active ? `${color}15` : hovered === to ? 'rgba(255,255,255,0.04)' : 'transparent',
                    border: active ? `1px solid ${color}30` : '1px solid transparent',
                  }}
                >
                  <Icon size={13} />
                  {label}
                  {active && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute inset-0 rounded-xl"
                      style={{ boxShadow: `0 0 20px ${color}20` }}
                    />
                  )}
                </motion.div>
              </Link>
            )
          })}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 pill"
            style={{ background: 'rgba(50,215,75,0.08)', border: '1px solid rgba(50,215,75,0.15)' }}>
            <div className="pulse-dot" />
            <span className="text-xs" style={{ color: '#32d74b' }}>Live</span>
          </div>

          {/* Mobile menu */}
          <div className="flex md:hidden items-center gap-1">
            {links.slice(0, 5).map(({ to, icon: Icon, color }) => {
              const active = pathname === to
              return (
                <Link key={to} to={to}>
                  <motion.div whileTap={{ scale: 0.9 }}
                    className="p-2 rounded-xl"
                    style={{ color: active ? color : 'rgba(255,255,255,0.3)' }}>
                    <Icon size={16} />
                  </motion.div>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </motion.nav>
  )
}
