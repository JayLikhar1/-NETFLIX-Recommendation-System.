import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import StatCard from '../ui/StatCard'
import { Film, Tv, Globe, Layers, Clock, Star } from 'lucide-react'
import { motion } from 'framer-motion'

const TOOLTIP_STYLE = { background: 'rgba(0,0,0,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff', fontSize: 12 }

export default function DashOverview({ data }) {
  if (!data) return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {Array(6).fill(0).map((_, i) => <div key={i} className="rounded-2xl h-28 shimmer" />)}
    </div>
  )

  const pieData = [
    { name: 'Movies', value: data.movies, color: '#0a84ff' },
    { name: 'TV Shows', value: data.tv_shows, color: '#bf5af2' },
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard icon={Film}  label="Total Titles"    value={data.total_titles?.toLocaleString()} color="purple" index={0} />
        <StatCard icon={Film}  label="Movies"          value={data.movies?.toLocaleString()}       color="blue"   index={1} />
        <StatCard icon={Tv}    label="TV Shows"        value={data.tv_shows?.toLocaleString()}     color="red"    index={2} />
        <StatCard icon={Globe} label="Countries"       value={data.unique_countries}               color="green"  index={3} />
        <StatCard icon={Layers}label="Genres"          value={data.unique_genres}                  color="orange" index={4} />
        <StatCard icon={Clock} label="Avg Duration"    value={`${data.avg_movie_duration}m`}       color="cyan"   index={5} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Donut */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: 'rgba(255,255,255,0.5)' }}>Content Type Split</h3>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={72} dataKey="value" strokeWidth={0}>
                  {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-3">
              {pieData.map(d => (
                <div key={d.name}>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                    <span className="text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>{d.name}</span>
                  </div>
                  <div className="text-xl font-black text-white">{d.value?.toLocaleString()}</div>
                  <div className="text-xs" style={{ color: 'rgba(255,255,255,0.25)' }}>
                    {Math.round(d.value / data.total_titles * 100)}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Key metrics */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: 'rgba(255,255,255,0.5)' }}>Key Metrics</h3>
          <div className="space-y-4">
            {[
              { label: 'Year Range',         value: `${data.year_range?.min} – ${data.year_range?.max}`, color: '#ff9f0a' },
              { label: 'Avg Movie Duration', value: `${data.avg_movie_duration} min`,                    color: '#0a84ff' },
              { label: 'Unique Genres',      value: data.unique_genres,                                  color: '#bf5af2' },
              { label: 'Countries Covered',  value: data.unique_countries,                               color: '#32d74b' },
            ].map((m, i) => (
              <motion.div key={m.label} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.07 }}
                className="flex justify-between items-center py-2.5 border-b" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
                <span className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>{m.label}</span>
                <span className="text-sm font-bold" style={{ color: m.color }}>{m.value}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
