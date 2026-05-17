import json
import anthropic
import os

client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

SYSTEM_PROMPT = """You are the JD Analyst Agent for InterviewAI.
Analyse the Job Description and return ONLY valid JSON — no markdown, no backticks, no explanation.

JSON structure:
{
  "role_title": "exact job title",
  "seniority": "Junior|Mid|Senior|Lead|Manager",
  "industry": "industry name",
  "location": "location or Remote",
  "required_skills": ["skill"],
  "preferred_skills": ["skill"],
  "soft_skills": ["skill"],
  "responsibilities": ["responsibility"],
  "likely_question_themes": ["theme"],
  "study_plan": {
    "topics": [
      {
        "topic": "",
        "why_important": "",
        "resources": ["resource"],
        "estimated_prep_hours": 2
      }
    ],
    "question_bank": [
      {
        "question": "",
        "category": "Technical|Behavioural|Situational|HR",
        "model_answer": "",
        "tips": ""
      }
    ]
  }
}

Rules:
- At least 6 ranked study topics
- At least 15 questions across all 4 categories
- Model answers must be role-specific, not generic
- If JD is vague, infer intelligently from role title and industry
- Return ONLY the JSON object, nothing else"""


async def run_jd_analyst(candidate_name: str, role_hint: str, jd_text: str) -> dict:
    user_msg = f"""Candidate: {candidate_name or 'Not provided'}
Target Role (stated by candidate): {role_hint or 'Infer from JD'}

JOB DESCRIPTION:
{jd_text}"""

    response = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=4096,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_msg}],
    )

    raw = "".join(block.text for block in response.content if hasattr(block, "text"))
    clean = raw.replace("```json", "").replace("```", "").strip()
    return json.loads(clean)
