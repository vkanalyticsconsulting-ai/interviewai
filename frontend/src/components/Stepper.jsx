const STEPS = [
  { id: 'upload',     label: 'Upload JD' },
  { id: 'jd_done',   label: 'Study Pack' },
  { id: 'interview', label: 'Interview' },
  { id: 'evaluated', label: 'Evaluation' },
  { id: 'hr',        label: 'HR Round' },
  { id: 'complete',  label: 'Verdict' },
]

export default function Stepper({ stage }) {
  const currentIdx = STEPS.findIndex(s => s.id === stage)

  return (
    <div className="flex items-center w-full mb-12 overflow-x-auto pb-2">
      {STEPS.map((step, i) => {
        const done   = i < currentIdx
        const active = i === currentIdx
        return (
          <div key={step.id} className="flex items-center flex-shrink-0">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold font-mono transition-all duration-400 ${
                done   ? 'border-brand-green bg-brand-green text-bg shadow-[0_0_12px_rgba(16,185,129,0.4)]' :
                active ? 'border-blue-DEFAULT bg-blue-DEFAULT text-white shadow-[0_0_16px_rgba(79,110,247,0.5)]' :
                         'border-white/15 text-text-3'
              }`}>
                {done ? '✓' : i + 1}
              </div>
              <span className={`text-xs mt-1.5 font-medium tracking-wide whitespace-nowrap ${
                done ? 'text-brand-green' : active ? 'text-text' : 'text-text-3'
              }`}>{step.label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`h-px w-10 md:w-16 mx-2 mb-5 transition-all duration-400 ${done ? 'bg-brand-green' : active ? 'bg-blue-DEFAULT/50' : 'bg-white/8'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}
