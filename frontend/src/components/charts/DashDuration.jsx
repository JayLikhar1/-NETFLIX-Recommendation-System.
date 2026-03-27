import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts'
import StatCard from '../ui/StatCard'
import { Clock } from 'lucide-react'

const COLORS = ['#e50914','#ff6b35','#f59e0b','#22c55e','#06b6d4','#6366f1']

export default function DashDuration({ data }) {
  if (!data) return <div className="glass rounded-2xl h-64 shimmer" />
  const dist = data.movie_duration_distribution || []
  const seasons = data.tv_season_distribution || []

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <StatCard icon={Clock} label="Avg Movie Duration" value={`${data.avg_movie_duration} min`} color="red" index={0} />
        <StatCard icon={Clock} label="Median Duration" value={`${data.median_movie_duration} min`} color="blue" index={1} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-5 border border-white/5">
          <h3 className="text-sm font-semibold text-white/50 mb-4">Movie Duration Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dist}>
              <XAxis dataKey="bucket" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {dist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="glass rounded-2xl p-5 border border-white/5">
          <h3 className="text-sm font-semibold text-white/50 mb-4">TV Show Seasons Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={seasons} dataKey="count" nameKey="seasons" cx="50%" cy="50%" outerRadius={80}
                label={({ seasons, percent }) => `${seasons}S ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {seasons.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
