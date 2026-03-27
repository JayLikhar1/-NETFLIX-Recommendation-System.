import { useState } from 'react'
import { motion } from 'framer-motion'
import { Zap, TrendingUp, BarChart2 } from 'lucide-react'
import { mlAPI } from '../utils/api'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts'

const GENRES = ['Dramas', 'Comedies', 'Action & Adventure', 'Thrillers', 'Horror Movies', 'Documentaries', 'Anime Features', 'Romantic Movies', 'Sci-Fi & Fantasy', 'Crime TV Shows']
const RATINGS = ['TV-MA', 'TV-14', 'TV-PG', 'R', 'PG-13', 'PG', 'G']

export default function Predict() {
  const [form, setForm] = useState({ title: '', genre: 'Dramas', type: 'Movie', release_year: 2023, duration: '90 min', rating: 'TV-MA' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const predict = async () => {
    setLoading(true)
    try {
      const res = await mlAPI.predict(form)
      setResult(res.data)
    } catch (e) {
      alert('Prediction failed. Make sure ML service is running.')
    }
    setLoading(false)
  }

  const radarData = result ? Object.entries(result.feature_importance || {}).map(([k, v]) => ({
    feature: k.replace('_', ' '), value: Math.round(v * 100)
  })) : []

  const trendingData = result?.trending_genres || []

  return (
    <div className="min-h-screen pt-20 px-4 max-w-5xl mx-auto pb-10">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <h1 className="text-3xl font-black text-white/80 mb-1">ML <span className="gradient-text">Predictor</span></h1>
        <p className="text-white/30 text-sm">Predict content success probability using Random Forest</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass rounded-2xl p-6 border border-white/5">
          <h2 className="font-bold text-white/70 mb-5 flex items-center gap-2"><Zap size={16} className="text-red-400" /> Content Details</h2>
          <div className="space-y-4">
            {[
              { label: 'Title', key: 'title', type: 'text', placeholder: 'Enter title...' },
              { label: 'Release Year', key: 'release_year', type: 'number', placeholder: '2023' },
              { label: 'Duration', key: 'duration', type: 'text', placeholder: '90 min' },
            ].map(f => (
              <div key={f.key}>
                <label className="text-xs text-white/40 mb-1 block">{f.label}</label>
                <input
                  type={f.type}
                  value={form[f.key]}
                  onChange={e => setForm(p => ({ ...p, [f.key]: f.type === 'number' ? +e.target.value : e.target.value }))}
                  placeholder={f.placeholder}
                  className="w-full glass rounded-xl px-3 py-2 text-sm text-white/80 border border-white/10 outline-none focus:border-red-500/30 bg-transparent"
                />
              </div>
            ))}

            {[
              { label: 'Type', key: 'type', options: ['Movie', 'TV Show'] },
              { label: 'Genre', key: 'genre', options: GENRES },
              { label: 'Rating', key: 'rating', options: RATINGS },
            ].map(f => (
              <div key={f.key}>
                <label className="text-xs text-white/40 mb-1 block">{f.label}</label>
                <select
                  value={form[f.key]}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  className="w-full glass rounded-xl px-3 py-2 text-sm text-white/80 border border-white/10 outline-none focus:border-red-500/30 bg-black/40"
                >
                  {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            ))}

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={predict}
              disabled={loading}
              className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl glow-red transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Predicting...</> : <><Zap size={16} /> Predict Success</>}
            </motion.button>
          </div>
        </motion.div>

        {/* Result */}
        <div className="space-y-4">
          {result ? (
            <>
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass rounded-2xl p-6 border border-white/5 text-center">
                <p className="text-xs text-white/40 mb-2">Success Probability</p>
                <div className="relative w-32 h-32 mx-auto mb-4">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                    <circle cx="50" cy="50" r="40" fill="none"
                      stroke={result.success_probability >= 60 ? '#22c55e' : result.success_probability >= 40 ? '#f59e0b' : '#ef4444'}
                      strokeWidth="8" strokeLinecap="round"
                      strokeDasharray={`${result.success_probability * 2.51} 251`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-black text-white">{result.success_probability}%</span>
                  </div>
                </div>
                <div className={`inline-block px-4 py-1 rounded-full text-sm font-bold
                  ${result.prediction === 'High Success' ? 'bg-green-500/20 text-green-400' :
                    result.prediction === 'Moderate' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>
                  {result.prediction}
                </div>
                <p className="text-xs text-white/30 mt-2">Confidence: {result.confidence}%</p>
              </motion.div>

              {/* Insights */}
              {result.insights?.length > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="glass rounded-2xl p-4 border border-white/5">
                  <h3 className="text-xs font-semibold text-white/50 mb-3">AI Insights</h3>
                  {result.insights.map((ins, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-white/50 mb-2">
                      <span className="text-green-400 mt-0.5">✓</span> {ins}
                    </div>
                  ))}
                </motion.div>
              )}

              {/* Feature importance radar */}
              {radarData.length > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="glass rounded-2xl p-4 border border-white/5">
                  <h3 className="text-xs font-semibold text-white/50 mb-3 flex items-center gap-1"><BarChart2 size={12} /> Feature Importance</h3>
                  <ResponsiveContainer width="100%" height={180}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="rgba(255,255,255,0.05)" />
                      <PolarAngleAxis dataKey="feature" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} />
                      <Radar dataKey="value" stroke="#e50914" fill="#e50914" fillOpacity={0.2} />
                    </RadarChart>
                  </ResponsiveContainer>
                </motion.div>
              )}
            </>
          ) : (
            <div className="glass rounded-2xl p-10 border border-white/5 text-center text-white/20">
              <TrendingUp size={40} className="mx-auto mb-4 opacity-30" />
              <p>Fill in the form and click Predict</p>
            </div>
          )}

          {/* Trending genres */}
          {trendingData.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="glass rounded-2xl p-4 border border-white/5">
              <h3 className="text-xs font-semibold text-white/50 mb-3">Trending Genres (2018+)</h3>
              <ResponsiveContainer width="100%" height={150}>
                <BarChart data={trendingData} layout="vertical">
                  <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} />
                  <YAxis type="category" dataKey="genre" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} width={100} />
                  <Tooltip contentStyle={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {trendingData.map((_, i) => <Cell key={i} fill={`hsl(${i * 36}, 70%, 50%)`} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}
