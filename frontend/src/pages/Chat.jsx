import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Bot, User, Sparkles } from 'lucide-react'
import { mlAPI } from '../utils/api'

const SUGGESTIONS = [
  'Recommend a thriller movie',
  'Best Korean dramas?',
  'Comedy under 90 minutes',
  'What\'s trending right now?',
  'Explain your recommendations',
]

export default function Chat() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hey! I'm NetflixAI 🎬 Ask me to recommend movies, find shows by genre, or explore trending content. What are you in the mood for?" }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')
    const newMessages = [...messages, { role: 'user', content: msg }]
    setMessages(newMessages)
    setLoading(true)
    try {
      const res = await mlAPI.chat(msg, newMessages.slice(-6))
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.response, suggestions: res.data.suggestions || [] }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: "Connection issue. Make sure the ML service is running on port 8000." }])
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen pt-16 flex flex-col max-w-3xl mx-auto px-4 pb-4" style={{ background: '#000' }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-8 text-center">
        <motion.div
          animate={{ boxShadow: ['0 0 20px rgba(191,90,242,0.3)', '0 0 40px rgba(191,90,242,0.5)', '0 0 20px rgba(191,90,242,0.3)'] }}
          transition={{ repeat: Infinity, duration: 3 }}
          className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{ background: 'linear-gradient(135deg, #bf5af2, #0a84ff)' }}
        >
          <Bot size={24} className="text-white" />
        </motion.div>
        <h1 className="text-2xl font-black text-white/90">
          Netflix<span className="gradient-text">AI</span> Assistant
        </h1>
        <p className="text-xs mt-1.5" style={{ color: 'rgba(255,255,255,0.3)' }}>
          Powered by Groq llama3 · Ask anything about movies & shows
        </p>
      </motion.div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0`}
                style={{
                  background: msg.role === 'assistant'
                    ? 'linear-gradient(135deg, #bf5af2, #0a84ff)'
                    : 'rgba(255,255,255,0.08)',
                  border: msg.role === 'user' ? '1px solid rgba(255,255,255,0.1)' : 'none',
                }}>
                {msg.role === 'assistant'
                  ? <Bot size={14} className="text-white" />
                  : <User size={14} style={{ color: 'rgba(255,255,255,0.6)' }} />}
              </div>

              <div className={`max-w-[80%] space-y-2 flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className="px-4 py-3 rounded-2xl text-sm leading-relaxed"
                  style={msg.role === 'user' ? {
                    background: 'linear-gradient(135deg, rgba(255,45,85,0.2), rgba(191,90,242,0.2))',
                    border: '1px solid rgba(191,90,242,0.2)',
                    color: 'rgba(255,255,255,0.85)',
                    borderTopRightRadius: 4,
                  } : {
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    color: 'rgba(255,255,255,0.7)',
                    borderTopLeftRadius: 4,
                    backdropFilter: 'blur(20px)',
                  }}
                >
                  {msg.content}
                </div>
                {msg.suggestions?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {msg.suggestions.map((s, j) => (
                      <span key={j} className="pill text-[10px]"
                        style={{ background: 'rgba(255,159,10,0.1)', border: '1px solid rgba(255,159,10,0.2)', color: '#ff9f0a' }}>
                        🎬 {s.title}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #bf5af2, #0a84ff)' }}>
              <Bot size={14} className="text-white" />
            </div>
            <div className="px-4 py-3 rounded-2xl rounded-tl-sm"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <div className="flex gap-1.5 items-center h-4">
                {[0, 1, 2].map(i => (
                  <motion.div key={i} className="w-1.5 h-1.5 rounded-full"
                    style={{ background: '#bf5af2' }}
                    animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
                    transition={{ delay: i * 0.15, repeat: Infinity, duration: 0.7 }} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick suggestions */}
      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {SUGGESTIONS.map(s => (
            <motion.button key={s} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={() => send(s)}
              className="text-xs px-3 py-1.5 rounded-xl transition-all"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.45)' }}>
              {s}
            </motion.button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex items-end gap-3 p-3 rounded-2xl"
        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(40px)' }}>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
          placeholder="Ask about movies, shows, recommendations..."
          rows={1}
          className="flex-1 bg-transparent text-white/80 placeholder-white/20 outline-none text-sm resize-none"
          style={{ minHeight: '24px', maxHeight: '120px' }}
        />
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => send()}
          disabled={!input.trim() || loading}
          className="w-9 h-9 rounded-xl flex items-center justify-center transition-all"
          style={{
            background: input.trim() ? 'linear-gradient(135deg, #bf5af2, #0a84ff)' : 'rgba(255,255,255,0.06)',
            boxShadow: input.trim() ? '0 0 20px rgba(191,90,242,0.4)' : 'none',
            opacity: loading ? 0.5 : 1,
          }}
        >
          <Send size={14} className="text-white" />
        </motion.button>
      </div>
    </div>
  )
}
