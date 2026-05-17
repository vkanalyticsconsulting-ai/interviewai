import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Play, BookOpen, HelpCircle, Wrench } from 'lucide-react'
import { useSessionStore } from '../store/sessionStore'
import { startInterview } from '../services/api'
import toast from 'react-hot-toast'

const CAT_COLORS = {
  Technical: 'bg-blue-DEFAULT/10 text-blue-light border-blue-DEFAULT/20',
  Behavioural: 'bg-brand-purple/10 text-brand-purple border-brand-purple/20',
  Situational: 'bg-brand-amber/10 text-brand-amber border-brand-amber/20',
  HR: 'bg-brand-green/10 text-brand-green border-brand-green/20',
}

function QuestionCard({ q, index }) {
  const [open, setOpen] = useState(false)
  const cat = q.category || 'Technical'
  return (
    <div className={`bg-bg border border-white/6 rounded-2xl overflow-hidden transition-all ${open ? 'border-blue-DEFAULT/30' : ''}`}>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center gap-3 p-4 text-left hover:bg-white/2 transition-colors">
        <span className="text-sm font-medium flex-1 leading-snug">Q{index + 1}. {q.question}</span>
        <span className={`font-mono text-xs px-2.5 py-1 rounded-full border flex-shrink-0 ${CAT_COLORS[cat] || CAT_COLORS.Technical}`}>{cat}</span>
        <ChevronDown className={`w-4 h-4 text-text-3 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
            className="overflow-hidden border-t border-white/6">
            <div className="p-4 pt-3">
              <p className="text-sm text-text-2 leading-relaxed mb-3">
                <span className="text-text font-semibold">Model Answer: </span>{q.model_answer}
              </p>
              {q.tips && (
                <div className="bg-blue-DEFAULT/7 border border-blue-DEFAULT/15 rounded-xl p-3 text-sm text-blue-light">
                  💡 {q.tips}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function StudyPack() {
  const [tab, setTab] = useState('skills')
  const [starting, setStarting] = useState(false)
  const { jdAnalysis, studyPack, sessionId, setCurrentQuestion, setStage } = useSessionStore()

  const qbank = studyPack?.question_bank || []
  const topics = studyPack?.topics || []

  async function handleStartInterview() {
    setStarting(true)
    try {
      const res = await startInterview(sessionId)
      setCurrentQuestion(res.next)
      setStage('interview')
      toast.success('Interview starting!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not start interview')
    } finally {
      setStarting(false)
    }
  }

  const tabs = [
    { id: 'skills', label: '🛠 Skills', icon: Wrench },
    { id: 'topics', label: '📚 Study Plan', icon: BookOpen },
    { id: 'questions', label: `❓ Questions (${qbank.length})`, icon: HelpCircle },
  ]

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      {/* Header */}
      <div className="bg-gradient-to-r from-surface to-surface2 border border-white/8 rounded-2xl rounded-b-none p-7 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight">{jdAnalysis?.role_title}</h2>
          <p className="text-sm text-text-2 font-mono mt-1">
            {[jdAnalysis?.seniority, jdAnalysis?.industry, jdAnalysis?.location].filter(Boolean).join(' · ')}
          </p>
        </div>
        <div className="bg-brand-green/10 border border-brand-green/20 text-brand-green font-mono text-xs px-4 py-2 rounded-full flex-shrink-0">
          {qbank.length} Questions Ready
        </div>
      </div>

      {/* Body */}
      <div className="border border-t-0 border-white/8 rounded-2xl rounded-t-none p-7 bg-surface">
        {/* Tabs */}
        <div className="flex gap-1 bg-bg rounded-xl p-1 mb-7">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 py-2.5 px-3 rounded-lg text-sm font-semibold transition-all ${
                tab === t.id ? 'bg-surface text-text shadow' : 'text-text-2 hover:text-text'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Skills */}
        {tab === 'skills' && (
          <div>
            {[
              { label: 'Required Skills', items: jdAnalysis?.required_skills || [], cls: 'bg-blue-DEFAULT/10 text-blue-light border-blue-DEFAULT/20' },
              { label: 'Preferred Skills', items: jdAnalysis?.preferred_skills || [], cls: 'bg-brand-green/8 text-brand-green border-brand-green/20' },
              { label: 'Soft Skills', items: jdAnalysis?.soft_skills || [], cls: 'bg-brand-purple/10 text-brand-purple border-brand-purple/20' },
            ].map(({ label, items, cls }) => (
              <div key={label} className="mb-6">
                <p className="text-xs font-bold uppercase tracking-widest text-text-3 font-mono mb-3">{label}</p>
                <div className="flex flex-wrap gap-2">
                  {items.length ? items.map(s => (
                    <span key={s} className={`text-sm font-medium px-3 py-1.5 rounded-full border ${cls}`}>{s}</span>
                  )) : <span className="text-sm text-text-3">None identified</span>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Topics */}
        {tab === 'topics' && (
          <div className="space-y-3">
            {topics.map((t, i) => (
              <div key={i} className="bg-bg border border-white/6 rounded-2xl p-5 flex gap-4">
                <span className="font-mono text-xs text-blue-light bg-blue-DEFAULT/10 border border-blue-DEFAULT/15 px-2.5 py-1 rounded-full h-fit flex-shrink-0 mt-0.5">
                  #{String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h4 className="font-display text-base font-semibold mb-1">{t.topic}</h4>
                  <p className="text-sm text-text-2 leading-relaxed mb-2">{t.why_important}</p>
                  <span className="font-mono text-xs text-brand-amber bg-brand-amber/10 border border-brand-amber/15 px-2.5 py-1 rounded-full">
                    ⏱ {t.estimated_prep_hours} hrs
                  </span>
                  {t.resources?.length > 0 && (
                    <p className="text-xs text-text-3 font-mono mt-2">Resources: {t.resources.join(' · ')}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Questions */}
        {tab === 'questions' && (
          <div className="space-y-2">
            {qbank.map((q, i) => <QuestionCard key={i} q={q} index={i} />)}
          </div>
        )}

        {/* CTA */}
        <button onClick={handleStartInterview} disabled={starting}
          className="mt-8 w-full bg-gradient-to-r from-blue-DEFAULT via-blue-light to-brand-purple text-white font-bold text-lg py-5 rounded-2xl flex items-center justify-center gap-3 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-glow transition-all duration-200 disabled:opacity-50">
          <Play className="w-5 h-5" />
          {starting ? 'Starting interview…' : 'Enter Live Mock Interview Room →'}
        </button>
      </div>
    </motion.div>
  )
}
