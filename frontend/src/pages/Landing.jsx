import { useNavigate } from 'react-router-dom'
import { Github } from 'lucide-react'
import HeroSection from '../components/landing/HeroSection.jsx'
import PipelineSection from '../components/landing/PipelineSection.jsx'
import AgentsSection from '../components/landing/AgentsSection.jsx'
import ScoringSection from '../components/landing/ScoringSection.jsx'

export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="relative">
      {/* Hero */}
      <HeroSection />

      {/* Pipeline */}
      <PipelineSection />

      {/* Agents */}
      <AgentsSection />

      {/* Scoring */}
      <ScoringSection />

      {/* CTA section */}
      <section className="py-32 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-DEFAULT/5 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-2xl mx-auto">
          <span className="font-mono text-xs uppercase tracking-widest text-blue-light mb-6 block">Ready?</span>
          <h2 className="font-display font-bold text-5xl md:text-6xl tracking-tight mb-6" style={{ letterSpacing: '-2px' }}>
            Your next offer<br />starts here.
          </h2>
          <p className="text-text-2 text-lg mb-12 leading-relaxed">
            Upload your JD and let five AI agents prepare, interview,<br className="hidden md:block" />
            evaluate, and negotiate on your behalf.
          </p>
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => navigate('/session')}
              className="bg-gradient-to-r from-blue-DEFAULT to-blue-light text-white font-bold text-base px-10 py-4 rounded-full hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-glow transition-all duration-200"
            >
              ↗ Start Free Practice
            </button>
            <a
              href="https://github.com/YOUR_USERNAME/interviewai"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 border border-white/12 text-text-2 hover:text-text hover:border-white/25 font-medium px-7 py-4 rounded-full transition-all duration-200"
            >
              <Github className="w-4 h-4" />
              View on GitHub
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/6 px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="font-display font-bold text-lg text-text-2 mb-1">InterviewAI</div>
          <div className="font-mono text-xs text-text-3">
            v1.1 · Manager · Video Room · JD Analyst · Interview · Evaluation · HR/Salary
          </div>
        </div>
        <div className="flex items-center gap-6 text-sm text-text-3">
          <a href="#pipeline" className="hover:text-text-2 transition-colors">Pipeline</a>
          <a href="#agents"   className="hover:text-text-2 transition-colors">Agents</a>
          <a href="#scoring"  className="hover:text-text-2 transition-colors">Scoring</a>
          <a
            href="https://github.com/YOUR_USERNAME/interviewai"
            target="_blank" rel="noreferrer"
            className="hover:text-text-2 transition-colors flex items-center gap-1.5"
          >
            <Github className="w-4 h-4" /> GitHub
          </a>
        </div>
      </footer>
    </div>
  )
}
