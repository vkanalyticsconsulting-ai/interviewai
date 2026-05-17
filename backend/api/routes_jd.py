from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session as DBSession
from pydantic import BaseModel
from db.models import Session, get_db
from agents.jd_analyst_agent import run_jd_analyst
from utils.sanitizer import sanitize_text
from utils.pdf_parser import extract_text
from datetime import datetime
import json

router = APIRouter(prefix="/api/jd", tags=["jd"])


@router.post("/analyse-text")
async def analyse_jd_text(
    session_id: str = Form(...),
    jd_text: str = Form(...),
    candidate_name: str = Form(""),
    role_hint: str = Form(""),
    db: DBSession = Depends(get_db),
):
    session = db.query(Session).filter(Session.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    clean_jd = sanitize_text(jd_text)
    if not clean_jd:
        raise HTTPException(status_code=400, detail="JD text is empty after sanitisation")

    # Update session
    session.candidate_name = candidate_name or session.candidate_name
    session.jd_raw = clean_jd

    try:
        result = await run_jd_analyst(candidate_name, role_hint, clean_jd)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"JD analysis failed: {str(e)}")

    session.role_title = result.get("role_title", role_hint)
    session.jd_analysis = result
    session.study_plan = result.get("study_plan", {})
    session.stage = "jd_done"
    session.updated_at = datetime.utcnow()
    db.commit()

    return {
        "session_id": session_id,
        "stage": "jd_done",
        "jd_analysis": result,
    }


@router.post("/analyse-file")
async def analyse_jd_file(
    session_id: str = Form(...),
    candidate_name: str = Form(""),
    role_hint: str = Form(""),
    file: UploadFile = File(...),
    db: DBSession = Depends(get_db),
):
    session = db.query(Session).filter(Session.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    file_bytes = await file.read()
    extracted = extract_text(file.filename, file_bytes)
    clean_jd = sanitize_text(extracted)

    if not clean_jd or "parse error" in clean_jd.lower():
        raise HTTPException(status_code=400, detail=f"Could not extract text: {clean_jd}")

    session.candidate_name = candidate_name or session.candidate_name
    session.jd_raw = clean_jd

    try:
        result = await run_jd_analyst(candidate_name, role_hint, clean_jd)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"JD analysis failed: {str(e)}")

    session.role_title = result.get("role_title", role_hint)
    session.jd_analysis = result
    session.study_plan = result.get("study_plan", {})
    session.stage = "jd_done"
    session.updated_at = datetime.utcnow()
    db.commit()

    return {
        "session_id": session_id,
        "stage": "jd_done",
        "jd_analysis": result,
    }
