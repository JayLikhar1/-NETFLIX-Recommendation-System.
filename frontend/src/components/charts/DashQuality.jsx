import { motion } from 'framer-motion'
import { Award, Star } from 'lucide-react'
import StatCard from '../ui/StatCard'

export default function DashQuality({ data }) {
  if (!data) return <div className="rounded-2xl h-64 shimmer" />
  const movies = data.top_quality_movies || []
  const shows  = data.top_quality_shows  || []

  return (
    <div className="space-y-4">
      <StatCard icon={Award} label="Platform Avg Quality Score" value={data.avg_quality_score} sub="Composite score out of 100" color="orange" index={0} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[{ title: '🎬 Top Quality Movies', items: movies, color: '#0a84ff' }, { title: '📺 Top Quality TV Shows', items: shows, color: '#bf5af2' }].map(({ title, items, color }) => (
          <div key={title} className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <h3 className="text-sm font-semibold mb-5" style={{ color: 'rgba(255,255,255,0.5)' }}>{title}</h3>
            <div className="space-y-4">
              {items.map((item, i) => (
                <motion.div key={item.title} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-white/65 truncate max-w-[70%] font-medium">{item.title}</span>
                    <span style={{ color: 'rgba(255,255,255,0.3)' }}>{item.release_year}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.quality_score}%` }}
                        transition={{ delay: i * 0.06 + 0.2, duration: 0.7, ease: [0.16,1,0.3,1] }}
                        className="h-full rounded-full"
                        style={{ background: `linear-gradient(90deg, ${color}, ${color}80)` }}
                      />
                    </div>
                    <span className="text-xs w-8 text-right font-bold" style={{ color }}>{Math.round(item.quality_score)}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
