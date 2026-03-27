import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis } from 'recharts'

const COLORS = ['#ff2d55','#bf5af2','#0a84ff','#32d74b','#ff9f0a','#64d2ff','#ff375f','#30d158','#0071e3','#ffd60a','#ff6961','#5e5ce6','#ff9f0a','#34c759','#007aff']
const TT = { background: 'rgba(0,0,0,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, color: '#fff', fontSize: 12 }

export default function DashGenre({ data }) {
  if (!data) return <div className="rounded-2xl h-64 shimmer" />
  const top = (data.top_genres || []).slice(0, 15)
  const movieTop = (data.movie_genres || []).slice(0, 8)
  const showTop  = (data.show_genres  || []).slice(0, 8)

  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <h3 className="text-sm font-semibold mb-5" style={{ color: 'rgba(255,255,255,0.5)' }}>Top 15 Genres (All Content)</h3>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={top} layout="vertical">
            <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="genre" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10 }} width={130} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TT} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Bar dataKey="count" radius={[0, 8, 8, 0]} maxBarSize={18}>
              {top.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[{ title: 'Movie Genres', d: movieTop, color: '#0a84ff' }, { title: 'TV Show Genres', d: showTop, color: '#bf5af2' }].map(({ title, d, color }) => (
          <div key={title} className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <h3 className="text-sm font-semibold mb-4" style={{ color: 'rgba(255,255,255,0.5)' }}>{title}</h3>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={d}>
                <PolarGrid stroke="rgba(255,255,255,0.05)" />
                <PolarAngleAxis dataKey="genre" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9 }} />
                <Radar dataKey="count" stroke={color} fill={color} fillOpacity={0.12} strokeWidth={1.5} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        ))}
      </div>
    </div>
  )
}
