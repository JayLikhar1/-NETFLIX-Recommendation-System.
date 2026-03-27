import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, TrendingUp, BarChart2, Search, ChevronDown, Check, X } from 'lucide-react'
import { mlAPI } from '../utils/api'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell
} from 'recharts'

const GENRES = [
  'Dramas','Comedies','Action & Adventure','Thrillers','Horror Movies',
  'Documentaries','Anime Features','Romantic Movies','Sci-Fi & Fantasy',
  'Crime TV Shows','International Movies','Stand-Up Comedy',
  'Children & Family Movies','Sports Movies','Music & Musicals',
]
const RATINGS = ['TV-MA','TV-14','TV-PG','R','PG-13','PG','G','NC-17']
const TYPES   = ['Movie','TV Show']
const TT = { background:'rgba(0,0,0,0.95)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:12, color:'#fff', fontSize:12 }
const BAR_COLORS = ['#ff2d55','#bf5af2','#0a84ff','#32d74b','#ff9f0a','#64d2ff','#ff375f','#30d158','#0071e3','#ffd60a']

// ─── Custom dropdown ──────────────────────────────────────────────────────────
function CustomSelect({ label, value, options, onChange, color = '#bf5af2' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])
  return (
    <div ref={ref} className="relative">
      <label className="block text-xs font-medium mb-1.5" style={{ color:'rgba(255,255,255,0.4)' }}>{label}</label>
      <motion.button type="button" whileTap={{ scale:0.99 }} onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
        style={{
          background: open ? `${color}12` : 'rgba(255,255,255,0.04)',
          border: `1px solid ${open ? color+'40' : 'rgba(255,255,255,0.1)'}`,
          color: 'rgba(255,255,255,0.85)',
          boxShadow: open ? `0 0 20px ${color}15` : 'none',
        }}>
        <span>{value}</span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration:0.2 }}>
          <ChevronDown size={14} style={{ color: open ? color : 'rgba(255,255,255,0.3)' }} />
        </motion.div>
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity:0, y:-8, scale:0.97 }}
            animate={{ opacity:1, y:0, scale:1 }}
            exit={{ opacity:0, y:-6, scale:0.97 }}
            transition={{ duration:0.15, ease:[0.16,1,0.3,1] }}
            className="absolute z-50 w-full mt-1.5 rounded-2xl overflow-auto"
            style={{
              background:'rgba(10,10,18,0.98)',
              border:`1px solid ${color}30`,
              boxShadow:`0 20px 60px rgba(0,0,0,0.85), 0 0 30px ${color}15`,
              backdropFilter:'blur(40px)',
              maxHeight:220,
            }}>
            {options.map((opt, i) => (
              <motion.button key={opt} type="button"
                initial={{ opacity:0, x:-6 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.02 }}
                onClick={() => { onChange(opt); setOpen(false) }}
                className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-left transition-all"
                style={{
                  background: value===opt ? `${color}15` : 'transparent',
                  color: value===opt ? color : 'rgba(255,255,255,0.65)',
                  borderBottom: i<options.length-1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                }}
                onMouseEnter={e => { if(value!==opt) e.currentTarget.style.background='rgba(255,255,255,0.05)' }}
                onMouseLeave={e => { if(value!==opt) e.currentTarget.style.background='transparent' }}>
                {opt}
                {value===opt && <Check size={12} style={{ color }} />}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Title autocomplete ───────────────────────────────────────────────────────
function TitleAutocomplete({ value, onChange, onSelect }) {
  const [suggestions, setSuggestions] = useState([])
  const [open, setOpen] = useState(false)
  const [fetching, setFetching] = useState(false)
  const debounceRef = useRef(null)
  const ref = useRef(null)
  const color = '#ff2d55'

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const fetch = useCallback(async (q) => {
    if (!q || q.length < 2) { setSuggestions([]); setOpen(false); return }
    setFetching(true)
    try {
      const res = await mlAPI.titleSearch(q, 8)
      const results = res.data.results || []
      setSuggestions(results)
      setOpen(results.length > 0)
    } catch { setSuggestions([]) }
    finally { setFetching(false) }
  }, [])

  const handleChange = (val) => {
    onChange(val)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => fetch(val), 280)
  }

  const handleSelect = (item) => {
    onChange(item.title)
    onSelect(item)
    setOpen(false)
    setSuggestions([])
  }

  return (
    <div ref={ref} className="relative">
      <label className="block text-xs font-medium mb-1.5" style={{ color:'rgba(255,255,255,0.4)' }}>Title</label>
      <div className="relative">
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
          {fetching
            ? <div className="w-3.5 h-3.5 border-2 rounded-full animate-spin" style={{ borderColor:`${color}30`, borderTopColor:color }} />
            : <Search size={14} style={{ color: value ? color : 'rgba(255,255,255,0.25)' }} />}
        </div>
        <input type="text" value={value}
          onChange={e => handleChange(e.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder="Search Netflix titles..."
          className="w-full pl-9 pr-9 py-2.5 rounded-xl text-sm outline-none transition-all"
          style={{
            background: open ? `${color}08` : 'rgba(255,255,255,0.04)',
            border: `1px solid ${open||value ? color+'40' : 'rgba(255,255,255,0.1)'}`,
            color: 'rgba(255,255,255,0.85)',
            boxShadow: open ? `0 0 20px ${color}12` : 'none',
          }} />
        {value && (
          <button type="button" onClick={() => { onChange(''); setSuggestions([]); setOpen(false) }}
            className="absolute right-3 top-1/2 -translate-y-1/2">
            <X size={13} style={{ color:'rgba(255,255,255,0.3)' }} />
          </button>
        )}
      </div>

      <AnimatePresence>
        {open && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity:0, y:-8, scale:0.97 }}
            animate={{ opacity:1, y:0, scale:1 }}
            exit={{ opacity:0, y:-6, scale:0.97 }}
            transition={{ duration:0.15, ease:[0.16,1,0.3,1] }}
            className="absolute z-50 w-full mt-1.5 rounded-2xl overflow-hidden"
            style={{
              background:'rgba(10,10,18,0.98)',
              border:`1px solid ${color}30`,
              boxShadow:`0 24px 60px rgba(0,0,0,0.9), 0 0 30px ${color}12`,
              backdropFilter:'blur(40px)',
            }}>
            {suggestions.map((item, i) => (
              <motion.button key={item.show_id} type="button"
                initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.03 }}
                onClick={() => handleSelect(item)}
                className="w-full flex items-center gap-3 px-4 py-3 text-left transition-all"
                style={{ borderBottom: i<suggestions.length-1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}
                onMouseEnter={e => e.currentTarget.style.background='rgba(255,45,85,0.08)'}
                onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={{
                    background: item.type==='Movie' ? 'rgba(10,132,255,0.2)' : 'rgba(191,90,242,0.2)',
                    color: item.type==='Movie' ? '#64d2ff' : '#bf5af2',
                    border: `1px solid ${item.type==='Movie' ? 'rgba(10,132,255,0.3)' : 'rgba(191,90,242,0.3)'}`,
                  }}>
                  {item.type==='Movie' ? 'M' : 'TV'}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color:'rgba(255,255,255,0.85)' }}>{item.title}</p>
                  <p className="text-[11px] truncate mt-0.5" style={{ color:'rgba(255,255,255,0.3)' }}>
                    {item.release_year > 0 ? item.release_year : ''}
                    {item.listed_in ? ` · ${item.listed_in.split(',')[0].trim()}` : ''}
                  </p>
                </div>
                {item.rating && (
                  <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded"
                    style={{ background:'rgba(255,255,255,0.06)', color:'rgba(255,255,255,0.35)' }}>
                    {item.rating}
                  </span>
                )}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function Predict() {
  const [form, setForm] = useState({
    title:'', genre:'Dramas', type:'Movie',
    release_year:2023, duration:'90 min', rating:'TV-MA', description:''
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleTitleSelect = (item) => {
    setForm(p => ({
      ...p,
      title:        item.title,
      type:         item.type         || p.type,
      release_year: item.release_year > 0 ? item.release_year : p.release_year,
      rating:       item.rating       || p.rating,
      duration:     item.duration     || p.duration,
      genre:        item.listed_in ? item.listed_in.split(',')[0].trim() : p.genre,
    }))
  }

  const predict = async () => {
    if (!form.title.trim()) return
    setLoading(true)
    setResult(null)
    try {
      const res = await mlAPI.predict(form)
      setResult(res.data)
    } catch {
      alert('Prediction failed. Make sure ML service is running.')
    }
    setLoading(false)
  }

  const radarData = result
    ? Object.entries(result.feature_importance || {}).map(([k, v]) => ({
        feature: k.replace(/_/g,' '), value: Math.round(v * 100)
      }))
    : []

  const probColor = !result ? '#bf5af2'
    : result.success_probability >= 72 ? '#32d74b'
    : result.success_probability >= 50 ? '#ff9f0a'
    : result.success_probability >= 30 ? '#ff6b35'
    : '#ff2d55'

  return (
    <div className="min-h-screen pt-20 pb-16 px-6 max-w-5xl mx-auto" style={{ background:'#000' }}>
      <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} className="pt-8 mb-8">
        <h1 className="text-4xl font-black mb-1">
          <span className="text-white/90">ML </span>
          <span className="gradient-text">Predictor</span>
        </h1>
        <p className="text-sm" style={{ color:'rgba(255,255,255,0.3)' }}>
          Real dataset-driven success scoring · Known titles use actual Netflix data
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Form ── */}
        <motion.div initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }}
          className="rounded-2xl p-6 space-y-4 h-fit"
          style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)' }}>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background:'rgba(255,45,85,0.15)', border:'1px solid rgba(255,45,85,0.25)' }}>
              <Zap size={15} style={{ color:'#ff2d55' }} />
            </div>
            <h2 className="font-bold text-sm" style={{ color:'rgba(255,255,255,0.7)' }}>Content Details</h2>
          </div>

          <TitleAutocomplete
            value={form.title}
            onChange={v => setForm(p => ({ ...p, title:v }))}
            onSelect={handleTitleSelect}
          />
          <CustomSelect label="Type"   value={form.type}   options={TYPES}   onChange={v => setForm(p=>({...p,type:v}))}   color="#0a84ff" />
          <CustomSelect label="Genre"  value={form.genre}  options={GENRES}  onChange={v => setForm(p=>({...p,genre:v}))}  color="#bf5af2" />
          <CustomSelect label="Rating" value={form.rating} options={RATINGS} onChange={v => setForm(p=>({...p,rating:v}))} color="#ff9f0a" />

          {[
            { label:'Release Year', key:'release_year', type:'number', color:'#32d74b', placeholder:'2023' },
            { label:'Duration',     key:'duration',     type:'text',   color:'#64d2ff', placeholder:'90 min' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-xs font-medium mb-1.5" style={{ color:'rgba(255,255,255,0.4)' }}>{f.label}</label>
              <input type={f.type} value={form[f.key]} placeholder={f.placeholder}
                onChange={e => setForm(p => ({ ...p, [f.key]: f.type==='number' ? +e.target.value : e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all"
                style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)', color:'rgba(255,255,255,0.85)' }}
                onFocus={e => { e.target.style.border=`1px solid ${f.color}40`; e.target.style.boxShadow=`0 0 20px ${f.color}12` }}
                onBlur={e  => { e.target.style.border='1px solid rgba(255,255,255,0.1)'; e.target.style.boxShadow='none' }}
              />
            </div>
          ))}

          <motion.button whileHover={{ scale:1.01 }} whileTap={{ scale:0.97 }}
            onClick={predict} disabled={loading || !form.title.trim()}
            className="w-full py-3 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all"
            style={{
              background: form.title.trim() ? 'linear-gradient(135deg,#ff2d55,#bf5af2)' : 'rgba(255,255,255,0.06)',
              boxShadow:  form.title.trim() ? '0 0 30px rgba(255,45,85,0.3)' : 'none',
              opacity: loading ? 0.7 : 1,
              color: form.title.trim() ? 'white' : 'rgba(255,255,255,0.3)',
            }}>
            {loading
              ? <><div className="w-4 h-4 border-2 rounded-full animate-spin" style={{ borderColor:'rgba(255,255,255,0.3)', borderTopColor:'white' }} /> Predicting...</>
              : <><Zap size={15} /> Predict Success</>}
          </motion.button>
        </motion.div>

        {/* ── Results ── */}
        <div className="space-y-4">
          {result ? (
            <>
              {/* Ring */}
              <motion.div initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }}
                className="rounded-2xl p-6 text-center"
                style={{ background:'rgba(255,255,255,0.03)', border:`1px solid ${probColor}25` }}>

                {result.is_known_title && (
                  <div className="inline-flex items-center gap-1.5 mb-3 px-3 py-1 rounded-full text-[11px] font-semibold"
                    style={{ background:'rgba(50,215,75,0.12)', border:'1px solid rgba(50,215,75,0.25)', color:'#32d74b' }}>
                    <Check size={10} /> Real dataset score
                  </div>
                )}

                <p className="text-xs mb-4" style={{ color:'rgba(255,255,255,0.4)' }}>
                  {result.is_known_title ? 'Actual Netflix Score' : 'Predicted Score'}
                </p>

                <div className="relative w-36 h-36 mx-auto mb-4">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="7" />
                    <motion.circle cx="50" cy="50" r="40" fill="none"
                      stroke={probColor} strokeWidth="7" strokeLinecap="round"
                      initial={{ strokeDasharray:'0 251' }}
                      animate={{ strokeDasharray:`${result.success_probability * 2.51} 251` }}
                      transition={{ duration:1.4, ease:[0.16,1,0.3,1] }}
                      style={{ filter:`drop-shadow(0 0 10px ${probColor}90)` }} />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.span initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.5 }}
                      className="text-3xl font-black text-white">
                      {result.success_probability}
                    </motion.span>
                    <span className="text-xs" style={{ color:'rgba(255,255,255,0.3)' }}>/100</span>
                  </div>
                </div>

                <div className="inline-block px-5 py-1.5 rounded-full text-sm font-bold mb-2"
                  style={{ background:`${probColor}15`, border:`1px solid ${probColor}35`, color:probColor }}>
                  {result.prediction}
                </div>

                <div className="flex justify-center gap-6 mt-3 text-xs" style={{ color:'rgba(255,255,255,0.3)' }}>
                  <span>Confidence: <span style={{ color:'rgba(255,255,255,0.6)' }}>{result.confidence}%</span></span>
                  {result.percentile !== undefined && (
                    <span>Top <span style={{ color:'rgba(255,255,255,0.6)' }}>{100 - result.percentile}%</span> of titles</span>
                  )}
                </div>

                {result.dataset_info && (
                  <div className="mt-4 pt-4 flex flex-wrap justify-center gap-2"
                    style={{ borderTop:'1px solid rgba(255,255,255,0.05)' }}>
                    {[result.dataset_info.release_year, result.dataset_info.rating, result.dataset_info.type]
                      .filter(Boolean).map(v => (
                        <span key={v} className="text-[11px] px-2 py-0.5 rounded-lg"
                          style={{ background:'rgba(255,255,255,0.06)', color:'rgba(255,255,255,0.45)' }}>
                          {v}
                        </span>
                      ))}
                  </div>
                )}
              </motion.div>

              {/* Score breakdown bars */}
              {result.feature_breakdown && (
                <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.15 }}
                  className="rounded-2xl p-5"
                  style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
                  <h3 className="text-xs font-semibold mb-4" style={{ color:'rgba(255,255,255,0.5)' }}>Score Breakdown</h3>
                  <div className="space-y-3">
                    {Object.entries(result.feature_breakdown).map(([key, val], i) => {
                      const c = BAR_COLORS[i % BAR_COLORS.length]
                      return (
                        <div key={key}>
                          <div className="flex justify-between text-xs mb-1.5">
                            <span style={{ color:'rgba(255,255,255,0.55)' }}>{key}</span>
                            <span style={{ color:c }}>{val}%</span>
                          </div>
                          <div className="h-1.5 rounded-full overflow-hidden" style={{ background:'rgba(255,255,255,0.05)' }}>
                            <motion.div initial={{ width:0 }}
                              animate={{ width:`${Math.min(val,100)}%` }}
                              transition={{ delay:0.2+i*0.08, duration:0.7, ease:[0.16,1,0.3,1] }}
                              className="h-full rounded-full"
                              style={{ background:c, boxShadow:`0 0 8px ${c}60` }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </motion.div>
              )}

              {/* Insights */}
              {result.insights?.length > 0 && (
                <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.25 }}
                  className="rounded-2xl p-5"
                  style={{ background:'rgba(50,215,75,0.04)', border:'1px solid rgba(50,215,75,0.12)' }}>
                  <h3 className="text-xs font-semibold mb-3" style={{ color:'rgba(50,215,75,0.7)' }}>AI Insights</h3>
                  {result.insights.map((ins, i) => (
                    <motion.div key={i} initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }}
                      transition={{ delay:0.3+i*0.07 }}
                      className="flex items-start gap-2 text-xs mb-2.5" style={{ color:'rgba(255,255,255,0.5)' }}>
                      <span style={{ color:'#32d74b', marginTop:1 }}>✓</span> {ins}
                    </motion.div>
                  ))}
                </motion.div>
              )}

              {/* Radar */}
              {radarData.length > 0 && (
                <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.35 }}
                  className="rounded-2xl p-5"
                  style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
                  <h3 className="text-xs font-semibold mb-3 flex items-center gap-1.5" style={{ color:'rgba(255,255,255,0.5)' }}>
                    <BarChart2 size={12} style={{ color:'#bf5af2' }} /> ML Feature Importance
                  </h3>
                  <ResponsiveContainer width="100%" height={190}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="rgba(255,255,255,0.05)" />
                      <PolarAngleAxis dataKey="feature" tick={{ fill:'rgba(255,255,255,0.3)', fontSize:10 }} />
                      <Radar dataKey="value" stroke="#bf5af2" fill="#bf5af2" fillOpacity={0.15} strokeWidth={1.5} />
                    </RadarChart>
                  </ResponsiveContainer>
                </motion.div>
              )}
            </>
          ) : (
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}
              className="rounded-2xl p-12 text-center"
              style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.05)' }}>
              <TrendingUp size={44} className="mx-auto mb-4" style={{ color:'rgba(255,255,255,0.08)' }} />
              <p className="text-sm" style={{ color:'rgba(255,255,255,0.2)' }}>
                Search a title or fill in the form, then click Predict
              </p>
              <p className="text-xs mt-2" style={{ color:'rgba(255,255,255,0.12)' }}>
                Known Netflix titles return real dataset scores
              </p>
            </motion.div>
          )}

          {/* Trending genres */}
          {result?.trending_genres?.length > 0 && (
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.4 }}
              className="rounded-2xl p-5"
              style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
              <h3 className="text-xs font-semibold mb-4" style={{ color:'rgba(255,255,255,0.5)' }}>
                Trending Genres (2018+)
              </h3>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={result.trending_genres} layout="vertical">
                  <XAxis type="number" tick={{ fill:'rgba(255,255,255,0.2)', fontSize:10 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="genre" tick={{ fill:'rgba(255,255,255,0.45)', fontSize:10 }} width={110} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TT} cursor={{ fill:'rgba(255,255,255,0.03)' }} />
                  <Bar dataKey="count" radius={[0,6,6,0]} maxBarSize={14}>
                    {result.trending_genres.map((_, i) => <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />)}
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
