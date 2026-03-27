import { motion } from 'framer-motion'

export default function StatCard({ icon: Icon, label, value, sub, color = 'red', index = 0 }) {
  const colors = {
    red: 'from-red-500/10 to-red-900/5 border-red-500/10 text-red-400',
    blue: 'from-blue-500/10 to-blue-900/5 border-blue-500/10 text-blue-400',
    purple: 'from-purple-500/10 to-purple-900/5 border-purple-500/10 text-purple-400',
    green: 'from-green-500/10 to-green-900/5 border-green-500/10 text-green-400',
    orange: 'from-orange-500/10 to-orange-900/5 border-orange-500/10 text-orange-400',
  }
  const cls = colors[color] || colors.red

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className={`glass rounded-xl p-4 bg-gradient-to-br ${cls} border`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-white/40 mb-1">{label}</p>
          <p className="text-2xl font-black text-white">{value}</p>
          {sub && <p className="text-xs text-white/30 mt-1">{sub}</p>}
        </div>
        {Icon && <Icon size={20} className={cls.split(' ').find(c => c.startsWith('text-'))} />}
      </div>
    </motion.div>
  )
}
