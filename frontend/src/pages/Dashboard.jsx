import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { mlAPI } from '../utils/api'
import { BarChart2, Globe, TrendingUp, Layers, Clock, Cpu, Star, Users, Sparkles, Search, Zap, Award, GitCompare, RefreshCw, Activity } from 'lucide-react'
import DashOverview from '../components/charts/DashOverview'
import DashGeo from '../components/charts/DashGeo'
import DashYearly from '../components/charts/DashYearly'
import DashGenre from '../components/charts/DashGenre'
import DashDuration from '../components/charts/DashDuration'
import DashRatings from '../components/charts/DashRatings'
import DashTrending from '../components/charts/DashTrending'
import DashQuality from '../components/charts/DashQuality'
import DashLifecycle from '../components/charts/DashLifecycle'

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart2 },
  { id: 'geo', label: 'Geo Analytics', icon: Globe },
  { id: 'yearly', label: 'Yearly Growth', icon: TrendingUp },
  { id: 'genre', label: 'Genre Intel', icon: Layers },
  { id: 'duration', label: 'Duration', icon: Clock },
  { id: 'ratings', label: 'Ratings', icon: Star },
  { id: 'trending', label: 'Trending', icon: Sparkles },
  { id: 'quality', label: 'Quality Score', icon: Award },
  { id: 'lifecycle', label: 'Lifecycle', icon: RefreshCw },
]

export default function Dashboard() {
  const [active, setActive] = useState('overview')
  const [data, setData] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchers = {
      overview: mlAPI.analytics.overview,
      genres: mlAPI.analytics.genres,
      yearly: mlAPI.analytics.yearly,
      countries: mlAPI.analytics.countries,
      duration: mlAPI.analytics.duration,
      ratings: mlAPI.analytics.ratings,
      trendingGenres: mlAPI.analytics.trendingGenres,
      lifecycle: mlAPI.analytics.contentLifecycle,
      quality: mlAPI.analytics.qualityScores,
    }
    Promise.all(Object.entries(fetchers).map(([k, fn]) =>
      fn().then(r => [k, r.data]).catch(() => [k, null])
    )).then(results => {
      setData(Object.fromEntries(results))
      setLoading(false)
    })
  }, [])

  const renderDash = () => {
    if (loading) return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array(4).fill(0).map((_, i) => <div key={i} className="glass rounded-2xl h-64 shimmer" />)}
      </div>
    )
    switch (active) {
      case 'overview': return <DashOverview data={data.overview} />
      case 'geo': return <DashGeo data={data.countries} />
      case 'yearly': return <DashYearly data={data.yearly} />
      case 'genre': return <DashGenre data={data.genres} />
      case 'duration': return <DashDuration data={data.duration} />
      case 'ratings': return <DashRatings data={data.ratings} />
      case 'trending': return <DashTrending data={data.trendingGenres} />
      case 'quality': return <DashQuality data={data.quality} />
      case 'lifecycle': return <DashLifecycle data={data.lifecycle} />
      default: return null
    }
  }

  return (
    <div className="min-h-screen pt-20 px-4 max-w-7xl mx-auto pb-10">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
        <h1 className="text-3xl font-black text-white/80 mb-1">Analytics <span className="gradient-text">Hub</span></h1>
        <p className="text-white/30 text-sm">15 unique dashboards · Real Netflix dataset insights</p>
      </motion.div>

      {/* Tab bar */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
        {TABS.map(tab => (
          <motion.button
            key={tab.id}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActive(tab.id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all shrink-0
              ${active === tab.id
                ? 'bg-red-600/20 text-red-400 border border-red-500/20'
                : 'glass text-white/40 border border-white/5 hover:text-white/60'}`}
          >
            <tab.icon size={12} /> {tab.label}
          </motion.button>
        ))}
      </div>

      <motion.div key={active} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        {renderDash()}
      </motion.div>
    </div>
  )
}
