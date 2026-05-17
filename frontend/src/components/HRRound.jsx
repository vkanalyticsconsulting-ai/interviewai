import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Send, Briefcase } from 'lucide-react'
import { useSessionStore } from '../store/sessionStore'
import { sendHRMessage } from '../services/api'
import toast from 'react-hot-toast'

export default function HRRound() {
  const { sessionId, hrTranscript, appendHrTranscript, currentQuestion, setHrOutcome, setFinalVerdict, setStage } = useSessionStore()
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)

  // currentQuestion holds the initial HR welcome message
  const initialMsg = currentQuestion?.message || currentQuestion?.question_for_candidate || ''

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [hrTranscript])

  async function handleSend() {
    if (!message.trim() || sending) return
    const msg = message.trim()
    setMessage('')
    setSending(true)
    appendHrTranscript({ role: 'candidate', content: msg })

    try {
      const res = await sendHRMessage(sessionId, msg)
      appendHrTranscript({ role: 'hr', content: res.hr?.message || '' })

      if (res.complete) {
        setHrOutcome(res.hr)
        setFinalVerdict(res.final_verdict || '')
        setStage('complete')
        toast.success('HR Round complete!')
      }
    } catch (err) {
      toast.error('Failed to send message')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex flex-col h-[600px] bg-surface border border-white/8 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 bg-surface2 border-b border-white/6">
        <div className="w-8 h-8 rounded-full bg-brand-green/20 border border-brand-green/30 flex items-center justify-center">
          <Briefcase className="w-4 h-4 text-brand-green" />
        </div>
        <div>
          <p className="font-semibold text-sm">HR & Salary Negotiation Round</p>
          <p className="text-xs text-text-3 font-mono">Culture fit · Logistics · Salary</p>
        </div>
        <div className="ml-auto bg-brand-green/10 border border-brand-green/20 text-brand-green font-mono text-xs px-3 py-1.5 rounded-full">LIVE</div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {/* Initial HR message */}
        {initialMsg && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-brand-green/20 border border-brand-green/30 flex items-center justify-center text-xs font-bold text-brand-green flex-shrink-0">HR</div>
            <div className="bg-brand-green/5 border border-brand-green/15 rounded-2xl rounded-tl-sm px-4 py-3 max-w-lg">
              <p className="text-sm leading-relaxed">{initialMsg}</p>
            </div>
          </div>
        )}

        {/* HR transcript */}
        {hrTranscript.map((entry, i) => (
          <div key={i} className={`flex gap-3 ${entry.role === 'candidate' ? 'flex-row-reverse' : ''}`}>
            {entry.role === 'hr' ? (
              <div className="w-8 h-8 rounded-full bg-brand-green/20 border border-brand-green/30 flex items-center justify-center text-xs font-bold text-brand-green flex-shrink-0">HR</div>
            ) : (
              <div className="w-8 h-8 rounded-full bg-surface2 border border-white/10 flex items-center justify-center text-xs font-bold flex-shrink-0">Me</div>
            )}
            <div className={`rounded-2xl px-4 py-3 max-w-lg text-sm leading-relaxed ${
              entry.role === 'hr'
                ? 'bg-brand-green/5 border border-brand-green/15 rounded-tl-sm'
                : 'bg-surface2 border border-white/8 rounded-tr-sm'
            }`}>
              {entry.content}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-white/6 p-4 bg-surface">
        <div className="flex gap-3">
          <input
            value={message}
            onChange={e => setMessage(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleSend() }}
            placeholder="Type your response to the HR round…"
            className="flex-1 bg-bg border border-white/8 rounded-xl px-4 py-3 text-sm text-text placeholder-text-3 outline-none focus:border-brand-green transition-colors"
          />
          <button onClick={handleSend} disabled={sending || !message.trim()}
            className="w-12 h-12 bg-brand-green hover:bg-emerald-400 text-bg rounded-xl flex items-center justify-center transition-all disabled:opacity-40">
            {sending ? <div className="w-4 h-4 border-2 border-bg/40 border-t-bg rounded-full animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  )
}
