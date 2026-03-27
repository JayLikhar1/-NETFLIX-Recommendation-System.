import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Film, Users, Clock, BarChart2, Smile } from 'lucide-react'
import { mlAPI } from '../utils/api'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  LineChart, Line, CartesianGrid, Legend
} from 'recharts'
import Modal from '../components/ui/Modal'
import Carousel from '../components/ui/Carousel'

const COLORS = ['#ff2d55','#bf5af2','#0a84ff','#32d74b','#ff9f0a','#64d2ff','#ff375f','#30d158','#0071e3','#ffd60a']
const TT = { background:'rgba(0,0,0,0.95)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:12, color:'#fff', fontSize:12 }
const GRID = { stroke:'rgba(255,255,255,0.03)', strokeDasharray:'4 4' }

const TABS = [
  { id:'director', label:'Director Intel',    icon: Film,     color:'#ff2d55' },
  { id:'decade',   label:'Decade Comparison', icon: Clock,    color:'#0a84ff' },
  { id:'sentiment',label:'Sentiment Analysis',icon: Smile,    color:'#32d74b' },
  { id:'cast',     label:'Cast Network',      icon: Users,    color:'#bf5af2' },
]

export default function Intelligence() {
  const [active, setActive]       = useState('director')
  const [data, setData]           = useState({})
  const [loading, setLoading]     = useState(true)
  const [directorResults, setDR]  = useState([])
  const [castResults, setCR]      = useState([])
  const [searchDir, setSearchDir] = useState('')
  const [searchCast, setSearchCast] = useState('')
  const [selected, setSelected]   = useState(null)

  useEffect(() => {
    Promise.allSettled([
      mlAPI.analytics.directorStats(),
      mlAPI.analytics.decadeStats(),
      mlAPI.analytics.sentiment(),
      mlAPI.analytics.castStats(),
    ]).then(([dir, dec, sent, cast]) => {
      setData({
        director: dir.status === 'fulfilled' ? dir.value.data : null,
        decade:   dec.status === 'fulfilled' ? dec.value.data : null,
        sentiment:sent.status === 'fulfilled' ? sent.value.data : null,
        cast:     cast.status === 'fulfilled' ? cast.value.data : null,
      })
      setLoading(false)
    })
  }, [])

  const searchDirector = async () => {
    if (!searchDir.trim()) return
    const r = await mlAPI.byDirector(searchDir, 12)
    setDR(r.data.results || [])
  }

  const searchActor = async () => {
    if (!searchCast.trim()) return
    const r = await mlAPI.byCast(searchCast, 12)
    setCR(r.data.results || [])
  }

  const renderContent = () => {
    if (loading) return <div className="grid grid-cols-2 gap-4">{Array(4).fill(0).map((_,i) => <div key={i} className="rounded-2xl h-64 shimmer" />)}</div>

    if (active === 'director') {
      const dirs = data.director?.top_directors || []
      return (
        <div className="space-y-5">
          {/* Search by director */}
          <div className="rounded-2xl p-5" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
            <h3 className="text-sm font-semibold mb-3" style={{ color:'rgba(255,255,255,0.5)' }}>Search by Director</h3>
            <div className="flex gap-3">
              <input value={searchDir} onChange={e => setSearchDir(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && searchDirector()}
                placeholder="e.g. Christopher Nolan, Martin Scorsese..."
                className="flex-1 px-4 py-2.5 rounded-xl text-sm outline-none"
                style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,45,85,0.3)', color:'rgba(255,255,255,0.8)' }} />
              <motion.button whileTap={{ scale:0.95 }} onClick={searchDirector}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold"
                style={{ background:'rgba(255,45,85,0.15)', border:'1px solid rgba(255,45,85,0.3)', color:'#ff2d55' }}>
                Search
              </motion.button>
            </div>
            {directorResults.length > 0 && (
              <div className="mt-4">
                <Carousel items={directorResults} title={`Films by "${searchDir}"`} onCardClick={setSelected} />
              </div>
            )}
          </div>

          {/* Top directors chart */}
          <div className="rounded-2xl p-5" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
            <h3 className="text-sm font-semibold mb-4" style={{ color:'rgba(255,255,255,0.5)' }}>Most Prolific Directors on Netflix</h3>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={dirs.slice(0,15)} layout="vertical">
                <XAxis type="number" tick={{ fill:'rgba(255,255,255,0.2)', fontSize:10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="director" tick={{ fill:'rgba(255,255,255,0.5)', fontSize:10 }} width={130} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT} cursor={{ fill:'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="title_count" radius={[0,8,8,0]} maxBarSize={18}>
                  {dirs.slice(0,15).map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Director details table */}
          <div className="rounded-2xl p-5" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
            <h3 className="text-sm font-semibold mb-4" style={{ color:'rgba(255,255,255,0.5)' }}>Director Details</h3>
            <div className="space-y-2">
              {dirs.slice(0,10).map((d, i) => (
                <motion.div key={d.director} initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.05 }}
                  className="flex items-center gap-4 py-2.5 px-3 rounded-xl"
                  style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.04)' }}>
                  <span className="text-xs w-5 text-center font-bold" style={{ color:COLORS[i%COLORS.length] }}>#{i+1}</span>
                  <span className="flex-1 text-sm font-medium text-white/75">{d.director}</span>
                  <span className="text-xs px-2 py-0.5 rounded-lg" style={{ background:'rgba(255,255,255,0.06)', color:'rgba(255,255,255,0.4)' }}>{d.title_count} titles</span>
                  <span className="text-xs" style={{ color:'rgba(255,255,255,0.3)' }}>{d.top_genre}</span>
                  <span className="text-xs" style={{ color:'rgba(255,255,255,0.25)' }}>{d.most_common_rating}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )
    }

    if (active === 'decade') {
      const byDecade = data.decade?.by_decade || []
      const genreByDecade = data.decade?.genre_by_decade || {}
      const decades = [...new Set(byDecade.map(d => d.decade))].sort()
      const chartData = decades.map(dec => {
        const movies = byDecade.find(d => d.decade === dec && d.type === 'Movie')?.count || 0
        const shows  = byDecade.find(d => d.decade === dec && d.type === 'TV Show')?.count || 0
        return { decade: dec, Movies: movies, 'TV Shows': shows }
      })
      return (
        <div className="space-y-5">
          <div className="rounded-2xl p-5" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
            <h3 className="text-sm font-semibold mb-4" style={{ color:'rgba(255,255,255,0.5)' }}>Content by Decade</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData} barGap={2}>
                <CartesianGrid {...GRID} />
                <XAxis dataKey="decade" tick={{ fill:'rgba(255,255,255,0.4)', fontSize:11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill:'rgba(255,255,255,0.2)', fontSize:10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT} cursor={{ fill:'rgba(255,255,255,0.03)' }} />
                <Legend wrapperStyle={{ fontSize:11, color:'rgba(255,255,255,0.4)' }} />
                <Bar dataKey="Movies"   fill="#0a84ff" radius={[4,4,0,0]} maxBarSize={20} />
                <Bar dataKey="TV Shows" fill="#bf5af2" radius={[4,4,0,0]} maxBarSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(genreByDecade).filter(([d]) => ['1990s','2000s','2010s','2020s'].includes(d)).map(([decade, genres]) => (
              <div key={decade} className="rounded-2xl p-4" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
                <h4 className="text-sm font-bold mb-3 gradient-text">{decade}</h4>
                {genres.map((g, i) => (
                  <div key={g.genre} className="flex items-center gap-2 mb-2">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background:COLORS[i%COLORS.length] }} />
                    <span className="text-xs text-white/55 flex-1">{g.genre}</span>
                    <span className="text-xs" style={{ color:'rgba(255,255,255,0.25)' }}>{g.count}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )
    }

    if (active === 'sentiment') {
      const dist = data.sentiment?.distribution || []
      const byGenre = data.sentiment?.genre_by_sentiment || {}
      const sentColors = { Uplifting:'#32d74b', Dark:'#ff2d55', Intense:'#ff9f0a', Neutral:'#98989d' }
      return (
        <div className="space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {dist.map((s, i) => (
              <motion.div key={s.sentiment} initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }} transition={{ delay:i*0.08 }}
                className="rounded-2xl p-4 text-center"
                style={{ background:`${sentColors[s.sentiment] || '#888'}10`, border:`1px solid ${sentColors[s.sentiment] || '#888'}20` }}>
                <p className="text-2xl font-black" style={{ color:sentColors[s.sentiment] || '#888' }}>{s.count}</p>
                <p className="text-xs mt-1 text-white/50">{s.sentiment}</p>
              </motion.div>
            ))}
          </div>
          <div className="rounded-2xl p-5" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
            <h3 className="text-sm font-semibold mb-4" style={{ color:'rgba(255,255,255,0.5)' }}>Sentiment Distribution</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={dist} dataKey="count" nameKey="sentiment" cx="50%" cy="50%" outerRadius={85} strokeWidth={0}
                  label={({ sentiment, percent }) => `${sentiment} ${(percent*100).toFixed(0)}%`} labelLine={{ stroke:'rgba(255,255,255,0.1)' }}>
                  {dist.map((d, i) => <Cell key={i} fill={sentColors[d.sentiment] || COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={TT} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(byGenre).map(([sent, genres]) => (
              <div key={sent} className="rounded-2xl p-4" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
                <h4 className="text-sm font-bold mb-3" style={{ color:sentColors[sent] || '#888' }}>{sent} Content</h4>
                {genres.map((g, i) => (
                  <div key={g.genre} className="flex items-center gap-2 mb-1.5">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background:COLORS[i%COLORS.length] }} />
                    <span className="text-xs text-white/55 flex-1">{g.genre}</span>
                    <span className="text-xs" style={{ color:'rgba(255,255,255,0.25)' }}>{g.count}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )
    }

    if (active === 'cast') {
      const actors = data.cast?.top_actors || []
      return (
        <div className="space-y-5">
          <div className="rounded-2xl p-5" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
            <h3 className="text-sm font-semibold mb-3" style={{ color:'rgba(255,255,255,0.5)' }}>Search by Actor</h3>
            <div className="flex gap-3">
              <input value={searchCast} onChange={e => setSearchCast(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && searchActor()}
                placeholder="e.g. Adam Sandler, Meryl Streep..."
                className="flex-1 px-4 py-2.5 rounded-xl text-sm outline-none"
                style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(191,90,242,0.3)', color:'rgba(255,255,255,0.8)' }} />
              <motion.button whileTap={{ scale:0.95 }} onClick={searchActor}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold"
                style={{ background:'rgba(191,90,242,0.15)', border:'1px solid rgba(191,90,242,0.3)', color:'#bf5af2' }}>
                Search
              </motion.button>
            </div>
            {castResults.length > 0 && (
              <div className="mt-4">
                <Carousel items={castResults} title={`Titles with "${searchCast}"`} onCardClick={setSelected} />
              </div>
            )}
          </div>
          <div className="rounded-2xl p-5" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
            <h3 className="text-sm font-semibold mb-4" style={{ color:'rgba(255,255,255,0.5)' }}>Most Appearing Actors</h3>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={actors.slice(0,15)} layout="vertical">
                <XAxis type="number" tick={{ fill:'rgba(255,255,255,0.2)', fontSize:10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="actor" tick={{ fill:'rgba(255,255,255,0.5)', fontSize:10 }} width={130} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT} cursor={{ fill:'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="count" radius={[0,8,8,0]} maxBarSize={18}>
                  {actors.slice(0,15).map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )
    }
  }

  return (
    <div className="min-h-screen pt-20 pb-16 px-6 max-w-7xl mx-auto" style={{ background:'#000' }}>
      <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} className="pt-8 mb-8">
        <h1 className="text-4xl font-black mb-1">
          <span className="text-white/90">Content </span>
          <span className="gradient-text">Intelligence</span>
        </h1>
        <p className="text-sm" style={{ color:'rgba(255,255,255,0.3)' }}>
          Director analytics · Decade comparison · Sentiment analysis · Cast network
        </p>
      </motion.div>

      <div className="flex gap-2 overflow-x-auto pb-3 mb-6" style={{ scrollbarWidth:'none' }}>
        {TABS.map(tab => (
          <motion.button key={tab.id} whileTap={{ scale:0.95 }} onClick={() => setActive(tab.id)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all"
            style={{
              background: active===tab.id ? `${tab.color}15` : 'rgba(255,255,255,0.03)',
              border: `1px solid ${active===tab.id ? tab.color+'30' : 'rgba(255,255,255,0.06)'}`,
              color: active===tab.id ? tab.color : 'rgba(255,255,255,0.35)',
              boxShadow: active===tab.id ? `0 0 20px ${tab.color}15` : 'none',
            }}>
            <tab.icon size={12} /> {tab.label}
          </motion.button>
        ))}
      </div>

      <motion.div key={active} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.25 }}>
        {renderContent()}
      </motion.div>

      <Modal item={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
