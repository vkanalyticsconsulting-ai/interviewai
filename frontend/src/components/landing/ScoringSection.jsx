import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'

const BARS = [
  { label: 'Technical Accuracy',      pts: 40, max: 40, color: 'linear-gradient(90deg,#4f6ef7,#7b95ff)' },
  { label: 'Communication & Clarity', pts: 25, max: 40, color: 'linear-gradient(90deg,#10b981,#34d399)' },
  { label: 'Behavioural / Soft Skills', pts: 20, max: 40, color: 'linear-gradient(90deg,#a78bfa,#c4b5fd)' },
  { label: 'Problem Solving',          pts: 15, max: 40, color: 'linear-gradient(90deg,#f59e0b,#fcd34d)' },
]

const PROBS = [
  { range: '90–100%', label: 'Exceptional',            prob: '95%', cls: 'text-brand-green bg-brand-green/10 border-brand-green/20' },
  { range: '80–89%',  label: 'Strong',                 prob: '85%', cls: 'text-brand-green bg-brand-green/10 border-brand-green/20' },
  { range: '70–79%',  label: 'Good — HR Unlocked ✅',  prob: '72%', cls: 'text-brand-green bg-brand-green/10 border-brand-green/20' },
  { range: '60–69%',  label: 'Developing',             prob: '50%', cls: 'text-brand-amber bg-brand-amber/10 border-brand-amber/20' },
  { range: '50–59%',  label: 'Needs work',             prob: '30%', cls: 'text-brand-amber bg-brand-amber/10 border-brand-amber/20' },
  { range: 'Below 50%', label: 'Significant gaps',     prob: '10%', cls: 'text-brand-red bg-brand-red/10 border-brand-red/20' },
]

// Neural network canvas
function NeuralCanvas() {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animId
    const W = canvas.width = canvas.offsetWidth
    const H = canvas.height = canvas.offsetHeight

    const layers = [3, 5, 5, 4, 2]
    const nodes = []
    const xPad = W * 0.1
    const xStep = (W - xPad * 2) / (layers.length - 1)

    layers.forEach((count, li) => {
      const yStep = H / (count + 1)
      for (let ni = 0; ni < count; ni++) {
        nodes.push({
          x: xPad + li * xStep, y: yStep * (ni + 1),
          r: 4 + Math.random() * 2, phase: Math.random() * Math.PI * 2, layer: li,
          color: li === layers.length - 1 ? '#10b981' : li === 0 ? '#22d3ee' : '#4f6ef7',
        })
      }
    })

    const edges = []
    for (let li = 0; li < layers.length - 1; li++) {
      const A = nodes.filter(n => n.layer === li)
      const B = nodes.filter(n => n.layer === li + 1)
      A.forEach(a => B.forEach(b => edges.push({ a, b })))
    }

    const pulses = Array.from({ length: 8 }, () => ({
      edge: edges[Math.floor(Math.random() * edges.length)],
      t: Math.random(), speed: 0.005 + Math.random() * 0.005,
      color: ['#4f6ef7', '#22d3ee', '#a78bfa'][Math.floor(Math.random() * 3)],
    }))

    function draw() {
      animId = requestAnimationFrame(draw)
      ctx.clearRect(0, 0, W, H)
      ctx.fillStyle = '#12121f'
      ctx.fillRect(0, 0, W, H)

      edges.forEach(e => {
        ctx.beginPath()
        ctx.moveTo(e.a.x, e.a.y)
        ctx.lineTo(e.b.x, e.b.y)
        ctx.strokeStyle = 'rgba(79,110,247,0.08)'
        ctx.lineWidth = 0.8
        ctx.stroke()
      })

      pulses.forEach(p => {
        p.t += p.speed
        if (p.t > 1) { p.t = 0; p.edge = edges[Math.floor(Math.random() * edges.length)] }
        const x = p.edge.a.x + (p.edge.b.x - p.edge.a.x) * p.t
        const y = p.edge.a.y + (p.edge.b.y - p.edge.a.y) * p.t
        ctx.beginPath()
        ctx.arc(x, y, 3, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.shadowColor = p.color
        ctx.shadowBlur = 10
        ctx.fill()
        ctx.shadowBlur = 0
      })

      const t = Date.now() / 1000
      nodes.forEach(n => {
        const glow = 0.5 + 0.5 * Math.sin(t * 1.5 + n.phase)
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        ctx.fillStyle = n.color
        ctx.shadowColor = n.color
        ctx.shadowBlur = 6 + glow * 12
        ctx.fill()
        ctx.shadowBlur = 0
      })
    }
    draw()
    return () => cancelAnimationFrame(animId)
  }, [])
  return <canvas ref={canvasRef} className="w-full h-full" />
}

export default function ScoringSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  const [animated, setAnimated] = useState(false)

  useEffect(() => { if (inView) setAnimated(true) }, [inView])

  return (
    <section id="scoring" className="py-32 px-6 bg-bg">
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-16">
          <span className="font-mono text-xs uppercase tracking-widest text-blue-light mb-4 block">Evaluation System</span>
          <h2 className="font-display font-bold text-5xl md:text-6xl tracking-tight" style={{ letterSpacing: '-2px' }}>
            100-point<br />objective rubric.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Score bars */}
          <div ref={ref}>
            <p className="text-text-2 text-base leading-relaxed mb-8">
              Four weighted dimensions scored by the Evaluation Agent. No guesswork — every answer tracked and graded.
            </p>
            {BARS.map((b, i) => (
              <div key={b.label} className="mb-6">
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">{b.label}</span>
                  <span className="font-mono text-sm text-blue-light">{b.pts} pts</span>
                </div>
                <div className="h-1.5 bg-white/6 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={animated ? { width: `${(b.pts / 40) * 100}%` } : {}}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: i * 0.15 }}
                    className="h-full rounded-full"
                    style={{ background: b.color }}
                  />
                </div>
              </div>
            ))}

            {/* Neural net canvas */}
            <div className="mt-10 rounded-2xl overflow-hidden border border-white/6" style={{ height: '240px' }}>
              <NeuralCanvas />
            </div>
          </div>

          {/* Probability table */}
          <div>
            <h3 className="font-display font-bold text-3xl tracking-tight mb-3">Cracking probability</h3>
            <p className="text-text-2 text-sm mb-6">Realistic success rate — calculated from your total score.</p>
            <div className="space-y-1">
              {PROBS.map(p => (
                <div key={p.range} className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-white/3 transition-colors gap-4">
                  <span className="font-mono text-xs text-text-2 w-20 flex-shrink-0">{p.range}</span>
                  <span className="text-sm text-text-2 flex-1">{p.label}</span>
                  <span className={`font-mono text-xs font-semibold px-3 py-1.5 rounded-full border ${p.cls}`}>{p.prob}</span>
                </div>
              ))}
            </div>

            {/* Culture fit */}
            <div className="mt-8 bg-surface border border-white/6 rounded-2xl p-6">
              <h4 className="font-display font-semibold mb-4">Culture Fit Rubric (HR Round)</h4>
              {[
                ['Role Motivation Clarity', '25 pts'],
                ['Career Trajectory Alignment', '25 pts'],
                ['Work Style / Environment Fit', '25 pts'],
                ['Conflict Handling / EQ Signal', '25 pts'],
              ].map(([dim, pts]) => (
                <div key={dim} className="flex justify-between items-center py-2.5 border-b border-white/5 last:border-0">
                  <span className="text-sm text-text-2">{dim}</span>
                  <span className="font-mono text-xs text-brand-purple">{pts}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
