import { motion, AnimatePresence } from 'framer-motion'
import { useSessionStore } from '../store/sessionStore'
import Stepper from '../components/Stepper.jsx'
import JDUploader from '../components/JDUploader.jsx'
import StudyPack from '../components/StudyPack.jsx'
import InterviewRoom from '../components/InterviewRoom.jsx'
import EvaluationReport from '../components/EvaluationReport.jsx'
import HRRound from '../components/HRRound.jsx'
import FinalVerdict from '../components/FinalVerdict.jsx'

const STAGE_TITLES = {
  upload:    { title: 'Upload Your Job Description', sub: 'Paste, type, or upload — our JD Analyst Agent does the rest.' },
  jd_done:   { title: 'Your Study Pack is Ready', sub: 'Review your skills, study topics, and 15+ tailored questions before starting.' },
  interview: { title: 'Live Mock Interview', sub: 'Answer questions one at a time. The Interview Agent adapts based on your responses.' },
  evaluated: { title: 'Evaluation Report', sub: 'Scored across 4 dimensions by the Evaluation Agent.' },
  hr:        { title: 'HR & Salary Round', sub: 'Congratulations on passing! Culture fit + salary negotiation.' },
  complete:  { title: 'Final Verdict', sub: 'Your complete assessment and next steps.' },
}

function StagePanel({ stage }) {
  const panels = {
    upload:    <JDUploader />,
    jd_done:   <StudyPack />,
    interview: <InterviewRoom />,
    evaluated: <EvaluationReport />,
    hr:        <HRRound />,
    complete:  <FinalVerdict />,
  }
  return panels[stage] || <JDUploader />
}

export default function Session() {
  const { stage } = useSessionStore()
  const info = STAGE_TITLES[stage] || STAGE_TITLES.upload

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 md:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Section heading */}
        <div className="mb-10 text-center">
          <span className="font-mono text-xs uppercase tracking-widest text-blue-light mb-3 block">
            InterviewAI · Session
          </span>
          <AnimatePresence mode="wait">
            <motion.h1
              key={info.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="font-display font-bold text-3xl md:text-4xl tracking-tight mb-3"
              style={{ letterSpacing: '-1px' }}
            >
              {info.title}
            </motion.h1>
          </AnimatePresence>
          <p className="text-text-2 text-base">{info.sub}</p>
        </div>

        {/* Stepper */}
        <Stepper stage={stage} />

        {/* Panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={stage}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.4 }}
          >
            <StagePanel stage={stage} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
