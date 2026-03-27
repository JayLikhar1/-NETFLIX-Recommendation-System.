import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { motion } from 'framer-motion'

const COLORS = ['#ff2d55','#bf5af2','#0a84ff','#32d74b','#ff9f0a','#64d2ff','#ff375f','#30d158','#0071e3','#ffd60a']
const TT = { background: 'rgba(0,0,0,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, color: '#fff', fontSize: 12 }

export default function DashRatings({ data }) {
  if (!data) return <div className="rounded-2xl h-64 shimmer" />
  const dist   = data.rating_distribution || []
  const byType = data.rating_by_type || []
  const movies = byType.filter(d => d.type === 'Movie').sort((a,b) => b.count - a.count).slice(0,8)
  const shows  = byType.filter(d => d.type === 'TV Show').sort((a,b) => b.count - a.count).slice(0,8)

  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <h3 className="text-sm font-semibold mb-5" style={{ color: 'rgba(255,255,255,0.5)' }}>Content Rating Distribution</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={dist}>
            <XAxis dataKey="rating" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TT} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Bar dataKey="count" radius={[6,6,0,0]} maxBarSize={50}>
              {dist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[{ title: 'Movie Ratings', d: movies, color: '#0a84ff' }, { title: 'TV Show Ratings', d: shows, color: '#bf5af2' }].map(({ title, d, color }) => (
          <div key={title} className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <h3 className="text-sm font-semibold mb-4" style={{ color: 'rgba(255,255,255,0.5)' }}>{title}</h3>
            <div className="space-y-2.5">
              {d.map((item, i) => (
                <motion.div key={item.rating} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                  className="flex items-center gap-3">
                  <span className="text-xs w-14 font-medium" style={{ color: 'rgba(255,255,255,0.5)' }}>{item.rating}</span>
                  <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: `${(item.count / d[0].count) * 100}%` }}
                      transition={{ delay: i * 0.06 + 0.2, duration: 0.6 }}
                      className="h-full rounded-full" style={{ background: color }} />
                  </div>
                  <span className="text-xs w-10 text-right" style={{ color: 'rgba(255,255,255,0.3)' }}>{item.count}</span>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
