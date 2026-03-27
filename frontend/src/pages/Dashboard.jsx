import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { mlAPI } from '../utils/api'
import { BarChart2, Globe, TrendingUp, Layers, Clock, Star, Sparkles, Award, RefreshCw } from 'lucide-react'
import DashOverview  from '../components/charts/DashOverview'
import DashGeo       from '../components/charts/DashGeo'
import DashYearly    from '../components/charts/DashYearly'
import DashGenre     from '../components/charts/DashGenre'
import DashDuration  from '../components/charts/DashDuration'
import DashRatings   from '../components/charts/DashRatings'
import DashTrending  from '../components/charts/DashTrending'
import DashQuality   from '../components/charts/DashQuality'
import DashLifecycle from '../components/charts/DashLifecycle'

const TABS = [
  { id: 'overview',   label: 'Overview',      icon: BarChart2,  color: '#bf5af2' },
  { id: 'geo',        label: 'Geo Analytics', icon: Globe,      color: '#32d74b' },
  { id: 'yearly',     label: 'Yearly Growth', icon: TrendingUp, color: '#0a84ff' },
  { id: 'genre',      label: 'Genre Intel',   icon: Layers,     color: '#ff9f0a' },
  { id: 'duration',   label: 'Duration',      icon: Clock,      color: '#64d2ff' },
  { id: 'ratings',    label: 'Ratings',       icon: Star,       color: '#ff2d55' },
  { id: 'trending',   label: 'Trending',      icon: Sparkles,   color: '#ff9f0a' },
  { id: 'quality',    label: 'Quality Score', icon: Award,      color: '#32d74b' },
  { id: 'lifecycle',  label: 'Lifecycle',     icon: RefreshCw,  color: '#bf5af2' },
]

const CHART_STYLE = {
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.06)',
}

export default function Dashboard() {
  const [active, setActive] = useState('overview')
  const [data, setData] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      mlAPI.analytics.overview().then(r => ['overview', r.data]),
      mlAPI.analytics.genres().then(r => ['genres', r.data]),
      mlAPI.analytics.yearly().then(r => ['yearly', r.data]),
      mlAPI.analytics.countries().then(r => ['countries', r.data]),
      mlAPI.analytics.duration().then(r => ['duration', r.data]),
      mlAPI.analytics.ratings().then(r => ['ratings', r.data]),
      mlAPI.analytics.trendingGenres().then(r => ['trendingGenres', r.data]),
      mlAPI.analytics.contentLifecycle().then(r => ['lifecycle', r.data]),
      mlAPI.analytics.qualityScores().then(r => ['quality', r.data]),
    ].map(p => p.catch(() => null))).then(results => {
      const d = {}
      results.forEach(r => { if (r) d[r[0]] = r[1] })
      setData(d)
      setLoading(false)
    })
  }, [])

  const renderDash = () => {
    if (loading) return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array(4).fill(0).map((_, i) => <div key={i} className="rounded-2xl h-64 shimmer" />)}
      </div>
    )
    switch (active) {
      case 'overview':  return <DashOverview  data={data.overview} />
      case 'geo':       return <DashGeo       data={data.countries} />
      case 'yearly':    return <DashYearly    data={data.yearly} />
      case 'genre':     return <DashGenre     data={data.genres} />
      case 'duration':  return <DashDuration  data={data.duration} />
      case 'ratings':   return <DashRatings   data={data.ratings} />
      case 'trending':  return <DashTrending  data={data.trendingGenres} />
      case 'quality':   return <DashQuality   data={data.quality} />
      case 'lifecycle': return <DashLifecycle data={data.lifecycle} />
      default: return null
    }
  }

  const activeTab = TABS.find(t => t.id === active)

  return (
    <div className="min-h-screen pt-20 pb-16 px-6 max-w-7xl mx-auto" style={{ background: '#000' }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="pt-8 mb-8">
        <h1 className="text-4xl font-black mb-1">
          <span className="text-white/90">Analytics </span>
          <span className="gradient-text">Hub</span>
        </h1>
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>
          9 unique dashboards · Real Netflix dataset · 8,807 titles
        </p>
      </motion.div>

      {/* Tab bar */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-6" style={{ scrollbarWidth: 'none' }}>
        {TABS.map(tab => (
          <motion.button
            key={tab.id}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActive(tab.id)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-200"
            style={{
              background: active === tab.id ? `${tab.color}15` : 'rgba(255,255,255,0.03)',
              border: `1px solid ${active === tab.id ? `${tab.color}30` : 'rgba(255,255,255,0.06)'}`,
              color: active === tab.id ? tab.color : 'rgba(255,255,255,0.35)',
              boxShadow: active === tab.id ? `0 0 20px ${tab.color}15` : 'none',
            }}
          >
            <tab.icon size={12} />
            {tab.label}
          </motion.button>
        ))}
      </div>

      {/* Active tab indicator */}
      {activeTab && (
        <motion.div
          key={active}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2 mb-5"
        >
          <div className="w-1 h-5 rounded-full" style={{ background: activeTab.color }} />
          <span className="text-sm font-semibold" style={{ color: activeTab.color }}>{activeTab.label}</span>
        </motion.div>
      )}

      {/* Dashboard content */}
      <motion.div
        key={active}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      >
        {renderDash()}
      </motion.div>
    </div>
  )
}
