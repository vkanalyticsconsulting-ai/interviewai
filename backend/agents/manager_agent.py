import anthropic
import os
import json

client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))


def build_pipeline_state(session) -> dict:
    return {
        "session_id": session.id,
        "candidate_name": session.candidate_name,
        "role_title": session.role_title,
        "stage": session.stage,
        "jd_analysis": session.jd_analysis or {},
        "study_plan": session.study_plan or {},
        "interview_transcript": session.interview_transcript or [],
        "evaluation_score": session.evaluation_score,
        "hr_transcript": session.hr_transcript or [],
        "hr_outcome": session.hr_outcome or {},
        "final_verdict": session.final_verdict,
    }


def determine_next_stage(current_stage: str, evaluation_score: float = None) -> str:
    flow = {
        "upload": "jd_done",
        "jd_done": "interview",
        "interview": "evaluated",
        "evaluated": "hr" if (evaluation_score and evaluation_score >= 70) else "complete",
        "hr": "complete",
    }
    return flow.get(current_stage, "complete")


def generate_final_verdict(session) -> str:
    hr = session.hr_outcome or {}
    eval_data = session.jd_analysis or {}
    score = session.evaluation_score or 0
    decision = hr.get("decision", "NOT SELECTED")
    name = session.candidate_name or "Candidate"

    if decision == "SELECTED":
        return f"""🎉 Congratulations, {name}!

You have been SELECTED for the {session.role_title} position.

📊 Your Results:
• Technical Interview Score: {score:.0f}/100
• HR Round: Passed ✅
• Culture Fit Score: {hr.get('culture_fit_score', 0)}/100
• Final Salary Offer: {hr.get('salary_offer_final', 'To be confirmed')}
• Proposed Start Date: {hr.get('offer_details', {}).get('start_date_proposed', 'TBD')}

You will receive an offer letter within 2 business days. We're excited to have you on board!"""

    elif decision == "SHORTLISTED":
        return f"""📋 Great performance, {name}!

You have been SHORTLISTED for the {session.role_title} position.

📊 Your Results:
• Technical Interview Score: {score:.0f}/100
• HR Round: Passed ✅
• Culture Fit Score: {hr.get('culture_fit_score', 0)}/100
• Status: Salary negotiation to continue offline

Our team will reach out within 3 business days to finalise the offer. Keep going — you're so close!"""

    else:
        # Not selected — provide improvement plan
        eval_report = session.hr_outcome if hr else {}
        return f"""Thank you for your time, {name}.

After careful evaluation, we are not moving forward at this time for the {session.role_title} position.

📊 Your Score: {score:.0f}/100

This platform exists to help you grow. Here's your improvement plan:
{hr.get('feedback_for_candidate', 'Focus on the key areas identified in your evaluation report.')}

We encourage you to reapply in 3–6 months after working on the identified areas.
You have real potential — keep going! 💪"""
