import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis } from 'recharts'

const COLORS = ['#e50914','#ff6b35','#f59e0b','#22c55e','#06b6d4','#6366f1','#a855f7','#ec4899','#14b8a6','#84cc16','#f97316','#3b82f6','#8b5cf6','#10b981','#ef4444']

export default function DashGenre({ data }) {
  if (!data) return <div className="glass rounded-2xl h-64 shimmer" />
  const top = (data.top_genres || []).slice(0, 15)
  const movieTop = (data.movie_genres || []).slice(0, 8)
  const showTop = (data.show_genres || []).slice(0, 8)

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-5 border border-white/5">
        <h3 className="text-sm font-semibold text-white/50 mb-4">Top 15 Genres (All Content)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={top} layout="vertical">
            <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} />
            <YAxis type="category" dataKey="genre" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10 }} width={130} />
            <Tooltip contentStyle={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
            <Bar dataKey="count" radius={[0, 6, 6, 0]}>
              {top.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[{ title: 'Movie Genres', d: movieTop }, { title: 'TV Show Genres', d: showTop }].map(({ title, d }) => (
          <div key={title} className="glass rounded-2xl p-5 border border-white/5">
            <h3 className="text-sm font-semibold text-white/50 mb-4">{title}</h3>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={d}>
                <PolarGrid stroke="rgba(255,255,255,0.05)" />
                <PolarAngleAxis dataKey="genre" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9 }} />
                <Radar dataKey="count" stroke="#e50914" fill="#e50914" fillOpacity={0.15} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        ))}
      </div>
    </div>
  )
}
