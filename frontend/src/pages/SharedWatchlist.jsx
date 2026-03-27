import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Share2, User } from 'lucide-react'
import { featuresAPI } from '../utils/api'
import ContentCard from '../components/ui/ContentCard'
import Modal from '../components/ui/Modal'

export default function SharedWatchlist() {
  const { token } = useParams()
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    featuresAPI.share.get(token).then(r => setData(r.data)).catch(() => setData(null)).finally(() => setLoading(false))
  }, [token])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background:'#000' }}>
      <div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor:'rgba(191,90,242,0.3)', borderTopColor:'#bf5af2' }} />
    </div>
  )

  if (!data) return (
    <div className="min-h-screen flex items-center justify-center text-center" style={{ background:'#000' }}>
      <div>
        <Share2 size={48} className="mx-auto mb-4" style={{ color:'rgba(255,255,255,0.1)' }} />
        <p className="text-white/30">Watchlist not found or expired</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen pt-20 pb-16 px-6 max-w-7xl mx-auto" style={{ background:'#000' }}>
      <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} className="pt-8 mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{ background:'linear-gradient(135deg,#bf5af2,#0a84ff)' }}>
            <User size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white/90">{data.username}'s Watchlist</h1>
            <p className="text-xs" style={{ color:'rgba(255,255,255,0.3)' }}>{data.favorites?.length} favorites shared</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {(data.favorites || []).map((item, i) => (
          <ContentCard key={item.show_id || item.id} item={item} index={i} onClick={setSelected} />
        ))}
      </div>

      <Modal item={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
