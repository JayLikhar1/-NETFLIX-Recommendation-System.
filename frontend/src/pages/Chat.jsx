import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Bot, User, Sparkles, Mic } from 'lucide-react'
import { mlAPI } from '../utils/api'

const SUGGESTIONS = [
  'Recommend a thriller movie',
  'What are the best Korean dramas?',
  'Find me a comedy under 90 minutes',
  'What trending shows should I watch?',
  'Explain why you recommended that',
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
      const { response, suggestions } = res.data
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response,
        suggestions: suggestions || [],
      }])
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "Sorry, I'm having trouble connecting right now. Please make sure the ML service is running.",
      }])
    }
    setLoading(false)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  return (
    <div className="min-h-screen pt-20 flex flex-col max-w-3xl mx-auto px-4 pb-4">
      {/* Header */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-6 text-center">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-600 to-purple-600 flex items-center justify-center mx-auto mb-3 glow-red">
          <Bot size={22} className="text-white" />
        </div>
        <h1 className="text-2xl font-black text-white/80">NetflixAI <span className="gradient-text">Assistant</span></h1>
        <p className="text-white/30 text-sm mt-1">Powered by Groq LLM · Ask anything about movies & shows</p>
      </motion.div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0
                ${msg.role === 'assistant' ? 'bg-gradient-to-br from-red-600 to-purple-600' : 'bg-white/10'}`}>
                {msg.role === 'assistant' ? <Bot size={14} className="text-white" /> : <User size={14} className="text-white/60" />}
              </div>

              <div className={`max-w-[80%] space-y-2 ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed
                  ${msg.role === 'user'
                    ? 'bg-red-600/20 border border-red-500/20 text-white/80 rounded-tr-sm'
                    : 'glass border border-white/5 text-white/70 rounded-tl-sm'
                  }`}>
                  {msg.content}
                </div>

                {/* Suggestions from chatbot */}
                {msg.suggestions?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {msg.suggestions.map((s, j) => (
                      <span key={j} className="text-xs px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-white/50">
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
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-red-600 to-purple-600 flex items-center justify-center">
              <Bot size={14} className="text-white" />
            </div>
            <div className="glass border border-white/5 px-4 py-3 rounded-2xl rounded-tl-sm">
              <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-white/30"
                    animate={{ y: [0, -4, 0] }} transition={{ delay: i * 0.15, repeat: Infinity, duration: 0.6 }} />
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
            <motion.button
              key={s}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => send(s)}
              className="text-xs px-3 py-1.5 glass rounded-full border border-white/10 text-white/50 hover:text-white/70 hover:border-white/20 transition-all"
            >
              {s}
            </motion.button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="glass-strong rounded-2xl flex items-end gap-3 p-3 border border-white/10 focus-within:border-red-500/30 transition-colors">
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask about movies, shows, recommendations..."
          rows={1}
          className="flex-1 bg-transparent text-white/80 placeholder-white/20 outline-none text-sm resize-none max-h-32"
          style={{ minHeight: '24px' }}
        />
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => send()}
          disabled={!input.trim() || loading}
          className="w-9 h-9 rounded-xl bg-red-600 disabled:opacity-30 flex items-center justify-center glow-red transition-opacity"
        >
          <Send size={14} className="text-white" />
        </motion.button>
      </div>
    </div>
  )
}
