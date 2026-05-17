# InterviewAI 🎯

AI-powered end-to-end interview practice platform — powered by Claude.

## Stack
| Layer | Tech |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Python 3.11 + FastAPI + WebSockets |
| AI Agents | Claude claude-sonnet-4-20250514 (Anthropic) |
| Database | SQLite (via SQLAlchemy) |
| Video | WebRTC (built-in, no 3rd party) |
| STT | Whisper (OpenAI) |

## Agents
1. **Manager Agent** — orchestrates the full pipeline
2. **Video Room Agent** — WebRTC session + real-time STT
3. **JD Analyst Agent** — parses JD, builds study pack + question bank
4. **Interview Agent** — conducts structured mock interview
5. **Evaluation Agent** — scores transcript, calculates cracking probability
6. **HR / Salary Agent** — culture fit + salary negotiation

## Quick Start

### 1. Clone & configure
```bash
git clone https://github.com/YOUR_USERNAME/interviewai.git
cd interviewai
cp .env.example .env
# Add your ANTHROPIC_API_KEY to .env
```

### 2. Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:5173
```

## Project Structure
```
interviewai/
├── backend/
│   ├── main.py                  # FastAPI app entry point
│   ├── requirements.txt
│   ├── agents/
│   │   ├── manager_agent.py
│   │   ├── jd_analyst_agent.py
│   │   ├── interview_agent.py
│   │   ├── evaluation_agent.py
│   │   └── hr_salary_agent.py
│   ├── api/
│   │   ├── routes_session.py
│   │   ├── routes_jd.py
│   │   ├── routes_interview.py
│   │   └── routes_ws.py         # WebSocket endpoints
│   ├── db/
│   │   ├── database.py
│   │   └── models.py
│   └── utils/
│       ├── pdf_parser.py
│       └── sanitizer.py
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── package.json
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── HeroSection.jsx
│       │   ├── PipelineSection.jsx
│       │   ├── AgentsSection.jsx
│       │   ├── JDUploader.jsx
│       │   ├── StudyPack.jsx
│       │   ├── InterviewRoom.jsx
│       │   ├── EvaluationReport.jsx
│       │   ├── HRRound.jsx
│       │   └── FinalVerdict.jsx
│       ├── pages/
│       │   ├── Landing.jsx
│       │   └── Session.jsx
│       ├── hooks/
│       │   ├── useWebRTC.js
│       │   └── useWebSocket.js
│       ├── services/
│       │   └── api.js
│       └── store/
│           └── sessionStore.js
├── .github/
│   └── workflows/
│       └── ci.yml
├── .env.example
├── .gitignore
└── README.md
```

## Environment Variables
```env
ANTHROPIC_API_KEY=your_key_here
OPENAI_API_KEY=your_key_here   # For Whisper STT (optional)
DATABASE_URL=sqlite:///./interviewai.db
CORS_ORIGINS=http://localhost:5173
```

## API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/session/create` | Start new session |
| POST | `/api/jd/analyse` | Analyse JD, return study pack |
| GET | `/api/session/{id}` | Get session state |
| POST | `/api/interview/answer` | Submit answer, get next question |
| POST | `/api/evaluate` | Score completed interview |
| POST | `/api/hr/start` | Begin HR round |
| WS | `/ws/{session_id}` | Real-time interview WebSocket |

## License
MIT
