import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Mic, MicOff, Video, VideoOff, Clock, CheckCircle } from 'lucide-react'
import { useSessionStore } from '../store/sessionStore'
import { submitAnswer, evaluateInterview } from '../services/api'
import toast from 'react-hot-toast'

const CAT_COLORS = {
  Technical: 'text-blue-light bg-blue-DEFAULT/10 border-blue-DEFAULT/20',
  Behavioural: 'text-brand-purple bg-brand-purple/10 border-brand-purple/20',
  Situational: 'text-brand-amber bg-brand-amber/10 border-brand-amber/20',
  Warmup: 'text-brand-green bg-brand-green/8 border-brand-green/20',
  Closing: 'text-text-2 bg-white/5 border-white/10',
  HR: 'text-brand-green bg-brand-green/8 border-brand-green/20',
}

export default function InterviewRoom() {
  const { sessionId, currentQuestion, transcript, appendTranscript, setCurrentQuestion, setEvaluation, setStage, candidateName } = useSessionStore()
  const [answer, setAnswer] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [interviewDone, setInterviewDone] = useState(false)
  const [evaluating, setEvaluating] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [micOn, setMicOn] = useState(false)
  const [camOn, setCamOn] = useState(false)
  const textareaRef = useRef(null)
  const bottomRef = useRef(null)
  const timerRef = useRef(null)

  // Timer
  useEffect(() => {
    timerRef.current = setInterval(() => setElapsed(p => p + 1), 1000)
    return () => clearInterval(timerRef.current)
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [transcript, currentQuestion])

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  async function handleSubmit() {
    if (!answer.trim() || submitting) return
    setSubmitting(true)
    const ans = answer.trim()
    setAnswer('')

    try {
      const res = await submitAnswer(
        sessionId,
        currentQuestion.question,
        currentQuestion.question_number,
        currentQuestion.category,
        ans,
      )

      appendTranscript({
        question: currentQuestion.question,
        category: currentQuestion.category,
        answer: ans,
        signals: res.signals,
      })

      if (res.next?.interview_complete) {
        setInterviewDone(true)
        clearInterval(timerRef.current)
      } else {
        setCurrentQuestion(res.next)
      }
    } catch (err) {
      toast.error('Failed to submit answer. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleEvaluate() {
    setEvaluating(true)
    try {
      const res = await evaluateInterview(sessionId)
      setEvaluation(res.evaluation)
      setStage('evaluated')
      toast.success('Evaluation complete!')
    } catch (err) {
      toast.error('Evaluation failed: ' + (err.response?.data?.detail || err.message))
    } finally {
      setEvaluating(false)
    }
  }

  return (
    <div className="flex flex-col h-[700px] bg-surface border border-white/8 rounded-2xl overflow-hidden">
      {/* Header bar */}
      <div className="flex items-center justify-between px-6 py-4 bg-surface2 border-b border-white/6">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-brand-red rounded-full animate-pulse" />
          <span className="font-mono text-xs text-text-2">LIVE INTERVIEW SESSION</span>
        </div>
        <div className="flex items-center gap-4">
          {/* Fake video controls */}
          <button onClick={() => setCamOn(!camOn)} className={`p-2 rounded-lg transition-colors ${camOn ? 'bg-blue-DEFAULT/20 text-blue-light' : 'bg-white/5 text-text-3'}`}>
            {camOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
          </button>
          <button onClick={() => setMicOn(!micOn)} className={`p-2 rounded-lg transition-colors ${micOn ? 'bg-blue-DEFAULT/20 text-blue-light' : 'bg-white/5 text-text-3'}`}>
            {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </button>
          <div className={`flex items-center gap-2 font-mono text-sm px-3 py-1.5 rounded-lg ${elapsed > 1500 ? 'text-brand-red bg-brand-red/10' : 'text-text-2 bg-white/5'}`}>
            <Clock className="w-3.5 h-3.5" />
            {fmt(elapsed)} / 30:00
          </div>
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {/* Welcome */}
        <div className="flex gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-DEFAULT to-cyan flex items-center justify-center text-xs font-bold flex-shrink-0">AI</div>
          <div className="bg-blue-DEFAULT/8 border border-blue-DEFAULT/15 rounded-2xl rounded-tl-sm px-4 py-3 max-w-lg">
            <p className="text-sm leading-relaxed">
              Welcome{candidateName ? `, ${candidateName}` : ''}! I'm your AI interviewer today. We'll have a structured session covering technical skills, behavioural questions, and problem-solving. Please take your time with each answer. Ready to begin?
            </p>
          </div>
        </div>

        {/* Transcript */}
        {transcript.map((entry, i) => (
          <div key={i} className="space-y-3">
            {/* AI question */}
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-DEFAULT to-cyan flex items-center justify-center text-xs font-bold flex-shrink-0">AI</div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`font-mono text-xs px-2 py-0.5 rounded-full border ${CAT_COLORS[entry.category] || CAT_COLORS.Technical}`}>{entry.category}</span>
                </div>
                <div className="bg-blue-DEFAULT/8 border border-blue-DEFAULT/15 rounded-2xl rounded-tl-sm px-4 py-3 max-w-lg">
                  <p className="text-sm leading-relaxed">{entry.question}</p>
                </div>
              </div>
            </div>
            {/* Candidate answer */}
            <div className="flex gap-3 flex-row-reverse">
              <div className="w-8 h-8 rounded-full bg-surface2 border border-white/10 flex items-center justify-center text-xs font-bold flex-shrink-0">
                {candidateName?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="bg-surface2 border border-white/8 rounded-2xl rounded-tr-sm px-4 py-3 max-w-lg">
                <p className="text-sm leading-relaxed">{entry.answer}</p>
              </div>
            </div>
          </div>
        ))}

        {/* Current question */}
        {currentQuestion && !interviewDone && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-DEFAULT to-cyan flex items-center justify-center text-xs font-bold flex-shrink-0">AI</div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1.5">
                <span className={`font-mono text-xs px-2 py-0.5 rounded-full border ${CAT_COLORS[currentQuestion.category] || CAT_COLORS.Technical}`}>
                  {currentQuestion.category}
                </span>
                <span className="font-mono text-xs text-text-3">Q{currentQuestion.question_number}</span>
              </div>
              <div className="bg-blue-DEFAULT/8 border border-blue-DEFAULT/15 rounded-2xl rounded-tl-sm px-4 py-3 max-w-lg">
                <p className="text-sm leading-relaxed">{currentQuestion.question}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Interview complete */}
        {interviewDone && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-DEFAULT to-cyan flex items-center justify-center text-xs font-bold flex-shrink-0">AI</div>
            <div className="bg-blue-DEFAULT/8 border border-blue-DEFAULT/15 rounded-2xl rounded-tl-sm px-4 py-3 max-w-lg">
              <p className="text-sm leading-relaxed">
                Thank you{candidateName ? `, ${candidateName}` : ''}! That completes our interview. You've answered all the questions thoughtfully. I'll now pass your responses to the Evaluation Agent for scoring. Good luck! 🎯
              </p>
            </div>
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      {!interviewDone ? (
        <div className="border-t border-white/6 p-4 bg-surface">
          <div className="flex gap-3">
            <textarea
              ref={textareaRef}
              value={answer}
              onChange={e => setAnswer(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit() } }}
              placeholder="Type your answer… (Enter to send, Shift+Enter for new line)"
              className="flex-1 bg-bg border border-white/8 rounded-xl px-4 py-3 font-mono text-sm text-text placeholder-text-3 outline-none focus:border-blue-DEFAULT resize-none transition-colors min-h-[56px] max-h-[140px]"
              rows={2}
            />
            <button
              onClick={handleSubmit}
              disabled={submitting || !answer.trim()}
              className="w-12 h-12 self-end bg-blue-DEFAULT hover:bg-blue-light text-white rounded-xl flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-blue-glow">
              {submitting ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </div>
      ) : (
        <div className="border-t border-white/6 p-4 bg-surface">
          <button onClick={handleEvaluate} disabled={evaluating}
            className="w-full bg-gradient-to-r from-brand-green to-cyan text-bg font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all hover:shadow-lg disabled:opacity-50">
            {evaluating ? (
              <><div className="w-4 h-4 border-2 border-bg/40 border-t-bg rounded-full animate-spin" />Evaluating your responses…</>
            ) : (
              <><CheckCircle className="w-5 h-5" />Get My Evaluation Score →</>
            )}
          </button>
        </div>
      )}
    </div>
  )
}
