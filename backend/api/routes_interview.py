from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DBSession
from pydantic import BaseModel
from db.models import Session, get_db
from agents.interview_agent import get_next_question, analyze_answer
from agents.evaluation_agent import evaluate_interview
from agents.hr_salary_agent import run_hr_turn
from agents.manager_agent import generate_final_verdict
from datetime import datetime

router = APIRouter(prefix="/api/interview", tags=["interview"])
hr_router = APIRouter(prefix="/api/hr", tags=["hr"])
eval_router = APIRouter(prefix="/api/evaluate", tags=["evaluate"])


class AnswerRequest(BaseModel):
    session_id: str
    question: str
    question_number: int
    category: str
    answer: str


class HRMessageRequest(BaseModel):
    session_id: str
    message: str = ""


# ── INTERVIEW ──
@router.post("/start")
async def start_interview(session_id: str, db: DBSession = Depends(get_db)):
    session = db.query(Session).filter(Session.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if session.stage not in ("jd_done", "interview"):
        raise HTTPException(status_code=400, detail=f"Cannot start interview from stage: {session.stage}")

    jd = session.jd_analysis or {}
    qbank = (session.study_plan or {}).get("question_bank", [])

    result = await get_next_question(jd, [], qbank)

    session.stage = "interview"
    session.interview_transcript = []
    session.updated_at = datetime.utcnow()
    db.commit()

    return {"session_id": session_id, "next": result}


@router.post("/answer")
async def submit_answer(req: AnswerRequest, db: DBSession = Depends(get_db)):
    session = db.query(Session).filter(Session.id == req.session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    jd = session.jd_analysis or {}
    qbank = (session.study_plan or {}).get("question_bank", [])

    # Analyse behavioural signals
    signals = await analyze_answer(req.question, req.answer)

    # Append to transcript
    transcript = list(session.interview_transcript or [])
    transcript.append({
        "question_number": req.question_number,
        "question": req.question,
        "category": req.category,
        "candidate_answer": req.answer,
        "behaviour_signals": signals,
    })
    session.interview_transcript = transcript
    session.updated_at = datetime.utcnow()
    db.commit()

    # Get next question
    next_q = await get_next_question(jd, transcript, qbank)

    if next_q.get("interview_complete"):
        session.stage = "evaluated_pending"
        db.commit()

    return {
        "session_id": req.session_id,
        "signals": signals,
        "next": next_q,
    }


# ── EVALUATE ──
@eval_router.post("")
async def evaluate(session_id: str, db: DBSession = Depends(get_db)):
    session = db.query(Session).filter(Session.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    jd = session.jd_analysis or {}
    transcript = session.interview_transcript or []

    if not transcript:
        raise HTTPException(status_code=400, detail="No interview transcript to evaluate")

    result = await evaluate_interview(jd, transcript)

    session.evaluation_score = result.get("total_score", 0)
    session.stage = "evaluated"
    session.updated_at = datetime.utcnow()
    db.commit()

    return {
        "session_id": session_id,
        "evaluation": result,
        "proceed_to_hr": result.get("proceed_to_hr_round", False),
    }


# ── HR ROUND ──
@hr_router.post("/start")
async def hr_start(session_id: str, db: DBSession = Depends(get_db)):
    session = db.query(Session).filter(Session.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if (session.evaluation_score or 0) < 70:
        raise HTTPException(status_code=403, detail="Score below 70 — HR round not unlocked")

    jd = session.jd_analysis or {}
    eval_data = {"total_score": session.evaluation_score, "strengths": []}

    result = await run_hr_turn(jd, eval_data, [], "")

    session.hr_transcript = [{"role": "hr", "content": result.get("message", "")}]
    session.stage = "hr"
    session.updated_at = datetime.utcnow()
    db.commit()

    return {"session_id": session_id, "hr": result}


@hr_router.post("/message")
async def hr_message(req: HRMessageRequest, db: DBSession = Depends(get_db)):
    session = db.query(Session).filter(Session.id == req.session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    jd = session.jd_analysis or {}
    eval_data = {"total_score": session.evaluation_score or 0, "strengths": []}
    transcript = list(session.hr_transcript or [])

    # Add candidate message
    if req.message:
        transcript.append({"role": "candidate", "content": req.message})

    result = await run_hr_turn(jd, eval_data, transcript, req.message)
    transcript.append({"role": "hr", "content": result.get("message", "")})

    session.hr_transcript = transcript
    session.updated_at = datetime.utcnow()

    if result.get("hr_complete"):
        session.hr_outcome = result
        session.stage = "complete"
        session.final_verdict = generate_final_verdict(session)
        db.commit()
        return {
            "session_id": req.session_id,
            "hr": result,
            "final_verdict": session.final_verdict,
            "complete": True,
        }

    db.commit()
    return {"session_id": req.session_id, "hr": result, "complete": False}
