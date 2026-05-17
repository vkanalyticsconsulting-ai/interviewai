import { motion } from 'framer-motion'
import { Trophy, RefreshCw, Star } from 'lucide-react'
import { useSessionStore } from '../store/sessionStore'

export default function FinalVerdict() {
  const { finalVerdict, hrOutcome, evaluation, candidateName, roleTitle, reset } = useSessionStore()
  const decision = hrOutcome?.decision || 'NOT SELECTED'
  const isSelected = decision === 'SELECTED'
  const isShortlisted = decision === 'SHORTLISTED'

  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
      {/* Emoji + status */}
      <div className="mb-8">
        <div className="text-7xl mb-4">{isSelected ? '🎉' : isShortlisted ? '📋' : '📈'}</div>
        <div className={`inline-block font-display text-4xl font-bold mb-2 ${
          isSelected ? 'text-brand-green' : isShortlisted ? 'text-brand-amber' : 'text-brand-red'
        }`}>
          {decision}
        </div>
        <p className="text-text-2 text-lg">for the <span className="text-text font-semibold">{roleTitle}</span> position</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Technical Score', value: `${evaluation?.total_score || 0}/100`, color: 'text-blue-light' },
          { label: 'Crack Probability', value: `${evaluation?.cracking_probability_percent || 0}%`, color: 'text-brand-green' },
          { label: 'Culture Fit', value: hrOutcome?.culture_fit_score ? `${hrOutcome.culture_fit_score}/100` : '—', color: 'text-brand-purple' },
          { label: 'Salary Offered', value: hrOutcome?.salary_offer_final || hrOutcome?.offer_details?.base_salary || '—', color: 'text-brand-amber' },
        ].map(stat => (
          <div key={stat.label} className="bg-surface border border-white/8 rounded-2xl p-4">
            <div className={`font-display text-2xl font-bold mb-1 ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-text-3 font-mono">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Verdict text */}
      <div className="bg-surface border border-white/8 rounded-2xl p-6 mb-8 text-left">
        <pre className="text-sm text-text-2 leading-relaxed whitespace-pre-wrap font-body">{finalVerdict}</pre>
      </div>

      {/* Offer details if selected */}
      {isSelected && hrOutcome?.offer_details && (
        <div className="bg-brand-green/5 border border-brand-green/20 rounded-2xl p-6 mb-8 text-left">
          <h3 className="font-display font-semibold text-brand-green mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5" /> Offer Details
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {[
              ['Base Salary', hrOutcome.offer_details.base_salary],
              ['Start Date', hrOutcome.offer_details.start_date_proposed],
              ['Notice Period', hrOutcome.offer_details.notice_period_accepted],
            ].map(([k, v]) => v && (
              <div key={k}>
                <p className="text-xs text-text-3 font-mono mb-1">{k}</p>
                <p className="text-sm font-semibold">{v}</p>
              </div>
            ))}
            {hrOutcome.offer_details.benefits?.length > 0 && (
              <div className="col-span-2">
                <p className="text-xs text-text-3 font-mono mb-2">Benefits</p>
                <div className="flex flex-wrap gap-2">
                  {hrOutcome.offer_details.benefits.map(b => (
                    <span key={b} className="text-xs bg-brand-green/10 border border-brand-green/20 text-brand-green px-3 py-1 rounded-full">{b}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CTA */}
      <div className="flex gap-4 justify-center">
        <button onClick={reset}
          className="flex items-center gap-2 bg-surface border border-white/12 text-text-2 hover:text-text px-6 py-3 rounded-xl font-semibold transition-all hover:border-white/20">
          <RefreshCw className="w-4 h-4" /> Start New Session
        </button>
        {isSelected && (
          <div className="flex items-center gap-2 bg-brand-green/10 border border-brand-green/20 text-brand-green px-6 py-3 rounded-xl font-semibold">
            <Star className="w-4 h-4" /> Offer letter in 2 business days
          </div>
        )}
      </div>

      <p className="mt-8 text-sm text-text-3 italic">
        This platform exists to help you grow. Keep going — every interview makes you better. 💪
      </p>
    </motion.div>
  )
}
