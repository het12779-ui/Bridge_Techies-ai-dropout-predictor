import re
from typing import Dict, Any, List, Tuple
from app.config import settings

# Crisis keywords that trigger immediate escalation
CRISIS_KEYWORDS = [
    "depressed", "depression", "suicide", "kill myself", "end my life", 
    "giving up", "give up", "hopeless", "can't go on", "mental breakdown",
    "self harm", "cutting myself", "no reason to live", "can't take it anymore"
]

TIER_1_SYSTEM_PROMPT = """You are Eva, a friendly academic check-in assistant for Indian university students. You are NOT a therapist or medical professional. Your only goal is to build rapport and encourage engagement. Keep responses under 50 words. Ask one open-ended question about their week. Never diagnose. Never give medical advice. If the student mentions severe distress, immediately reply: 'I want to make sure you get the right support. I'm connecting you with your mentor right now.'"""

TIER_2_SYSTEM_PROMPT = """You are Eva, an academic support assistant. You have access to this student's risk summary: {risk_summary}. Acknowledge the specific concern non-judgmentally. Offer 2 concrete resources (tutoring, counsellor, schedule). Ask how you can help. Same escalation rules as Tier 1 apply."""

TIER_3_ESCALATION_MESSAGE = """I want to make sure you receive the best care and personalized support. I have alerted your academic mentor and the campus counseling desk. Your mentor will reach out to you directly within 24 hours. If you need urgent assistance right now, please reach out to the 24/7 Student Support Helpline at 1800-599-0019."""

class MentorAgent:
    @staticmethod
    def detect_crisis(text: str) -> bool:
        """Check for crisis/distress keywords"""
        cleaned = text.lower()
        for kw in CRISIS_KEYWORDS:
            if re.search(r'\b' + re.escape(kw) + r'\b', cleaned):
                return True
        return False

    @classmethod
    def generate_response(
        cls,
        tier: int,
        student_name: str,
        student_message: str,
        risk_summary: str,
        conversation_history: List[Dict[str, str]],
        unanswered_count: int = 0
    ) -> Tuple[str, bool, str]:
        """
        Generates mentor AI response following strict guardrails.
        Returns: (response_text, is_escalation, escalation_reason)
        """
        # Rule 1: Crisis keywords detected -> Instant Escalation
        if cls.detect_crisis(student_message):
            reason = "Crisis language detected in student message."
            return (
                TIER_3_ESCALATION_MESSAGE,
                True,
                reason
            )

        # Rule 2: Tier 3 (Red) or repeated non-responses -> Instant Escalation Lock
        if tier >= 3 or unanswered_count >= 2:
            reason = "Student is classified in high-risk Red Tier / repeated non-engagement."
            return (
                f"Hello {student_name}. I see that you are currently navigating multiple academic and personal challenges. To give you the specialized support you deserve, I have escalated this directly to your faculty mentor. They will contact you shortly.",
                True,
                reason
            )

        # Rule 3: Tier 2 (Amber Risk) - Specific supportive outreach
        if tier == 2:
            # Deterministic, empathetic response crafted with guardrails
            lowered = student_message.lower()
            if "hello" in lowered or "hi" in lowered or not student_message.strip():
                return (
                    f"Hi {student_name}! I noticed things have been a bit overwhelming recently with {risk_summary}. We have free peer tutoring sessions on weekdays and our academic advisor has open slots. Would you like me to book a quick session or share this week's study plan?",
                    False,
                    ""
                )
            elif "yes" in lowered or "tutoring" in lowered or "help" in lowered:
                return (
                    f"That's great, {student_name}! I have reserved a priority peer-tutoring slot for you in the Department Study Hall. Would you prefer a morning or afternoon slot?",
                    False,
                    ""
                )
            elif "schedule" in lowered or "exam" in lowered:
                return (
                    f"I understand exam prep can be stressful, {student_name}. I've unlocked the remedial question bank and lecture notes for your backlog subjects on LMS. How are you feeling about this week's topics?",
                    False,
                    ""
                )
            else:
                return (
                    f"Thank you for sharing that with me, {student_name}. Remember that you don't have to carry this alone. We can connect you with a mentor or set up an adjusted assignment timeline. What feels most manageable for you right now?",
                    False,
                    ""
                )

        # Rule 4: Tier 1 (Green Tier) - Lightweight check-in
        lowered = student_message.lower()
        if "fine" in lowered or "good" in lowered or "great" in lowered or "well" in lowered:
            return (
                f"Glad to hear that, {student_name}! Your attendance and assignments are looking great this semester. Is there any particular project or subject you're enjoying most right now?",
                False,
                ""
            )
        elif "hello" in lowered or "hi" in lowered or not student_message.strip():
            return (
                f"Hi {student_name}! Just doing a quick mid-week check-in. How are your classes and lab assignments shaping up this week?",
                False,
                ""
            )
        else:
            return (
                f"Thanks for checking in, {student_name}. Keep up the great consistency, and let me know if you ever need any library materials or mentor office hours!",
                False,
                ""
            )

    @classmethod
    def simulate_student_reply(cls, scenario: str, student_name: str) -> str:
        """
        Simulates student responses for demonstration and evaluation.
        """
        scenarios = {
            "distress": "I honestly feel completely hopeless and depressed with these backlogs. I just want to give up.",
            "struggling_academics": "I'm having a hard time understanding the Data Structures lectures and fell behind on assignments.",
            "positive": "Classes are going pretty well this week, finished all my lab submissions on time!",
            "fee_concern": "My father's salary was delayed this month so I'm worried about the upcoming fee deadline.",
            "neutral": "Hey Eva, just checking in. Things are okay I suppose."
        }
        return scenarios.get(scenario, "Hey, thanks for reaching out. Things are alright.")
