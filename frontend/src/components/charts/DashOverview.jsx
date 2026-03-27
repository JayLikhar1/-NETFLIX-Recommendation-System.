import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Legend } from 'recharts'
import StatCard from '../ui/StatCard'
import { Film, Tv, Globe, Layers } from 'lucide-react'

const COLORS = ['#e50914', '#6366f1', '#22c55e', '#f59e0b', '#06b6d4']

export default function DashOverview({ data }) {
  if (!data) return <div className="glass rounded-2xl h-64 shimmer" />
  const pieData = [
    { name: 'Movies', value: data.movies },
    { name: 'TV Shows', value: data.tv_shows },
  ]
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Film} label="Total Titles" value={data.total_titles?.toLocaleString()} color="red" index={0} />
        <StatCard icon={Film} label="Movies" value={data.movies?.toLocaleString()} color="blue" index={1} />
        <StatCard icon={Tv} label="TV Shows" value={data.tv_shows?.toLocaleString()} color="purple" index={2} />
        <StatCard icon={Globe} label="Countries" value={data.unique_countries} color="green" index={3} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-5 border border-white/5">
          <h3 className="text-sm font-semibold text-white/50 mb-4">Content Type Split</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="glass rounded-2xl p-5 border border-white/5">
          <h3 className="text-sm font-semibold text-white/50 mb-4">Key Metrics</h3>
          <div className="space-y-4 mt-6">
            {[
              { label: 'Avg Movie Duration', value: `${data.avg_movie_duration} min` },
              { label: 'Year Range', value: `${data.year_range?.min} – ${data.year_range?.max}` },
              { label: 'Unique Genres', value: data.unique_genres },
            ].map(m => (
              <div key={m.label} className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-sm text-white/40">{m.label}</span>
                <span className="text-sm font-bold text-white/70">{m.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
