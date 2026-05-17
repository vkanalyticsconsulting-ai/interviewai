import axios from 'axios'

const BASE = '/api'

const api = axios.create({ baseURL: BASE })

// Session
export const createSession = (candidateName, roleHint) =>
  api.post('/session/create', { candidate_name: candidateName, role_hint: roleHint }).then(r => r.data)

export const getSession = (sessionId) =>
  api.get(`/session/${sessionId}`).then(r => r.data)

// JD Analysis
export const analyseJdText = (sessionId, jdText, candidateName, roleHint) => {
  const form = new FormData()
  form.append('session_id', sessionId)
  form.append('jd_text', jdText)
  form.append('candidate_name', candidateName || '')
  form.append('role_hint', roleHint || '')
  return api.post('/jd/analyse-text', form).then(r => r.data)
}

export const analyseJdFile = (sessionId, file, candidateName, roleHint) => {
  const form = new FormData()
  form.append('session_id', sessionId)
  form.append('file', file)
  form.append('candidate_name', candidateName || '')
  form.append('role_hint', roleHint || '')
  return api.post('/jd/analyse-file', form).then(r => r.data)
}

// Interview
export const startInterview = (sessionId) =>
  api.post(`/interview/start?session_id=${sessionId}`).then(r => r.data)

export const submitAnswer = (sessionId, question, questionNumber, category, answer) =>
  api.post('/interview/answer', { session_id: sessionId, question, question_number: questionNumber, category, answer }).then(r => r.data)

// Evaluation
export const evaluateInterview = (sessionId) =>
  api.post(`/evaluate?session_id=${sessionId}`).then(r => r.data)

// HR
export const startHR = (sessionId) =>
  api.post(`/hr/start?session_id=${sessionId}`).then(r => r.data)

export const sendHRMessage = (sessionId, message) =>
  api.post('/hr/message', { session_id: sessionId, message }).then(r => r.data)
