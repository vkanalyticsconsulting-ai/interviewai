import { motion } from 'framer-motion'
import { TrendingUp, AlertTriangle, CheckCircle, ArrowRight } from 'lucide-react'
import { useSessionStore } from '../store/sessionStore'
import { startHR } from '../services/api'
import { useState } from 'react'
import toast from 'react-hot-toast'

const PROB_COLOR = (score) => {
  if (score >= 80) return 'text-brand-green'
  if (score >= 60) return 'text-brand-amber'
  return 'text-brand-red'
}

function ScoreBar({ label, score, max, color }) {
  return (
    <div className="mb-5">
      <div className="flex justify-between mb-2">
        <span className="text-sm font-medium">{label}</span>
        <span className="font-mono text-sm text-blue-light">{score}/{max}</span>
      </div>
      <div className="h-1.5 bg-white/6 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(score / max) * 100}%` }}
          transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
    </div>
  )
}

export default function EvaluationReport() {
  const { evaluation, sessionId, setStage, setCurrentQuestion } = useSessionStore()
  const [starting, setStarting] = useState(false)

  if (!evaluation) return null

  const { total_score, cracking_probability_percent, category_scores, strengths, improvement_areas, proceed_to_hr_round, summary_for_candidate } = evaluation

  async function handleHR() {
    setStarting(true)
    try {
      const res = await startHR(sessionId)
      setCurrentQuestion(res.hr)
      setStage('hr')
      toast.success('HR Round started!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to start HR round')
    } finally {
      setStarting(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      {/* Score hero */}
      <div className="bg-gradient-to-br from-surface to-surface2 border border-white/8 rounded-2xl p-8 mb-6 text-center">
        <p className="text-xs font-mono uppercase tracking-widest text-text-3 mb-4">Evaluation Agent · Final Score</p>
        <div className={`font-display text-8xl font-bold mb-2 ${PROB_COLOR(total_score)}`}>
          {total_score}<span className="text-4xl text-text-2">/100</span>
        </div>
        <div className={`font-mono text-lg mb-6 ${PROB_COLOR(cracking_probability_percent)}`}>
          {cracking_probability_percent}% chance of cracking this role
        </div>
        <div className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm ${
          proceed_to_hr_round
            ? 'bg-brand-green/10 border border-brand-green/30 text-brand-green'
            : 'bg-brand-red/10 border border-brand-red/30 text-brand-red'
        }`}>
          {proceed_to_hr_round ? <><CheckCircle className="w-4 h-4" /> HR Round Unlocked!</> : <><AlertTriangle className="w-4 h-4" /> Below 70% threshold</>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Category scores */}
        <div className="bg-surface border border-white/8 rounded-2xl p-6">
          <h3 className="font-display font-semibold text-lg mb-5">Score Breakdown</h3>
          <ScoreBar label="Technical Accuracy" score={category_scores.technical_accuracy} max={40} color="linear-gradient(90deg,#4f6ef7,#7b95ff)" />
          <ScoreBar label="Communication & Clarity" score={category_scores.communication_clarity} max={25} color="linear-gradient(90deg,#10b981,#34d399)" />
          <ScoreBar label="Behavioural / Soft Skills" score={category_scores.behavioural_soft_skills} max={20} color="linear-gradient(90deg,#a78bfa,#c4b5fd)" />
          <ScoreBar label="Problem Solving" score={category_scores.problem_solving} max={15} color="linear-gradient(90deg,#f59e0b,#fcd34d)" />
        </div>

        {/* Strengths */}
        <div className="bg-surface border border-white/8 rounded-2xl p-6">
          <h3 className="font-display font-semibold text-lg mb-4">Your Strengths</h3>
          <div className="space-y-3">
            {(strengths || []).map((s, i) => (
              <div key={i} className="flex gap-3 items-start">
                <CheckCircle className="w-4 h-4 text-brand-green mt-0.5 flex-shrink-0" />
                <p className="text-sm text-text-2 leading-relaxed">{s}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Improvement Areas */}
      {(improvement_areas || []).length > 0 && (
        <div className="bg-surface border border-white/8 rounded-2xl p-6 mb-6">
          <h3 className="font-display font-semibold text-lg mb-4">Areas to Improve</h3>
          <div className="space-y-4">
            {improvement_areas.map((area, i) => (
              <div key={i} className="bg-bg border border-white/6 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-brand-amber flex-shrink-0" />
                  <span className="font-semibold text-sm">{area.area}</span>
                </div>
                <p className="text-sm text-text-2 mb-2 leading-relaxed">{area.specific_gap}</p>
                <p className="text-sm text-blue-light">→ {area.recommended_action}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary */}
      {summary_for_candidate && (
        <div className="bg-blue-DEFAULT/5 border border-blue-DEFAULT/15 rounded-2xl p-5 mb-6">
          <p className="text-sm text-text-2 leading-relaxed">{summary_for_candidate}</p>
        </div>
      )}

      {/* CTA */}
      {proceed_to_hr_round ? (
        <button onClick={handleHR} disabled={starting}
          className="w-full bg-gradient-to-r from-brand-green to-cyan text-bg font-bold text-lg py-5 rounded-2xl flex items-center justify-center gap-3 hover:-translate-y-0.5 hover:shadow-xl transition-all disabled:opacity-50">
          <TrendingUp className="w-5 h-5" />
          {starting ? 'Starting HR Round…' : 'Proceed to HR & Salary Round →'}
        </button>
      ) : (
        <div className="text-center py-6">
          <p className="text-text-2 text-sm mb-4">Score below 70% — HR round not available this time.</p>
          <p className="text-text-3 text-sm">Work on the improvement areas above and try again. You've got this! 💪</p>
        </div>
      )}
    </motion.div>
  )
}
