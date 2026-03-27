import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts'
import StatCard from '../ui/StatCard'
import { RefreshCw } from 'lucide-react'

const COLORS = ['#ff2d55','#bf5af2','#0a84ff','#32d74b','#ff9f0a','#64d2ff','#ff375f','#30d158','#0071e3','#ffd60a','#ff6961','#5e5ce6']
const TT = { background: 'rgba(0,0,0,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, color: '#fff', fontSize: 12 }
const GRID = { stroke: 'rgba(255,255,255,0.03)', strokeDasharray: '4 4' }

export default function DashLifecycle({ data }) {
  if (!data) return <div className="rounded-2xl h-64 shimmer" />
  const gapDist = (data.gap_distribution || []).slice(0, 15)
  const monthly = data.monthly_additions || []

  return (
    <div className="space-y-4">
      <StatCard icon={RefreshCw} label="Avg Gap: Release → Netflix" value={`${data.avg_gap_release_to_netflix} yrs`} sub="Average years from release to Netflix addition" color="blue" index={0} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: 'rgba(255,255,255,0.5)' }}>Years Between Release & Netflix Addition</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={gapDist}>
              <CartesianGrid {...GRID} />
              <XAxis dataKey="gap" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TT} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="count" radius={[6,6,0,0]} maxBarSize={30}>
                {gapDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: 'rgba(255,255,255,0.5)' }}>Monthly Content Additions</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthly}>
              <CartesianGrid {...GRID} />
              <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TT} cursor={{ stroke: 'rgba(255,255,255,0.08)' }} />
              <Line type="monotone" dataKey="count" stroke="#ff2d55" strokeWidth={2.5} dot={{ fill: '#ff2d55', r: 3, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: '#ff2d55', strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
