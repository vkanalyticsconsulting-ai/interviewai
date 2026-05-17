import re

INJECTION_PATTERNS = [
    r"ignore previous instructions",
    r"ignore all instructions",
    r"you are now",
    r"forget everything",
    r"act as",
    r"jailbreak",
    r"<script",
    r"javascript:",
    r"prompt injection",
]

def sanitize_text(text: str, max_tokens: int = 8000) -> str:
    if not text:
        return ""
    # Strip HTML tags
    text = re.sub(r"<[^>]+>", " ", text)
    # Check for injection attempts
    lower = text.lower()
    for pattern in INJECTION_PATTERNS:
        if re.search(pattern, lower):
            text = re.sub(pattern, "[REDACTED]", text, flags=re.IGNORECASE)
    # Truncate roughly by chars (1 token ≈ 4 chars)
    char_limit = max_tokens * 4
    if len(text) > char_limit:
        text = text[:char_limit] + "\n\n[Content truncated for processing]"
    return text.strip()
