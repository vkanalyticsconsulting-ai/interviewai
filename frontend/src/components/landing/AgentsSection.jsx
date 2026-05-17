import { motion } from 'framer-motion'

const AGENTS = [
  {
    num: 'AGENT_00', icon: '🎯', name: 'Manager Agent', tag: 'Root Orchestrator',
    tagColor: 'bg-blue-DEFAULT/10 text-blue-light border-blue-DEFAULT/20',
    glowColor: '#4f6ef7',
    desc: 'Command centre. Sanitises input, routes between agents, maintains full session state, delivers verdict.',
    feats: ['Input sanitisation & normalisation', 'Pipeline state management', 'Error handling & retries', 'Final verdict delivery'],
  },
  {
    num: 'AGENT_01', icon: '📹', name: 'Video Room Agent', tag: 'New in v1.1',
    tagColor: 'bg-cyan/8 text-cyan border-cyan/20',
    glowColor: '#22d3ee',
    desc: 'Manages internal WebRTC video session — no third-party dependency. Real-time Whisper STT pipeline.',
    feats: ['WebRTC peer-to-peer connection', 'Whisper speech-to-text', 'Session timer & auto-close', 'Rejoin link on disconnect'],
  },
  {
    num: 'AGENT_02', icon: '🧠', name: 'JD Analyst Agent', tag: 'Sub-Agent 1',
    tagColor: 'bg-brand-purple/10 text-brand-purple border-brand-purple/20',
    glowColor: '#a78bfa',
    desc: 'Parses your JD and builds a complete study pack with 15+ tailored questions and model answers.',
    feats: ['Skill & responsibility extraction', 'Ranked study topics with hours', '15+ categorised questions', 'Role-specific model answers'],
  },
  {
    num: 'AGENT_03', icon: '🎤', name: 'Interview Agent', tag: 'Sub-Agent 2',
    tagColor: 'bg-brand-amber/10 text-brand-amber border-brand-amber/20',
    glowColor: '#f59e0b',
    desc: '7-stage structured mock interview. Probes for depth, tracks behavioural signals, adapts difficulty.',
    feats: ['7-stage interview structure', 'Behavioural signal tracking', 'Adaptive question difficulty', '30-minute session cap'],
  },
  {
    num: 'AGENT_04', icon: '📊', name: 'Evaluation Agent', tag: 'Sub-Agent 3',
    tagColor: 'bg-blue-DEFAULT/10 text-blue-light border-blue-DEFAULT/20',
    glowColor: '#4f6ef7',
    desc: '100-point rubric across 4 dimensions. Cracking probability. 70% threshold gate to HR round.',
    feats: ['100-point objective rubric', 'Cracking probability %', 'Strength & gap analysis', '70% threshold gate'],
  },
  {
    num: 'AGENT_05', icon: '💼', name: 'HR / Salary Agent', tag: 'Sub-Agent 4',
    tagColor: 'bg-brand-green/10 text-brand-green border-brand-green/20',
    glowColor: '#10b981',
    desc: 'Culture fit scoring and salary negotiation anchored to real market percentile bands.',
    feats: ['4-dimension culture fit rubric', 'Market-benchmarked salary bands', 'Max 2 negotiation rounds', 'SELECTED / SHORTLISTED / NOT SELECTED'],
  },
]

export default function AgentsSection() {
  return (
    <section id="agents" className="py-32 px-6 bg-surface/30">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <span className="font-mono text-xs uppercase tracking-widest text-blue-light mb-4 block">The Team</span>
          <h2 className="font-display font-bold text-5xl md:text-6xl tracking-tight mb-4" style={{ letterSpacing: '-2px' }}>
            Five specialist<br />AI agents.
          </h2>
          <p className="text-text-2 text-lg max-w-lg font-light leading-relaxed">
            Each a specialist. Coordinated by the Manager Agent via structured JSON. No sub-agent speaks directly to you.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {AGENTS.map((a, i) => (
            <motion.div
              key={a.num}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="bg-surface border border-white/6 rounded-2xl p-7 relative overflow-hidden group hover:border-white/12 transition-all duration-300 hover:-translate-y-1"
            >
              {/* Glow blob */}
              <div
                className="absolute -top-12 -right-12 w-32 h-32 rounded-full opacity-0 group-hover:opacity-10 transition-opacity duration-500 blur-2xl"
                style={{ background: a.glowColor }}
              />
              <p className="font-mono text-[10px] text-text-3 tracking-widest mb-4">{a.num}</p>
              <div className="text-2xl mb-4">{a.icon}</div>
              <h3 className="font-display font-semibold text-lg mb-2 tracking-tight">{a.name}</h3>
              <p className="text-sm text-text-2 leading-relaxed mb-4">{a.desc}</p>
              <span className={`font-mono text-[10px] px-3 py-1.5 rounded-full border ${a.tagColor} mb-4 inline-block`}>{a.tag}</span>
              <ul className="space-y-0 mt-2">
                {a.feats.map(f => (
                  <li key={f} className="flex items-center gap-2.5 text-xs text-text-2 py-1.5 border-t border-white/4">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-DEFAULT flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
