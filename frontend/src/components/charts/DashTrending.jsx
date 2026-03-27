import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts'

const YEAR_COLORS = { '2018': '#e50914', '2019': '#ff6b35', '2020': '#f59e0b', '2021': '#22c55e' }

export default function DashTrending({ data }) {
  if (!data) return <div className="glass rounded-2xl h-64 shimmer" />
  const byYear = data.trending_by_year || {}

  // Flatten for grouped chart
  const allGenres = [...new Set(Object.values(byYear).flat().map(d => d.genre))]
  const chartData = allGenres.map(genre => {
    const row = { genre }
    Object.entries(byYear).forEach(([year, items]) => {
      const found = items.find(i => i.genre === genre)
      row[year] = found ? found.count : 0
    })
    return row
  }).sort((a, b) => (b['2021'] || 0) - (a['2021'] || 0)).slice(0, 10)

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-5 border border-white/5">
        <h3 className="text-sm font-semibold text-white/50 mb-4">Trending Genres by Year (2018–2021)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} layout="vertical">
            <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} />
            <YAxis type="category" dataKey="genre" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} width={130} />
            <Tooltip contentStyle={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
            <Legend wrapperStyle={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }} />
            {Object.keys(byYear).map(year => (
              <Bar key={year} dataKey={year} fill={YEAR_COLORS[year] || '#888'} radius={[0, 3, 3, 0]} name={year} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Object.entries(byYear).map(([year, genres]) => (
          <div key={year} className="glass rounded-xl p-4 border border-white/5">
            <div className="text-lg font-black mb-3" style={{ color: YEAR_COLORS[year] }}>{year}</div>
            {genres.slice(0, 3).map((g, i) => (
              <div key={g.genre} className="text-xs text-white/40 mb-1">
                <span className="text-white/20 mr-1">#{i + 1}</span>{g.genre}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
