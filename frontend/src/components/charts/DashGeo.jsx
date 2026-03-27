import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const COLORS = ['#e50914','#ff6b35','#f59e0b','#22c55e','#06b6d4','#6366f1','#a855f7','#ec4899','#14b8a6','#84cc16']

export default function DashGeo({ data }) {
  if (!data) return <div className="glass rounded-2xl h-64 shimmer" />
  const top = (data.top_countries || []).slice(0, 15)

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-5 border border-white/5">
        <h3 className="text-sm font-semibold text-white/50 mb-4">Top 15 Content-Producing Countries</h3>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={top} layout="vertical" margin={{ left: 10 }}>
            <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 11 }} />
            <YAxis type="category" dataKey="country" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} width={110} />
            <Tooltip contentStyle={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
            <Bar dataKey="count" radius={[0, 6, 6, 0]}>
              {top.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {top.slice(0, 5).map((c, i) => (
          <div key={c.country} className="glass rounded-xl p-3 border border-white/5 text-center">
            <div className="text-lg font-black" style={{ color: COLORS[i] }}>#{i + 1}</div>
            <div className="text-xs text-white/60 mt-1 truncate">{c.country}</div>
            <div className="text-xs text-white/30">{c.count} titles</div>
          </div>
        ))}
      </div>
    </div>
  )
}
