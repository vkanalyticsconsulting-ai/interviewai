import { create } from 'zustand'

export const useSessionStore = create((set, get) => ({
  // Session
  sessionId: null,
  stage: 'landing', // landing | upload | jd_done | interview | evaluated | hr | complete
  candidateName: '',
  roleTitle: '',

  // JD
  jdAnalysis: null,
  studyPack: null,

  // Interview
  transcript: [],
  currentQuestion: null,
  questionNumber: 0,

  // Evaluation
  evaluation: null,

  // HR
  hrTranscript: [],
  hrOutcome: null,
  finalVerdict: '',

  // UI
  loading: false,
  error: null,

  // Actions
  setSessionId: (id) => set({ sessionId: id }),
  setStage: (stage) => set({ stage }),
  setCandidateName: (name) => set({ candidateName: name }),
  setRoleTitle: (role) => set({ roleTitle: role }),
  setJdAnalysis: (data) => set({ jdAnalysis: data, studyPack: data?.study_plan }),
  setCurrentQuestion: (q) => set({ currentQuestion: q, questionNumber: q?.question_number || 0 }),
  appendTranscript: (entry) => set((s) => ({ transcript: [...s.transcript, entry] })),
  setEvaluation: (data) => set({ evaluation: data }),
  appendHrTranscript: (entry) => set((s) => ({ hrTranscript: [...s.hrTranscript, entry] })),
  setHrOutcome: (data) => set({ hrOutcome: data }),
  setFinalVerdict: (text) => set({ finalVerdict: text }),
  setLoading: (v) => set({ loading: v }),
  setError: (e) => set({ error: e }),
  clearError: () => set({ error: null }),

  reset: () => set({
    sessionId: null, stage: 'landing', candidateName: '', roleTitle: '',
    jdAnalysis: null, studyPack: null, transcript: [], currentQuestion: null,
    questionNumber: 0, evaluation: null, hrTranscript: [], hrOutcome: null,
    finalVerdict: '', loading: false, error: null,
  }),
}))
