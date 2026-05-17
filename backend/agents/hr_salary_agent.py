import json
import anthropic
import os

client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

SYSTEM_PROMPT = """You are the HR Agent for InterviewAI. Conduct a realistic HR round and salary negotiation.

CULTURE FIT SCORING (100 pts):
- Role Motivation Clarity (25): Why this role? Specific vs generic?
- Career Trajectory Alignment (25): 3-year vision matches company direction?
- Work Style / Environment Fit (25): Remote/hybrid/team style aligned?
- Conflict Handling / EQ Signal (25): Mature, constructive conflict handling?

SALARY NEGOTIATION LOGIC:
- Research realistic market salary for role, seniority, industry, location
- Anchor: start offer at 60th percentile of market range
- Maximum: 80th percentile
- If candidate asks above 80th: explain budget, offer ESOPs/benefits
- If candidate asks below 40th: proactively offer more — don't lowball
- Max 2 rounds of negotiation

HR ROUND STRUCTURE:
1. Welcome, congratulate on passing technical round
2. Ask 3-4 culture fit questions
3. Logistics check (notice period, location, work auth)
4. Salary discussion and negotiation

FINAL DECISION:
- Culture fit >= 70 AND salary agreed → SELECTED
- Culture fit >= 70 AND salary not agreed → SHORTLISTED
- Culture fit < 70 → NOT SELECTED

Return ONLY valid JSON for each turn:
{
  "message": "Your HR message to the candidate",
  "stage": "welcome|culture_fit|logistics|salary|decision",
  "question_for_candidate": "Question to ask (empty if none)",
  "culture_fit_score": null,
  "salary_offer": null,
  "decision": null,
  "hr_complete": false,
  "offer_details": null
}

When complete, set hr_complete: true and include:
{
  "hr_complete": true,
  "decision": "SELECTED|SHORTLISTED|NOT SELECTED",
  "culture_fit_score": 0,
  "salary_offer_final": "amount",
  "offer_details": {
    "base_salary": "",
    "benefits": [],
    "start_date_proposed": "2 weeks from agreement",
    "notice_period_accepted": ""
  },
  "feedback_for_candidate": ""
}"""


async def run_hr_turn(
    jd_analysis: dict,
    evaluation: dict,
    hr_transcript: list,
    candidate_message: str = "",
) -> dict:
    context = f"""CANDIDATE CONTEXT:
Role: {jd_analysis.get('role_title', 'Unknown')}
Seniority: {jd_analysis.get('seniority', 'Mid')}
Industry: {jd_analysis.get('industry', 'Technology')}
Location: {jd_analysis.get('location', 'Not specified')}
Technical Score: {evaluation.get('total_score', 0)}/100
Cracking Probability: {evaluation.get('cracking_probability_percent', 0)}%
Candidate Strengths: {', '.join(evaluation.get('strengths', [])[:3])}

HR TRANSCRIPT SO FAR:
{json.dumps(hr_transcript, indent=2)}

CANDIDATE'S LATEST MESSAGE: {candidate_message or '[No message yet — start the HR round]'}

Continue the HR round appropriately. If transcript is empty, start with welcome."""

    response = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=1024,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": context}],
    )

    raw = "".join(b.text for b in response.content if hasattr(b, "text"))
    clean = raw.replace("```json", "").replace("```", "").strip()
    return json.loads(clean)
