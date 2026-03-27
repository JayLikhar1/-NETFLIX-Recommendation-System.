import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, BarChart2, Search, MessageCircle, BookMarked, User, Settings, Compass, Brain, Trophy } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useState, useEffect } from 'react'

const links = [
  { to: '/',             icon: Home,          label: 'Home',         color: '#ff2d55' },
  { to: '/dashboard',    icon: BarChart2,     label: 'Analytics',    color: '#bf5af2' },
  { to: '/explore',      icon: Search,        label: 'Explore',      color: '#0a84ff' },
  { to: '/discover',     icon: Compass,       label: 'Discover',     color: '#32d74b' },
  { to: '/chat',         icon: MessageCircle, label: 'AI Chat',      color: '#ff9f0a' },
  { to: '/library',      icon: BookMarked,    label: 'Library',      color: '#64d2ff' },
  { to: '/intelligence', icon: Brain,         label: 'Intelligence', color: '#ff375f' },
  { to: '/achievements', icon: Trophy,        label: 'Achievements', color: '#ffd60a' },
  { to: '/profile',      icon: User,          label: 'Profile',      color: '#64d2ff' },
  { to: '/settings',     icon: Settings,      label: 'Settings',     color: '#98989d' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const { streak }   = useApp()
  const [scrolled, setScrolled] = useState(false)
  const [hovered, setHovered]   = useState(null)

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
        background: scrolled ? 'rgba(0,0,0,0.8)' : 'transparent',
        backdropFilter: scrolled ? 'blur(40px) saturate(200%)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <motion.div whileHover={{ scale: 1.05 }} className="relative">
            <span className="text-2xl font-black tracking-tighter gradient-text">N</span>
            <span className="text-2xl font-black tracking-tighter text-white/90">ETFLIX</span>
          </motion.div>
          <div className="pill" style={{ background:'rgba(191,90,242,0.12)', border:'1px solid rgba(191,90,242,0.2)', color:'#bf5af2' }}>AI</div>
        </Link>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-0.5">
          {links.map(({ to, icon: Icon, label, color }) => {
            const active = pathname === to
            return (
              <Link key={to} to={to}
                onMouseEnter={() => setHovered(to)}
                onMouseLeave={() => setHovered(null)}>
                <motion.div
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  className="relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all duration-200"
                  style={{
                    color: active ? color : 'rgba(255,255,255,0.4)',
                    background: active ? `${color}15` : hovered === to ? 'rgba(255,255,255,0.04)' : 'transparent',
                    border: active ? `1px solid ${color}30` : '1px solid transparent',
                  }}>
                  <Icon size={12} />
                  {label}
                </motion.div>
              </Link>
            )
          })}
        </div>

        {/* Right: streak + live */}
        <div className="flex items-center gap-3">
          {streak?.current_streak > 0 && (
            <div className="hidden md:flex items-center gap-1.5 pill"
              style={{ background:'rgba(255,159,10,0.1)', border:'1px solid rgba(255,159,10,0.2)' }}>
              <span>🔥</span>
              <span className="text-xs font-bold" style={{ color:'#ff9f0a' }}>{streak.current_streak}</span>
            </div>
          )}
          <div className="hidden md:flex items-center gap-2 pill"
            style={{ background:'rgba(50,215,75,0.08)', border:'1px solid rgba(50,215,75,0.15)' }}>
            <div className="pulse-dot" />
            <span className="text-xs" style={{ color:'#32d74b' }}>Live</span>
          </div>

          {/* Mobile nav */}
          <div className="flex lg:hidden items-center gap-0.5">
            {links.slice(0, 6).map(({ to, icon: Icon, color }) => {
              const active = pathname === to
              return (
                <Link key={to} to={to}>
                  <motion.div whileTap={{ scale: 0.9 }} className="p-2 rounded-xl"
                    style={{ color: active ? color : 'rgba(255,255,255,0.3)' }}>
                    <Icon size={15} />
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
