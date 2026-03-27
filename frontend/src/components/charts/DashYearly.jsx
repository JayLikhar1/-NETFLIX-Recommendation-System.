import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts'

export default function DashYearly({ data }) {
  if (!data) return <div className="glass rounded-2xl h-64 shimmer" />
  const byRelease = (data.by_release_year || []).filter(d => d.release_year >= 2000)
  const byAdded = data.by_added_year || []

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-5 border border-white/5">
        <h3 className="text-sm font-semibold text-white/50 mb-4">Content Released Per Year (2000–2021)</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={byRelease}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
            <XAxis dataKey="release_year" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} />
            <Tooltip contentStyle={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
            <Legend wrapperStyle={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }} />
            <Bar dataKey="movies" fill="#e50914" radius={[3, 3, 0, 0]} name="Movies" />
            <Bar dataKey="shows" fill="#6366f1" radius={[3, 3, 0, 0]} name="TV Shows" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="glass rounded-2xl p-5 border border-white/5">
        <h3 className="text-sm font-semibold text-white/50 mb-4">Titles Added to Netflix Per Year</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={byAdded}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
            <XAxis dataKey="year_added" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} />
            <Tooltip contentStyle={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
            <Line type="monotone" dataKey="count" stroke="#22c55e" strokeWidth={2} dot={false} name="Added" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
