import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts'
import StatCard from '../ui/StatCard'
import { Clock } from 'lucide-react'

const COLORS = ['#ff2d55','#bf5af2','#0a84ff','#32d74b','#ff9f0a','#64d2ff']
const TT = { background: 'rgba(0,0,0,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, color: '#fff', fontSize: 12 }

export default function DashDuration({ data }) {
  if (!data) return <div className="rounded-2xl h-64 shimmer" />
  const dist    = data.movie_duration_distribution || []
  const seasons = data.tv_season_distribution || []

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <StatCard icon={Clock} label="Avg Movie Duration"    value={`${data.avg_movie_duration} min`}    color="blue"   index={0} />
        <StatCard icon={Clock} label="Median Movie Duration" value={`${data.median_movie_duration} min`} color="purple" index={1} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: 'rgba(255,255,255,0.5)' }}>Movie Duration Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dist}>
              <XAxis dataKey="bucket" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TT} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="count" radius={[6,6,0,0]} maxBarSize={40}>
                {dist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: 'rgba(255,255,255,0.5)' }}>TV Show Seasons Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={seasons} dataKey="count" nameKey="seasons" cx="50%" cy="50%" outerRadius={85} strokeWidth={0}
                label={({ seasons, percent }) => `${seasons}S ${(percent*100).toFixed(0)}%`}
                labelLine={{ stroke: 'rgba(255,255,255,0.15)' }}>
                {seasons.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={TT} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
