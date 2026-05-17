import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

const FLOAT_CARDS = [
  { label: 'Technical Score', value: '84/100', sub: '↑ 85% crack rate', pos: 'top-[22%] left-[4%]', delay: 0 },
  { label: 'Questions Ready', value: '18',     sub: 'Personalised to JD', pos: 'top-[30%] right-[4%]', delay: 0.4 },
  { label: 'HR Decision',     value: 'SELECTED', sub: '₹32L offer',       pos: 'bottom-[25%] left-[6%]', delay: 0.8 },
  { label: 'Session Time',    value: '28min',  sub: 'Full pipeline done', pos: 'bottom-[28%] right-[5%]', delay: 1.2 },
]

function FloatCard({ label, value, sub, pos, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay + 1, duration: 0.6 }}
      className={`absolute ${pos} hidden xl:block z-10`}
      style={{ animation: `float ${5 + delay}s ease-in-out infinite ${delay}s` }}
    >
      <div className="bg-surface/80 backdrop-blur-xl border border-white/10 rounded-2xl px-5 py-4 shadow-xl">
        <p className="font-mono text-[10px] text-text-2 uppercase tracking-widest mb-1">{label}</p>
        <p className="font-display text-2xl font-bold text-text">{value}</p>
        <p className="text-xs text-brand-green mt-1">{sub}</p>
      </div>
    </motion.div>
  )
}

export default function HeroSection() {
  const canvasRef = useRef(null)
  const navigate = useNavigate()

  // Three.js particle field
  useEffect(() => {
    let animId
    const canvas = canvasRef.current
    if (!canvas) return

    // Lightweight canvas-based particle animation (no Three.js dependency needed in component)
    const ctx = canvas.getContext('2d')
    let W = canvas.width = window.innerWidth
    let H = canvas.height = window.innerHeight

    const N = 120
    const particles = Array.from({ length: N }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5,
      color: ['#4f6ef7', '#22d3ee', '#a78bfa', '#10b981'][Math.floor(Math.random() * 4)],
      opacity: Math.random() * 0.5 + 0.1,
    }))

    let mx = W / 2, my = H / 2
    const onMouseMove = (e) => { mx = e.clientX; my = e.clientY }
    window.addEventListener('mousemove', onMouseMove)

    function draw() {
      animId = requestAnimationFrame(draw)
      ctx.clearRect(0, 0, W, H)

      // Draw connections
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 120) {
            ctx.beginPath()
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.strokeStyle = `rgba(79,110,247,${0.06 * (1 - dist / 120)})`
            ctx.lineWidth = 0.6
            ctx.stroke()
          }
        }
      }

      // Mouse attraction + draw dots
      particles.forEach(p => {
        const dx = mx - p.x, dy = my - p.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 180) {
          p.vx += dx * 0.00002
          p.vy += dy * 0.00002
        }
        p.x += p.vx
        p.y += p.vy
        // Wrap
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0
        // Dampen
        p.vx *= 0.99; p.vy *= 0.99

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.globalAlpha = p.opacity
        ctx.fill()
        ctx.globalAlpha = 1
      })
    }
    draw()

    const onResize = () => {
      W = canvas.width = window.innerWidth
      H = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 pt-24 pb-16 overflow-hidden">
      {/* Particle canvas */}
      <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none opacity-60" />

      {/* Radial gradient overlays */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-blue-DEFAULT/6 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-brand-purple/5 rounded-full blur-3xl" />
      </div>

      {/* Float cards */}
      {FLOAT_CARDS.map((c) => <FloatCard key={c.label} {...c} />)}

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="inline-flex items-center gap-2 bg-blue-DEFAULT/10 border border-blue-DEFAULT/25 text-blue-light text-xs font-mono font-semibold uppercase tracking-widest px-4 py-2 rounded-full mb-10"
        >
          <span className="w-1.5 h-1.5 bg-cyan rounded-full animate-pulse" />
          5 AI Agents · Real Analysis · v1.1
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35 }}
          className="font-display font-bold leading-[0.92] tracking-tight mb-8"
          style={{ fontSize: 'clamp(60px,9vw,120px)', letterSpacing: '-3px' }}
        >
          Ace every<br />
          <span className="bg-gradient-to-r from-blue-DEFAULT to-cyan bg-clip-text text-transparent">interview</span>
          <br />with AI.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="text-lg text-text-2 max-w-xl mx-auto leading-relaxed mb-12 font-light"
        >
          Upload your JD. Get a real AI study plan, live mock interview, 100-point scoring,
          and salary negotiation — end to end, powered by Claude.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.65 }}
          className="flex items-center gap-4 justify-center"
        >
          <button
            onClick={() => navigate('/session')}
            className="bg-gradient-to-r from-blue-DEFAULT to-blue-light text-white font-bold text-base px-9 py-4 rounded-full hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-glow transition-all duration-200"
          >
            ↗ Analyse My JD Now
          </button>
          <a href="#pipeline"
            className="border border-white/12 text-text-2 hover:text-text hover:border-white/25 font-medium text-base px-7 py-4 rounded-full transition-all duration-200"
          >
            See how it works
          </a>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="flex items-center justify-center gap-12 mt-20"
        >
          {[
            { n: '5', l: 'AI Agents' },
            { n: '15+', l: 'Questions/JD' },
            { n: '30', l: 'Min Sessions' },
            { n: '95%', l: 'Max Crack Rate' },
          ].map(({ n, l }) => (
            <div key={l} className="text-center">
              <div className="font-display text-4xl font-bold bg-gradient-to-b from-text to-text-2 bg-clip-text text-transparent"
                style={{ letterSpacing: '-1px' }}>{n}</div>
              <div className="text-xs text-text-3 mt-1 font-medium tracking-wide">{l}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
