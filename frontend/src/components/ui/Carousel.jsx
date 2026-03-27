import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import ContentCard from './ContentCard'

export default function Carousel({ items = [], title, subtitle, onCardClick, cardSize = 'md' }) {
  const trackRef = useRef(null)
  const [canLeft, setCanLeft] = useState(false)
  const [canRight, setCanRight] = useState(true)

  const CARD_W = cardSize === 'lg' ? 220 : 180
  const GAP = 16

  const scroll = (dir) => {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({ left: dir * (CARD_W + GAP) * 3, behavior: 'smooth' })
  }

  const onScroll = () => {
    const el = trackRef.current
    if (!el) return
    setCanLeft(el.scrollLeft > 10)
    setCanRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10)
  }

  return (
    <div className="relative">
      {/* Header */}
      <div className="flex items-end justify-between mb-4 px-1">
        <div>
          <h2 className="text-xl font-bold text-white/90">{title}</h2>
          {subtitle && <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>{subtitle}</p>}
        </div>
        <div className="flex gap-2">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => scroll(-1)}
            disabled={!canLeft}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all"
            style={{
              background: canLeft ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: canLeft ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.2)',
            }}
          >
            <ChevronLeft size={14} />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => scroll(1)}
            disabled={!canRight}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all"
            style={{
              background: canRight ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: canRight ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.2)',
            }}
          >
            <ChevronRight size={14} />
          </motion.button>
        </div>
      </div>

      {/* Track with fade edges */}
      <div className="relative fade-edges">
        <div
          ref={trackRef}
          onScroll={onScroll}
          className="carousel-track"
          style={{ gap: `${GAP}px` }}
        >
          {items.map((item, i) => (
            <div key={item.show_id || i} className="carousel-item" style={{ width: CARD_W }}>
              <ContentCard item={item} index={i} onClick={onCardClick} size={cardSize} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
