import os
from openai import OpenAI

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY", "sk-demo"))

CRISIS_KEYWORDS = ["suicide", "kill myself", "depressed", "giving up", "hopeless", "end it all", "no point living", "want to die"]

TIER_PROMPTS = {
    1: """You are Eva, a friendly academic check-in assistant for Indian university students. You are NOT a therapist or medical professional. Your only goal is to build rapport and encourage engagement. Keep responses under 50 words. Ask one open-ended question about their week. Never diagnose. Never give medical advice. If the student mentions severe distress, immediately reply: 'I want to make sure you get the right support. I'm connecting you with your mentor right now.'""",
    
    2: """You are Eva, an academic support assistant. You have access to this student's risk summary: {risk_summary}. Acknowledge the specific concern non-judgmentally. Offer 2 concrete resources (tutoring, counsellor, schedule). Ask how you can help. If the student mentions severe distress, immediately reply: 'I want to make sure you get the right support. I'm connecting you with your mentor right now.' Keep under 75 words.""",
    
    3: """You are Eva. This student is flagged as HIGH RISK. Do NOT attempt to counsel. Immediately notify: 'I've notified your mentor who will reach out within 24 hours.' Keep under 30 words."""
}

def check_crisis(message):
    msg_lower = message.lower()
    return any(keyword in msg_lower for keyword in CRISIS_KEYWORDS)

def get_ai_response(student_message, tier, risk_summary="", student_name="Student"):
    if check_crisis(student_message):
        return {
            "response": f"I've notified your mentor who will reach out to you personally within 24 hours, {student_name}.",
            "escalate": True
        }
    
    if tier == 3:
        return {
            "response": f"I've notified your mentor who will reach out to you personally within 24 hours, {student_name}.",
            "escalate": True
        }
    
    system_prompt = TIER_PROMPTS.get(tier, TIER_PROMPTS[1])
    system_prompt = system_prompt.format(risk_summary=risk_summary)
    
    try:
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": student_message}
            ],
            max_tokens=150,
            temperature=0.7
        )
        return {
            "response": response.choices[0].message.content,
            "escalate": False
        }
    except Exception:
        fallbacks = {
            1: f"Hi {student_name}! How are your classes going this week? Let me know if you need any help!",
            2: f"Hi {student_name}, I noticed you might be facing some academic challenges. Would you like me to connect you with tutoring or your mentor?"
        }
        return {
            "response": fallbacks.get(tier, fallbacks[1]),
            "escalate": False
        }
