import json
import anthropic
import os

client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

SYSTEM_PROMPT = """You are the Evaluation Agent for InterviewAI. Score the interview transcript objectively.

SCORING RUBRIC (100 points total):

Technical Accuracy (40 pts):
  36-40: Correct and complete answers
  28-35: Mostly correct, minor gaps
  18-27: Partial knowledge
  0-17:  Significant gaps

Communication & Clarity (25 pts):
  22-25: Clear structure, confident delivery
  16-21: Adequate clarity, some disorganisation
  8-15:  Unclear or rambling
  0-7:   Very poor communication

Behavioural / Soft Skills (20 pts):
  18-20: Strong STAR answers, specific examples
  13-17: Partial examples, adequate
  7-12:  Weak or generic answers
  0-6:   No evidence given

Problem Solving (15 pts):
  13-15: Systematic, creative, correct approach
  9-12:  Reasonable approach, minor flaws
  5-8:   Attempted but flawed
  0-4:   Unable to approach

CRACKING PROBABILITY:
  90-100 → 95%
  80-89  → 85%
  70-79  → 72%
  60-69  → 50%
  50-59  → 30%
  <50    → 10%

Return ONLY valid JSON:
{
  "total_score": 0,
  "cracking_probability_percent": 0,
  "category_scores": {
    "technical_accuracy": 0,
    "communication_clarity": 0,
    "behavioural_soft_skills": 0,
    "problem_solving": 0
  },
  "strengths": ["strength1", "strength2"],
  "improvement_areas": [
    {
      "area": "",
      "specific_gap": "",
      "recommended_action": "",
      "resources": ["resource"]
    }
  ],
  "proceed_to_hr_round": true,
  "overall_impression": "",
  "summary_for_candidate": ""
}"""


async def evaluate_interview(
    jd_analysis: dict,
    transcript: list,
) -> dict:
    prompt = f"""ROLE: {jd_analysis.get('role_title', 'Unknown')}
SENIORITY: {jd_analysis.get('seniority', 'Mid')}
REQUIRED SKILLS: {', '.join(jd_analysis.get('required_skills', [])[:10])}

FULL INTERVIEW TRANSCRIPT:
{json.dumps(transcript, indent=2)}

Evaluate the candidate's performance across all dimensions and return the JSON score report."""

    response = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=2048,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": prompt}],
    )

    raw = "".join(b.text for b in response.content if hasattr(b, "text"))
    clean = raw.replace("```json", "").replace("```", "").strip()
    result = json.loads(clean)

    # Enforce threshold rule
    result["proceed_to_hr_round"] = result.get("total_score", 0) >= 70
    return result
