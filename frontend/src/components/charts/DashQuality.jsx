import { motion } from 'framer-motion'
import { Award, Star } from 'lucide-react'
import StatCard from '../ui/StatCard'

export default function DashQuality({ data }) {
  if (!data) return <div className="glass rounded-2xl h-64 shimmer" />
  const movies = data.top_quality_movies || []
  const shows = data.top_quality_shows || []

  const QualityBar = ({ score }) => (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.6 }}
          className="h-full rounded-full bg-gradient-to-r from-red-600 to-yellow-500"
        />
      </div>
      <span className="text-xs text-white/40 w-8">{score}</span>
    </div>
  )

  return (
    <div className="space-y-4">
      <StatCard icon={Award} label="Avg Quality Score" value={data.avg_quality_score} sub="Out of 100" color="orange" index={0} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[{ title: 'Top Quality Movies', items: movies }, { title: 'Top Quality TV Shows', items: shows }].map(({ title, items }) => (
          <div key={title} className="glass rounded-2xl p-5 border border-white/5">
            <h3 className="text-sm font-semibold text-white/50 mb-4 flex items-center gap-2"><Star size={12} className="text-yellow-400" />{title}</h3>
            <div className="space-y-3">
              {items.map((item, i) => (
                <div key={item.title}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-white/60 truncate max-w-[70%]">{item.title}</span>
                    <span className="text-white/30">{item.release_year}</span>
                  </div>
                  <QualityBar score={Math.round(item.quality_score)} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
