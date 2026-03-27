import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ScatterChart, Scatter } from 'recharts'

const COLORS = ['#e50914','#ff6b35','#f59e0b','#22c55e','#06b6d4','#6366f1','#a855f7','#ec4899','#14b8a6','#84cc16']

export default function DashRatings({ data }) {
  if (!data) return <div className="glass rounded-2xl h-64 shimmer" />
  const dist = data.rating_distribution || []
  const byType = data.rating_by_type || []
  const movies = byType.filter(d => d.type === 'Movie').sort((a, b) => b.count - a.count).slice(0, 8)
  const shows = byType.filter(d => d.type === 'TV Show').sort((a, b) => b.count - a.count).slice(0, 8)

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-5 border border-white/5">
        <h3 className="text-sm font-semibold text-white/50 mb-4">Content Rating Distribution</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={dist}>
            <XAxis dataKey="rating" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} />
            <Tooltip contentStyle={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {dist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[{ title: 'Movie Ratings', d: movies }, { title: 'TV Show Ratings', d: shows }].map(({ title, d }) => (
          <div key={title} className="glass rounded-2xl p-5 border border-white/5">
            <h3 className="text-sm font-semibold text-white/50 mb-4">{title}</h3>
            <div className="space-y-2">
              {d.map((item, i) => (
                <div key={item.rating} className="flex items-center gap-3">
                  <span className="text-xs text-white/50 w-14">{item.rating}</span>
                  <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${(item.count / d[0].count) * 100}%`, background: COLORS[i % COLORS.length] }} />
                  </div>
                  <span className="text-xs text-white/30 w-10 text-right">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
