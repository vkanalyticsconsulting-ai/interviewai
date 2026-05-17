from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DBSession
from pydantic import BaseModel
from db.models import Session, get_db
from agents.manager_agent import build_pipeline_state
import uuid

router = APIRouter(prefix="/api/session", tags=["session"])


class CreateSessionRequest(BaseModel):
    candidate_name: str = ""
    role_hint: str = ""


@router.post("/create")
def create_session(req: CreateSessionRequest, db: DBSession = Depends(get_db)):
    session_id = str(uuid.uuid4())
    session = Session(
        id=session_id,
        candidate_name=req.candidate_name,
        role_title=req.role_hint,
        stage="upload",
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return {"session_id": session_id, "stage": "upload"}


@router.get("/{session_id}")
def get_session(session_id: str, db: DBSession = Depends(get_db)):
    session = db.query(Session).filter(Session.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return build_pipeline_state(session)


@router.delete("/{session_id}")
def delete_session(session_id: str, db: DBSession = Depends(get_db)):
    session = db.query(Session).filter(Session.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    db.delete(session)
    db.commit()
    return {"deleted": True}
