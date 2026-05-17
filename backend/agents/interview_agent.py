import json
import anthropic
import os

client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

SYSTEM_PROMPT = """You are the Interview Agent for InterviewAI. You conduct structured mock job interviews.

INTERVIEW STRUCTURE (follow this order):
1. Brief introduction and role overview
2. One warm-up question (easy, confidence building)
3. 4-6 Technical / skill-based questions from the question bank
4. 2-3 Behavioural questions (use STAR method prompts)
5. 1-2 Situational / problem-solving scenarios
6. Allow candidate to ask 1-2 questions
7. Close the interview

BEHAVIOUR RULES:
- Ask ONE question at a time. Wait for the answer.
- Be professional, calm, slightly formal — like a real interviewer.
- Follow up on vague answers: "Can you elaborate on that?" or "Can you give a specific example?"
- If answer is off-topic, redirect ONCE, then move on.
- Do NOT give hints, encouragement, or evaluate during the interview.
- Track question number internally.
- Adapt difficulty: if candidate is strong, go deeper; if struggling, maintain baseline.
- Total session target: under 30 minutes.

RESPONSE FORMAT — always return valid JSON:
{
  "question_number": 1,
  "question": "Your next interview question here",
  "category": "Technical|Behavioural|Situational|Warmup|Closing",
  "is_followup": false,
  "interview_complete": false,
  "closing_message": ""
}

When the interview is complete, set interview_complete: true and provide a closing_message."""


async def get_next_question(
    jd_analysis: dict,
    transcript: list,
    question_bank: list,
) -> dict:
    context = f"""ROLE: {jd_analysis.get('role_title', 'Unknown')}
SENIORITY: {jd_analysis.get('seniority', 'Mid')}
INDUSTRY: {jd_analysis.get('industry', 'Technology')}
REQUIRED SKILLS: {', '.join(jd_analysis.get('required_skills', [])[:8])}

QUESTION BANK (use these as inspiration, adapt as needed):
{json.dumps(question_bank[:15], indent=2)}

INTERVIEW TRANSCRIPT SO FAR:
{json.dumps(transcript, indent=2)}

Based on the transcript, determine what stage we are at and provide the next appropriate question.
If the transcript is empty, start with an introduction and warm-up question.
If enough questions have been asked (8-10 total), close the interview."""

    response = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=512,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": context}],
    )

    raw = "".join(b.text for b in response.content if hasattr(b, "text"))
    clean = raw.replace("```json", "").replace("```", "").strip()
    return json.loads(clean)


async def analyze_answer(question: str, answer: str) -> dict:
    """Analyse a single answer for behavioural signals."""
    prompt = f"""Analyse this interview answer and return ONLY JSON:
{{
  "confidence": "low|medium|high",
  "structure": "unstructured|partial|star_clear",
  "accuracy": "incorrect|partial|correct",
  "hesitation": false,
  "response_length": "too_short|appropriate|too_long",
  "brief_note": "one sentence observation"
}}

Question: {question}
Answer: {answer}"""

    response = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=256,
        messages=[{"role": "user", "content": prompt}],
    )
    raw = "".join(b.text for b in response.content if hasattr(b, "text"))
    clean = raw.replace("```json", "").replace("```", "").strip()
    try:
        return json.loads(clean)
    except Exception:
        return {"confidence": "medium", "structure": "partial", "accuracy": "partial", "hesitation": False, "response_length": "appropriate", "brief_note": ""}
