import { motion } from 'framer-motion'

const STEPS = [
  { num: '01', icon: '📄', title: 'Upload JD',      desc: 'PDF, Word, image, or plain text — all formats parsed and sanitised.' },
  { num: '02', icon: '🧠', title: 'JD Analysis',    desc: 'Skills, responsibilities, question themes extracted. 15+ questions generated.' },
  { num: '03', icon: '📹', title: 'Video Room',     desc: 'Internal WebRTC session. No third-party. Real-time speech-to-text.' },
  { num: '04', icon: '🎤', title: 'Mock Interview', desc: '7-stage structured interview — technical, behavioural, situational.' },
  { num: '05', icon: '📊', title: 'AI Evaluation',  desc: '100-point rubric across 4 dimensions. Cracking probability calculated.' },
  { num: '06', icon: '💼', title: 'HR + Salary',    desc: 'Culture fit scoring + salary negotiation against market percentiles.' },
]

export default function PipelineSection() {
  return (
    <section id="pipeline" className="py-32 px-6 relative">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <span className="font-mono text-xs uppercase tracking-widest text-blue-light mb-4 block">The Pipeline</span>
          <h2 className="font-display font-bold text-5xl md:text-6xl tracking-tight mb-4" style={{ letterSpacing: '-2px' }}>
            Six steps.<br />One complete loop.
          </h2>
          <p className="text-text-2 text-lg max-w-lg font-light leading-relaxed">
            Coordinated specialist agents, fully automated, fully personalised to your exact job description.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/5 rounded-3xl overflow-hidden border border-white/6">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.07 }}
              className="bg-surface hover:bg-surface2 p-8 transition-colors duration-300 group relative overflow-hidden"
            >
              {/* Hover top line */}
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-blue-DEFAULT to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <p className="font-mono text-xs text-text-3 tracking-widest mb-5">{step.num}</p>
              <span className="text-3xl block mb-4">{step.icon}</span>
              <h3 className="font-display font-semibold text-lg mb-3 tracking-tight">{step.title}</h3>
              <p className="text-sm text-text-2 leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
