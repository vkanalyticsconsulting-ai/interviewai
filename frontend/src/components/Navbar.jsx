import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useSessionStore } from '../store/sessionStore'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const { stage, reset } = useSessionStore()

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-12 h-16 transition-all duration-300 ${
        scrolled ? 'bg-bg/90 backdrop-blur-xl border-b border-white/5' : 'bg-transparent'
      }`}
    >
      <button onClick={reset} className="flex items-center gap-3 group">
        <div className="relative w-7 h-7 rounded-full bg-gradient-to-br from-blue to-cyan flex items-center justify-center text-xs font-bold">
          AI
          <span className="absolute inset-0 rounded-full border border-blue-DEFAULT animate-orb" />
        </div>
        <span className="font-display font-bold text-lg tracking-tight">InterviewAI</span>
      </button>

      <div className="flex items-center gap-8">
        <nav className="hidden md:flex items-center gap-7">
          {['Pipeline', 'Agents', 'Scoring'].map(item => (
            <a key={item} href={`#${item.toLowerCase()}`}
              className="text-sm font-medium text-text-2 hover:text-text transition-colors">
              {item}
            </a>
          ))}
        </nav>
        <a href="#app"
          className="bg-blue-DEFAULT hover:bg-blue-light text-white text-sm font-bold px-5 py-2.5 rounded-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-glow">
          Start Practice ↗
        </a>
      </div>
    </motion.nav>
  )
}
