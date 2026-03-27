import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { motion } from 'framer-motion'

const COLORS = ['#ff2d55','#bf5af2','#0a84ff','#32d74b','#ff9f0a','#64d2ff','#ff375f','#30d158','#0071e3','#ffd60a','#ff6961','#5e5ce6']
const TT = { background: 'rgba(0,0,0,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff', fontSize: 12 }

export default function DashGeo({ data }) {
  if (!data) return <div className="rounded-2xl h-80 shimmer" />
  const top = (data.top_countries || []).slice(0, 15)

  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <h3 className="text-sm font-semibold mb-5" style={{ color: 'rgba(255,255,255,0.5)' }}>Top 15 Content-Producing Countries</h3>
        <ResponsiveContainer width="100%" height={340}>
          <BarChart data={top} layout="vertical" margin={{ left: 8 }}>
            <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="country" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} width={110} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TT} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Bar dataKey="count" radius={[0, 8, 8, 0]} maxBarSize={20}>
              {top.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {top.slice(0, 5).map((c, i) => (
          <motion.div key={c.country} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.08 }}
            className="rounded-2xl p-4 text-center" style={{ background: `${COLORS[i]}10`, border: `1px solid ${COLORS[i]}20` }}>
            <div className="text-2xl font-black mb-1" style={{ color: COLORS[i] }}>#{i + 1}</div>
            <div className="text-xs font-medium text-white/60 truncate">{c.country}</div>
            <div className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.3)' }}>{c.count} titles</div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
