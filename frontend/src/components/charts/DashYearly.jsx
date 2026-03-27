import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'

const TT = { background: 'rgba(0,0,0,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, color: '#fff', fontSize: 12 }
const GRID = { stroke: 'rgba(255,255,255,0.03)', strokeDasharray: '4 4' }

export default function DashYearly({ data }) {
  if (!data) return <div className="rounded-2xl h-64 shimmer" />
  const byRelease = (data.by_release_year || []).filter(d => d.release_year >= 2000)
  const byAdded = data.by_added_year || []

  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <h3 className="text-sm font-semibold mb-5" style={{ color: 'rgba(255,255,255,0.5)' }}>Content Released Per Year (2000–2021)</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={byRelease} barGap={2}>
            <CartesianGrid {...GRID} />
            <XAxis dataKey="release_year" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TT} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Legend wrapperStyle={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }} />
            <Bar dataKey="movies" fill="#0a84ff" radius={[3,3,0,0]} name="Movies" maxBarSize={12} />
            <Bar dataKey="shows"  fill="#bf5af2" radius={[3,3,0,0]} name="TV Shows" maxBarSize={12} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <h3 className="text-sm font-semibold mb-5" style={{ color: 'rgba(255,255,255,0.5)' }}>Titles Added to Netflix Per Year</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={byAdded}>
            <CartesianGrid {...GRID} />
            <XAxis dataKey="year_added" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TT} cursor={{ stroke: 'rgba(255,255,255,0.1)' }} />
            <Line type="monotone" dataKey="count" stroke="#32d74b" strokeWidth={2.5} dot={false}
              activeDot={{ r: 5, fill: '#32d74b', strokeWidth: 0 }} name="Added" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
