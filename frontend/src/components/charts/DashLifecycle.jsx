import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LineChart, Line, CartesianGrid } from 'recharts'
import StatCard from '../ui/StatCard'
import { RefreshCw } from 'lucide-react'

const COLORS = ['#e50914','#ff6b35','#f59e0b','#22c55e','#06b6d4','#6366f1','#a855f7','#ec4899','#14b8a6','#84cc16','#f97316','#3b82f6']

export default function DashLifecycle({ data }) {
  if (!data) return <div className="glass rounded-2xl h-64 shimmer" />
  const gapDist = (data.gap_distribution || []).slice(0, 15)
  const monthly = data.monthly_additions || []

  return (
    <div className="space-y-4">
      <StatCard icon={RefreshCw} label="Avg Gap: Release → Netflix" value={`${data.avg_gap_release_to_netflix} yrs`} sub="Average years from release to Netflix addition" color="blue" index={0} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-5 border border-white/5">
          <h3 className="text-sm font-semibold text-white/50 mb-4">Years Between Release & Netflix Addition</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={gapDist}>
              <XAxis dataKey="gap" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} label={{ value: 'Years', position: 'insideBottom', fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {gapDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="glass rounded-2xl p-5 border border-white/5">
          <h3 className="text-sm font-semibold text-white/50 mb-4">Monthly Content Additions</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
              <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
              <Line type="monotone" dataKey="count" stroke="#e50914" strokeWidth={2} dot={{ fill: '#e50914', r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
