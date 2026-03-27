import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { motion } from 'framer-motion'

const YEAR_COLORS = { '2018': '#ff2d55', '2019': '#ff9f0a', '2020': '#bf5af2', '2021': '#32d74b' }
const TT = { background: 'rgba(0,0,0,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, color: '#fff', fontSize: 12 }

export default function DashTrending({ data }) {
  if (!data) return <div className="rounded-2xl h-64 shimmer" />
  const byYear = data.trending_by_year || {}
  const allGenres = [...new Set(Object.values(byYear).flat().map(d => d.genre))]
  const chartData = allGenres.map(genre => {
    const row = { genre }
    Object.entries(byYear).forEach(([year, items]) => {
      row[year] = items.find(i => i.genre === genre)?.count || 0
    })
    return row
  }).sort((a, b) => (b['2021'] || 0) - (a['2021'] || 0)).slice(0, 10)

  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <h3 className="text-sm font-semibold mb-5" style={{ color: 'rgba(255,255,255,0.5)' }}>Trending Genres by Year (2018–2021)</h3>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={chartData} layout="vertical" barGap={2}>
            <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="genre" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} width={130} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TT} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Legend wrapperStyle={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }} />
            {Object.keys(byYear).map(year => (
              <Bar key={year} dataKey={year} fill={YEAR_COLORS[year] || '#888'} radius={[0,4,4,0]} name={year} maxBarSize={12} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Object.entries(byYear).map(([year, genres], i) => (
          <motion.div key={year} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="rounded-2xl p-4" style={{ background: `${YEAR_COLORS[year]}10`, border: `1px solid ${YEAR_COLORS[year]}20` }}>
            <div className="text-xl font-black mb-3" style={{ color: YEAR_COLORS[year] }}>{year}</div>
            {genres.slice(0, 4).map((g, j) => (
              <div key={g.genre} className="flex items-center gap-2 mb-1.5">
                <span className="text-[10px] w-4" style={{ color: 'rgba(255,255,255,0.2)' }}>#{j+1}</span>
                <span className="text-[11px] truncate" style={{ color: 'rgba(255,255,255,0.5)' }}>{g.genre}</span>
              </div>
            ))}
          </motion.div>
        ))}
      </div>
    </div>
  )
}
