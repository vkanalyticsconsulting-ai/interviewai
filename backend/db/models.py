from sqlalchemy import create_engine, Column, String, Integer, Float, Text, DateTime, Boolean, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./interviewai.db")
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class Session(Base):
    __tablename__ = "sessions"
    id              = Column(String, primary_key=True, index=True)
    candidate_name  = Column(String, default="")
    role_title      = Column(String, default="")
    jd_raw          = Column(Text, default="")
    jd_analysis     = Column(JSON, default={})
    study_plan      = Column(JSON, default={})
    interview_transcript = Column(JSON, default=[])
    evaluation_score     = Column(Float, nullable=True)
    hr_transcript        = Column(JSON, default=[])
    hr_outcome           = Column(JSON, default={})
    final_verdict        = Column(Text, default="")
    stage                = Column(String, default="upload")  # upload|jd_done|interview|evaluated|hr|complete
    created_at           = Column(DateTime, default=datetime.utcnow)
    updated_at           = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    Base.metadata.create_all(bind=engine)
