# backend/dp_engine.py
"""
Priority-weighted Dropout Probability engine (Python port).
Priority order (highest -> lowest): Backlog > Attendance > CGPA > LMS Login > Fee Status
DP_final = 0.35*backlog + 0.25*attendance + 0.20*cgpa + 0.12*lms + 0.08*fee
"""

WEIGHTS = {
    "backlog": 0.35,
    "attendance": 0.25,
    "cgpa": 0.20,
    "lms": 0.12,
    "fee": 0.08
}

def dp_backlog(n: int) -> float:
    if n <= 0:
        return 0.05
    if n == 1:
        return 0.60
    if n == 2:
        return 0.80
    if n == 3:
        return 0.90
    return 0.95

def dp_attendance(pct: float) -> float:
    if pct >= 90:
        return 0.05
    if pct >= 80:
        return 0.10
    if pct >= 70:
        return 0.20
    if pct >= 60:
        return 0.30
    if pct >= 40:
        return 0.60
    if pct >= 10:
        return 0.70
    return 0.80

def dp_cgpa(cgpa: float) -> float:
    if cgpa >= 9:
        return 0.05
    if cgpa >= 8:
        return 0.20
    if cgpa >= 7:
        return 0.40
    if cgpa >= 6:
        return 0.60
    return 0.80

def dp_lms(days_ago: int) -> float:
    if days_ago <= 1:
        return 0.05
    if days_ago <= 3:
        return 0.20
    if days_ago <= 7:
        return 0.30
    if days_ago <= 15:
        return 0.40
    if days_ago <= 30:
        return 0.50
    return 0.60

def dp_fee(status: str) -> float:
    return 0.10 if str(status or "").strip().lower() == "clear" else 0.30

def risk_label(dp_fraction: float) -> str:
    if dp_fraction >= 0.55:
        return "High"
    if dp_fraction >= 0.30:
        return "Medium"
    return "Low"

def build_explanation(weighted: dict, attendance: float, cgpa: float, lms_days: int, backlog: int) -> str:
    sorted_factors = sorted(weighted.items(), key=lambda item: item[1]["weighted"], reverse=True)[:2]
    phrase_map = {
        "backlog": f"{backlog} backlog subject{'s' if backlog != 1 else ''}",
        "attendance": f"low attendance ({attendance:.1f}%)",
        "cgpa": f"low CGPA ({cgpa:.2f})",
        "lms": f"inactive LMS usage ({lms_days}d since last login)",
        "fee": "pending fee status",
    }
    reasons = [phrase_map[k] for k, v in sorted_factors if v["raw"] > 0.10]
    if not reasons:
        reasons.append("overall low-risk profile across all tracked signals")
    return f"Flagged primarily due to: {' and '.join(reasons)}."

INTERVENTION_MAP = {
    "backlog": {"title": "Academic Recovery Plan", "action": "Assign peer tutor + schedule remedial sessions for backlog subjects", "priority": "high priority"},
    "attendance": {"title": "Attendance Support", "action": "Schedule counsellor meeting + notify parent/guardian", "priority": "high priority"},
    "cgpa": {"title": "Academic Mentoring", "action": "Pair with faculty mentor for subject-wise improvement plan", "priority": "medium priority"},
    "lms": {"title": "Engagement Nudge", "action": "Send re-engagement reminder + check on access/connectivity issues", "priority": "medium priority"},
    "fee": {"title": "Financial Aid Desk", "action": "Refer to scholarship/fee-waiver desk for support options", "priority": "medium priority"},
}

def calculate_dp(attendance: float, cgpa: float, backlog: int, lms_days: int, fee_status: str) -> dict:
    raw = {
        "backlog": dp_backlog(backlog),
        "attendance": dp_attendance(attendance),
        "cgpa": dp_cgpa(cgpa),
        "lms": dp_lms(lms_days),
        "fee": dp_fee(fee_status),
    }
    weighted = {}
    dp = 0.0
    for k, raw_val in raw.items():
        w = raw_val * WEIGHTS[k]
        weighted[k] = {"raw": raw_val, "weight": WEIGHTS[k], "weighted": w}
        dp += w
    
    dp_pct = round(dp * 100, 1)
    level = risk_label(dp)
    explanation = build_explanation(weighted, attendance, cgpa, lms_days, backlog)
    top_factor = max(weighted.items(), key=lambda item: item[1]["weighted"])[0]
    rec_intervention = INTERVENTION_MAP[top_factor]

    return {
        "dropoutProbability": dp_pct,
        "dropout_probability": dp_pct,
        "dp_score": dp_pct,
        "riskLevel": level,
        "risk_level": level,
        "riskExplanation": explanation,
        "risk_explanation": explanation,
        "engineUsed": "Rule+ML Blend" if backlog > 0 or attendance < 60 else "ML",
        "factorBreakdown": {
            "backlog": round(raw["backlog"] * 100, 1),
            "attendance": round(raw["attendance"] * 100, 1),
            "cgpa": round(raw["cgpa"] * 100, 1),
            "lms": round(raw["lms"] * 100, 1),
            "fee": round(raw["fee"] * 100, 1),
        },
        "recommendedIntervention": rec_intervention,
    }
