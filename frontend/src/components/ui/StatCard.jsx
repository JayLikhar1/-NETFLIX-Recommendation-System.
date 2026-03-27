import { motion } from 'framer-motion'

const THEMES = {
  red:    { accent: '#ff2d55', bg: 'rgba(255,45,85,0.08)',    border: 'rgba(255,45,85,0.15)' },
  purple: { accent: '#bf5af2', bg: 'rgba(191,90,242,0.08)',   border: 'rgba(191,90,242,0.15)' },
  blue:   { accent: '#0a84ff', bg: 'rgba(10,132,255,0.08)',   border: 'rgba(10,132,255,0.15)' },
  green:  { accent: '#32d74b', bg: 'rgba(50,215,75,0.08)',    border: 'rgba(50,215,75,0.15)' },
  orange: { accent: '#ff9f0a', bg: 'rgba(255,159,10,0.08)',   border: 'rgba(255,159,10,0.15)' },
  cyan:   { accent: '#64d2ff', bg: 'rgba(100,210,255,0.08)',  border: 'rgba(100,210,255,0.15)' },
}

export default function StatCard({ icon: Icon, label, value, sub, color = 'purple', index = 0 }) {
  const t = THEMES[color] || THEMES.purple

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.08, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4, scale: 1.02 }}
      className="relative rounded-2xl p-5 overflow-hidden"
      style={{ background: t.bg, border: `1px solid ${t.border}` }}
    >
      {/* Glow orb */}
      <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full opacity-30 blur-2xl pointer-events-none"
        style={{ background: t.accent }} />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-medium mb-2" style={{ color: 'rgba(255,255,255,0.4)' }}>{label}</p>
          <p className="text-3xl font-black text-white tracking-tight">{value}</p>
          {sub && <p className="text-xs mt-1.5" style={{ color: 'rgba(255,255,255,0.3)' }}>{sub}</p>}
        </div>
        {Icon && (
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: `${t.accent}20`, border: `1px solid ${t.accent}30` }}>
            <Icon size={16} style={{ color: t.accent }} />
          </div>
        )}
      </div>

      {/* Bottom accent */}
      <div className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${t.accent}40, transparent)` }} />
    </motion.div>
  )
}
