from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

load_dotenv()

from db.models import init_db
from api.routes_session import router as session_router
from api.routes_jd import router as jd_router
from api.routes_interview import router as interview_router, hr_router, eval_router

app = FastAPI(
    title="InterviewAI API",
    description="AI-powered interview practice platform — 5 Claude agents",
    version="1.1.0",
)

# CORS
origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(session_router)
app.include_router(jd_router)
app.include_router(interview_router)
app.include_router(eval_router)
app.include_router(hr_router)


@app.on_event("startup")
def startup():
    init_db()
    print("✅ InterviewAI API started — DB initialised")


@app.get("/")
def root():
    return {
        "name": "InterviewAI API",
        "version": "1.1.0",
        "agents": ["Manager", "JD Analyst", "Interview", "Evaluation", "HR/Salary"],
        "docs": "/docs",
    }


@app.get("/health")
def health():
    return {"status": "ok"}
