import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, X, Loader2, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import { useSessionStore } from '../store/sessionStore'
import { createSession, analyseJdText, analyseJdFile } from '../services/api'

const LOADING_STEPS = [
  'Sanitising & parsing job description…',
  'Extracting skills & responsibilities…',
  'Generating question bank (15+ questions)…',
  'Building personalised study plan…',
  'Calculating prep hours & resources…',
]

export default function JDUploader() {
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [jdText, setJdText] = useState('')
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [loadStep, setLoadStep] = useState(0)

  const { setSessionId, setJdAnalysis, setStage, setCandidateName, setRoleTitle } = useSessionStore()

  const onDrop = useCallback((accepted) => {
    if (accepted[0]) setFile(accepted[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': [], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [], 'text/plain': [], 'image/*': [] },
    maxFiles: 1,
  })

  async function handleAnalyse() {
    if (!jdText.trim() && !file) {
      toast.error('Please paste a JD or upload a file')
      return
    }
    setLoading(true)
    setLoadStep(0)

    // Animate loading steps
    const interval = setInterval(() => {
      setLoadStep(prev => Math.min(prev + 1, LOADING_STEPS.length - 1))
    }, 1800)

    try {
      // Create session
      const session = await createSession(name, role)
      const sid = session.session_id

      // Analyse
      let result
      if (file && !jdText.trim()) {
        result = await analyseJdFile(sid, file, name, role)
      } else {
        result = await analyseJdText(sid, jdText, name, role)
      }

      setSessionId(sid)
      setCandidateName(name)
      setRoleTitle(result.jd_analysis?.role_title || role)
      setJdAnalysis(result.jd_analysis)
      setStage('jd_done')
      toast.success('Study pack ready!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Analysis failed. Check your API key and try again.')
    } finally {
      clearInterval(interval)
      setLoading(false)
      setLoadStep(0)
    }
  }

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="flex flex-col items-center py-16 px-8"
      >
        <div className="relative w-16 h-16 mb-8">
          <div className="absolute inset-0 border-2 border-transparent border-t-blue-DEFAULT rounded-full animate-spin" />
          <div className="absolute inset-2 border-2 border-transparent border-t-cyan rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.2s' }} />
        </div>
        <h3 className="font-display text-2xl font-semibold mb-2">JD Analyst Agent working…</h3>
        <p className="text-text-2 text-sm mb-10">Extracting skills · generating questions · building study plan</p>
        <div className="w-full max-w-sm space-y-0">
          {LOADING_STEPS.map((step, i) => (
            <div key={i} className={`flex items-center gap-3 py-3 border-b border-white/5 text-sm transition-all duration-500 ${
              i < loadStep ? 'text-brand-green opacity-60' : i === loadStep ? 'text-text font-medium' : 'text-text-3 opacity-40'
            }`}>
              <div className={`w-2 h-2 rounded-full flex-shrink-0 transition-all ${
                i < loadStep ? 'bg-brand-green' : i === loadStep ? 'bg-blue-DEFAULT animate-pulse' : 'bg-text-3'
              }`} />
              {step}
            </div>
          ))}
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      {/* Name + Role */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-text-2 font-mono mb-2">Your Name</label>
          <input value={name} onChange={e => setName(e.target.value)}
            className="w-full bg-surface border border-white/8 rounded-xl px-4 py-3 text-sm text-text placeholder-text-3 outline-none focus:border-blue-DEFAULT transition-colors"
            placeholder="e.g. Priya Sharma" />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-text-2 font-mono mb-2">Target Role <span className="text-text-3">(optional)</span></label>
          <input value={role} onChange={e => setRole(e.target.value)}
            className="w-full bg-surface border border-white/8 rounded-xl px-4 py-3 text-sm text-text placeholder-text-3 outline-none focus:border-blue-DEFAULT transition-colors"
            placeholder="e.g. Senior Backend Engineer" />
        </div>
      </div>

      {/* Drop Zone */}
      <label className="block text-xs font-bold uppercase tracking-widest text-text-2 font-mono mb-2">Job Description</label>
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200 mb-3 ${
          isDragActive ? 'border-blue-DEFAULT bg-blue-DEFAULT/5' : 'border-white/12 bg-surface hover:border-blue-DEFAULT/50'
        }`}
      >
        <input {...getInputProps()} />
        <Upload className="w-10 h-10 text-text-3 mx-auto mb-4" />
        <h3 className="font-display text-lg font-semibold mb-2">Drop your JD file here</h3>
        <p className="text-sm text-text-2 mb-4">Drag & drop, or click to browse</p>
        <div className="flex gap-2 flex-wrap justify-center">
          {['.pdf', '.docx', '.txt', 'Image/OCR'].map(f => (
            <span key={f} className="bg-surface2 border border-white/8 rounded-full px-3 py-1 font-mono text-xs text-text-2">{f}</span>
          ))}
        </div>
      </div>

      {/* File preview */}
      <AnimatePresence>
        {file && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="flex items-center gap-3 bg-brand-green/8 border border-brand-green/20 rounded-xl px-4 py-3 mb-4">
            <FileText className="w-5 h-5 text-brand-green" />
            <span className="text-sm font-semibold text-brand-green flex-1">{file.name}</span>
            <span className="text-xs text-text-2">{(file.size / 1024).toFixed(1)} KB</span>
            <button onClick={() => setFile(null)} className="text-text-2 hover:text-brand-red transition-colors"><X className="w-4 h-4" /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Divider */}
      <div className="flex items-center gap-4 my-5">
        <div className="flex-1 h-px bg-white/6" />
        <span className="text-xs text-text-3 font-medium">or paste text below</span>
        <div className="flex-1 h-px bg-white/6" />
      </div>

      {/* Text area */}
      <textarea
        value={jdText} onChange={e => setJdText(e.target.value)}
        className="w-full bg-surface border border-white/8 rounded-2xl p-4 font-mono text-sm text-text placeholder-text-3 outline-none focus:border-blue-DEFAULT transition-colors resize-y min-h-[180px] leading-relaxed"
        placeholder="Paste your full Job Description here…&#10;&#10;We are looking for a Senior Backend Engineer to join our fintech team. You will design scalable APIs, work with PostgreSQL, Redis, AWS, and collaborate with cross-functional squads..."
      />

      {/* Submit */}
      <button onClick={handleAnalyse} disabled={loading}
        className="mt-4 w-full bg-gradient-to-r from-blue-DEFAULT to-blue-light text-white font-bold text-base py-5 rounded-2xl flex items-center justify-center gap-3 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-glow transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
        <Sparkles className="w-5 h-5" />
        Analyse JD & Generate Study Pack
      </button>
    </motion.div>
  )
}
