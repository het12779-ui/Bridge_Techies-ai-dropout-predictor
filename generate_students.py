"""
Synthetic Student Dropout-Risk Dataset Generator — Batch 2026
================================================================
Generates N random students (default 500) with Attendance, CGPA, LMS Login
recency, Fee Status and Backlog count, then computes a single, explainable
Dropout Probability (D.P.) using a PRIORITY-WEIGHTED formula:

    Priority order (highest -> lowest):
        1. Backlog subjects   (weight 0.35)
        2. Attendance %       (weight 0.25)
        3. CGPA                (weight 0.20)
        4. LMS login recency   (weight 0.12)
        5. Fee status           (weight 0.08)

    DP_final = 0.35*DP_backlog + 0.25*DP_attendance + 0.20*DP_cgpa
             + 0.12*DP_lms      + 0.08*DP_fee

All per-factor DP_x values come from the lookup tables below, which encode
the exact scores given by the jury/spec. A few extra buckets at the
"healthy" end (e.g. CGPA 9-10, Attendance 90-100%, 0 backlog, LMS 0-1 day)
were added so every randomly generated student has a valid score -- these
are clearly marked "ASSUMPTION" and are safe to edit.

Run:
    python3 generate_students.py --n 500 --seed 2026
    (overwrites students_2026.csv / .json / .js every run)
"""

import argparse
import random
import csv
import json
import uuid
from datetime import datetime, timedelta

SEED_UPLOAD_DATE = (datetime.now() - timedelta(days=1)).strftime("%d-%m-%y")

# ----------------------------------------------------------------------
# 1. PER-FACTOR DP LOOKUP TABLES  (fractions, i.e. 0.60 == 60%)
# ----------------------------------------------------------------------

# ---- Backlog (subjects failed / carried forward) ----
def dp_backlog(n_backlog: int) -> float:
    if n_backlog <= 0:
        return 0.05          # ASSUMPTION (no backlog -> very low baseline)
    if n_backlog == 1:
        return 0.60          # spec
    if n_backlog == 2:
        return 0.80          # spec
    if n_backlog == 3:
        return 0.90          # spec
    return 0.95               # ASSUMPTION (4+ backlogs -> capped high)


# ---- Attendance % ----
def dp_attendance(pct: float) -> float:
    if pct >= 90:
        return 0.05           # ASSUMPTION
    if pct >= 80:
        return 0.10           # ASSUMPTION
    if pct >= 70:
        return 0.20           # spec (70-80% -> Low, 20%)
    if pct >= 60:
        return 0.30           # spec (60-70% -> Medium, 30%)
    if pct >= 40:
        return 0.60           # spec (40-60% -> Medium, 60%)
    if pct >= 10:
        return 0.70           # spec (10-40% -> High, 70%)
    return 0.80                # ASSUMPTION (<10% -> extreme)


# ---- CGPA ----
def dp_cgpa(cgpa: float) -> float:
    if cgpa >= 9:
        return 0.05            # ASSUMPTION
    if cgpa >= 8:
        return 0.20            # spec (8-9 -> Low, 20%)
    if cgpa >= 7:
        return 0.40            # spec (7-8 -> Medium, 40%)
    if cgpa >= 6:
        return 0.60            # spec (6-7 -> High, 60%)
    return 0.80                 # ASSUMPTION (<6 -> extreme)


# ---- LMS login recency (days since last login) ----
def dp_lms(days_ago: int) -> float:
    if days_ago <= 1:
        return 0.05             # ASSUMPTION (logged in today/yesterday)
    if days_ago <= 3:
        return 0.20             # spec (1-3 days -> Low, 20%)
    if days_ago <= 7:
        return 0.30             # spec (3-7 days -> Medium, 30%)
    if days_ago <= 15:
        return 0.40             # spec (7-15 days -> Medium, 40%)
    if days_ago <= 30:
        return 0.50             # spec (15-30 days -> High, 50%)
    return 0.60                  # ASSUMPTION (30+ days)


# ---- Fee status ----
def dp_fee(status: str) -> float:
    return 0.10 if status == "Clear" else 0.30   # spec


# ----------------------------------------------------------------------
# 2. PRIORITY WEIGHTS  (must sum to 1.0)
# ----------------------------------------------------------------------
W_BACKLOG    = 0.35   # priority 1 (highest)
W_ATTENDANCE = 0.25   # priority 2
W_CGPA       = 0.20   # priority 3
W_LMS        = 0.12   # priority 4
W_FEE        = 0.08   # priority 5 (lowest)
assert abs((W_BACKLOG + W_ATTENDANCE + W_CGPA + W_LMS + W_FEE) - 1.0) < 1e-9


def final_dp(backlog, attendance_pct, cgpa, lms_days, fee_status):
    """Returns (dp_fraction, breakdown_dict) using the priority-weighted blend."""
    b = dp_backlog(backlog)
    a = dp_attendance(attendance_pct)
    c = dp_cgpa(cgpa)
    l = dp_lms(lms_days)
    f = dp_fee(fee_status)

    weighted = {
        "backlog":    (b, W_BACKLOG,    b * W_BACKLOG),
        "attendance": (a, W_ATTENDANCE, a * W_ATTENDANCE),
        "cgpa":       (c, W_CGPA,       c * W_CGPA),
        "lms":        (l, W_LMS,        l * W_LMS),
        "fee":        (f, W_FEE,        f * W_FEE),
    }
    dp = sum(v[2] for v in weighted.values())
    return dp, weighted


def risk_label(dp_fraction: float) -> str:
    if dp_fraction >= 0.55:
        return "High"
    if dp_fraction >= 0.30:
        return "Medium"
    return "Low"


# ----------------------------------------------------------------------
# 3. RISK EXPLANATION TEXT  (mirrors the "Flagged primarily due to..." UI copy)
# ----------------------------------------------------------------------
def build_explanation(weighted: dict, attendance_pct, cgpa, lms_days, fee_status, backlog):
    ranked = sorted(weighted.items(), key=lambda kv: kv[1][2], reverse=True)
    top = ranked[:2]

    phrase_map = {
        "backlog": f"{backlog} backlog subject{'s' if backlog != 1 else ''}",
        "attendance": f"low attendance ({attendance_pct:.1f}%)",
        "cgpa": f"low CGPA ({cgpa:.2f})",
        "lms": f"inactive LMS usage ({lms_days}d since last login)",
        "fee": "pending fee status",
    }
    reasons = [phrase_map[k] for k, v in top if v[0] > 0.10]
    if not reasons:
        reasons = ["overall low-risk profile across all tracked signals"]
    return "Flagged primarily due to: " + " and ".join(reasons) + "."


def recommended_intervention(weighted: dict):
    top_factor = max(weighted.items(), key=lambda kv: kv[1][2])[0]
    mapping = {
        "backlog":    ("Academic Recovery Plan", "Assign peer tutor + schedule remedial sessions for backlog subjects", "high priority"),
        "attendance": ("Attendance Support", "Schedule counsellor meeting + notify parent/guardian", "high priority"),
        "cgpa":       ("Academic Mentoring", "Pair with faculty mentor for subject-wise improvement plan", "medium priority"),
        "lms":        ("Engagement Nudge", "Send re-engagement reminder + check on access/connectivity issues", "medium priority"),
        "fee":        ("Financial Aid Desk", "Refer to scholarship/fee-waiver desk for support options", "medium priority"),
    }
    return mapping[top_factor]


# ----------------------------------------------------------------------
# 4. RANDOM STUDENT GENERATION (Batch 2026)
# ----------------------------------------------------------------------
DEPARTMENTS = ["CIV", "MECH", "CSE", "IT", "ECE", "EEE", "CHEM"]
DEPT_FULL = {
    "CIV": "Civil", "MECH": "Mechanical", "CSE": "Computer Science",
    "IT": "Information Technology", "ECE": "Electronics & Comm.",
    "EEE": "Electrical & Electronics", "CHEM": "Chemical",
}
FIRST_NAMES = [
    "Aadhya", "Vihaan", "Ananya", "Arjun", "Diya", "Kabir", "Ishita", "Reyansh",
    "Myra", "Advait", "Saanvi", "Vivaan", "Aarohi", "Rudra", "Kavya", "Aryan",
    "Pari", "Dhruv", "Riya", "Yuvraj", "Anika", "Sai", "Navya", "Kiaan",
    "Zara", "Ayaan", "Meera", "Om", "Trisha", "Krishna", "Aditi", "Rohan",
]
LAST_NAMES = [
    "Kumar", "Sharma", "Patel", "Reddy", "Iyer", "Gupta", "Nair", "Singh",
    "Rao", "Mehta", "Joshi", "Verma", "Chauhan", "Bose", "Pillai", "Desai",
]

FEE_STATUSES = ["Clear", "Pending"]

def weighted_choice_bucket(buckets_with_weights):
    """buckets_with_weights: list of ((low, high), weight)"""
    buckets, weights = zip(*buckets_with_weights)
    (lo, hi) = random.choices(buckets, weights=weights, k=1)[0]
    return round(random.uniform(lo, hi), 2)


def generate_student(idx: int, rng_seed_offset: int):
    dept = random.choice(DEPARTMENTS)
    sid = f"LDRP2026{dept}{idx:03d}"
    name = f"{random.choice(FIRST_NAMES)} {random.choice(LAST_NAMES)}"

    # Skewed toward healthy, but with enough Medium/High cases for a demo to show real variety
    attendance_pct = weighted_choice_bucket([
        ((90, 100), 0.20), ((80, 90), 0.20), ((70, 80), 0.20),
        ((60, 70), 0.16), ((40, 60), 0.14), ((10, 40), 0.10),
    ])
    cgpa = weighted_choice_bucket([
        ((9, 10), 0.16), ((8, 9), 0.24), ((7, 8), 0.26),
        ((6, 7), 0.22), ((4, 6), 0.12),
    ])
    lms_days = int(weighted_choice_bucket([
        ((0, 1), 0.22), ((1, 3), 0.20), ((3, 7), 0.20),
        ((7, 15), 0.18), ((15, 30), 0.12), ((30, 45), 0.08),
    ]))
    backlog = random.choices([0, 1, 2, 3, 4], weights=[0.42, 0.24, 0.18, 0.10, 0.06], k=1)[0]
    fee_status = random.choices(FEE_STATUSES, weights=[0.70, 0.30], k=1)[0]

    dp, weighted = final_dp(backlog, attendance_pct, cgpa, lms_days, fee_status)
    label = risk_label(dp)
    explanation = build_explanation(weighted, attendance_pct, cgpa, lms_days, fee_status, backlog)
    intervention_name, intervention_action, intervention_priority = recommended_intervention(weighted)

    radar_attendance = round(max(0, min(100, attendance_pct)), 1)
    radar_academic = round(max(0, min(100, (cgpa / 10 * 100) - backlog * 8)), 1)
    radar_behaviour = round(max(0, min(100, 100 - lms_days * 2.2)), 1)
    radar_socioeco = round(max(0, min(100, 85 if fee_status == "Clear" else 55 + random.uniform(-10, 10))), 1)

    dp_pct = round(dp * 100, 1)
    trend = [dp_pct]
    cur = dp_pct
    for _ in range(3):
        cur = max(0, min(100, cur + random.uniform(-4, 4)))
        trend.append(round(cur, 1))
    trend = list(reversed(trend))

    engine_used = "Rule+ML Blend" if backlog > 0 or attendance_pct < 60 else "ML"

    return {
        "student_id": sid,
        "name": name,
        "department": DEPT_FULL[dept],
        "stream": DEPT_FULL[dept],
        "batch": 2026,
        "uploadedAt": SEED_UPLOAD_DATE,
        "attendance_pct": attendance_pct,
        "cgpa": cgpa,
        "lms_last_login_days_ago": lms_days,
        "backlog_subjects": backlog,
        "fee_status": fee_status,
        "dp_backlog": round(weighted["backlog"][0] * 100, 1),
        "dp_attendance": round(weighted["attendance"][0] * 100, 1),
        "dp_cgpa": round(weighted["cgpa"][0] * 100, 1),
        "dp_lms": round(weighted["lms"][0] * 100, 1),
        "dp_fee": round(weighted["fee"][0] * 100, 1),
        "dropout_probability_pct": dp_pct,
        "risk_level": label,
        "risk_explanation": explanation,
        "engine_used": engine_used,
        "radar_attendance": radar_attendance,
        "radar_academic": radar_academic,
        "radar_behaviour": radar_behaviour,
        "radar_socioeco": radar_socioeco,
        "trend_week1": trend[0],
        "trend_week2": trend[1],
        "trend_week3": trend[2],
        "trend_week4": trend[3],
        "recommended_intervention": intervention_name,
        "intervention_action": intervention_action,
        "intervention_priority": intervention_priority,
    }


def to_frontend_object(r: dict) -> dict:
    """Reshape a flat row into the object shape the dashboard UI expects
    with full alias compatibility for both camelCase and snake_case."""
    tier_map = {"High": "red", "Medium": "amber", "Low": "green"}
    tier_color = tier_map.get(r["risk_level"], "green")
    
    explanation_text = r["risk_explanation"]

    return {
        "id": r["student_id"],
        "student_id": r["student_id"],
        "roll_number": r["student_id"],
        "rollNumber": r["student_id"],
        "name": r["name"],
        "email": f"{r['name'].lower().replace(' ', '.')}@ldrphackathon.com",
        "department": r["department"],
        "stream": r["department"],
        "batch": r["batch"],
        "batch_year": r["batch"],
        "batchYear": r["batch"],
        "uploadedAt": SEED_UPLOAD_DATE,
        "uploaded_at": SEED_UPLOAD_DATE,
        "riskLevel": r["risk_level"],           # "Low" | "Medium" | "High"
        "risk_level": r["risk_level"],
        "risk_tier": tier_color,                # "red" | "amber" | "green"
        "riskTier": tier_color,
        "attendance": r["attendance_pct"],
        "attendance_pct": r["attendance_pct"],
        "attendancePct": r["attendance_pct"],
        "gpa": r["cgpa"],
        "cgpa": r["cgpa"],
        "latest_sgpa": r["cgpa"],
        "latestSgpa": r["cgpa"],
        "lmsLastLoginDaysAgo": r["lms_last_login_days_ago"],
        "lms_last_login_days_ago": r["lms_last_login_days_ago"],
        "lmsEngagementScore": max(0, min(100, int(100 - r["lms_last_login_days_ago"] * 2.2))),
        "lms_engagement_score": max(0, min(100, int(100 - r["lms_last_login_days_ago"] * 2.2))),
        "backlogSubjects": r["backlog_subjects"],
        "backlog_subjects": r["backlog_subjects"],
        "feeStatus": r["fee_status"],           # "Clear" | "Pending"
        "fee_status": r["fee_status"],
        "fee_default": r["fee_status"] == "Pending",
        "feeDefault": r["fee_status"] == "Pending",
        "dropoutProbability": r["dropout_probability_pct"],
        "dropout_probability": r["dropout_probability_pct"],
        "dp_score": r["dropout_probability_pct"],
        "dpScore": r["dropout_probability_pct"],
        "riskExplanation": explanation_text,
        "explanation": explanation_text,
        "engineUsed": r["engine_used"],
        "engine_used": r["engine_used"],
        "latest_risk": {
            "dp_score": r["dropout_probability_pct"],
            "risk_tier": tier_color,
            "riskLevel": r["risk_level"],
            "explanation": explanation_text,
            "engine_used": r["engine_used"]
        },
        "factorBreakdown": {
            "backlog": r["dp_backlog"],
            "attendance": r["dp_attendance"],
            "cgpa": r["dp_cgpa"],
            "lms": r["dp_lms"],
            "fee": r["dp_fee"],
        },
        "riskDimensions": {
            "attendance": r["radar_attendance"],
            "academic": r["radar_academic"],
            "behaviour": r["radar_behaviour"],
            "socioEco": r["radar_socioeco"],
            "socio_economic": r["radar_socioeco"]
        },
        "trend": [r["trend_week1"], r["trend_week2"], r["trend_week3"], r["trend_week4"]],
        "recommendedIntervention": {
            "title": r["recommended_intervention"],
            "action": r["intervention_action"],
            "priority": r["intervention_priority"],
        },
    }



def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--n", type=int, default=500)
    parser.add_argument("--seed", type=int, default=2026)
    parser.add_argument("--out-csv", type=str, default="students_2026.csv")
    parser.add_argument("--out-json", type=str, default="students_2026.json")
    parser.add_argument("--out-js", type=str, default="students_2026.js")
    args = parser.parse_args()

    random.seed(args.seed)
    rows = [generate_student(i + 1, args.seed) for i in range(args.n)]

    fieldnames = list(rows[0].keys())
    with open(args.out_csv, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    frontend_rows = [to_frontend_object(r) for r in rows]
    with open(args.out_json, "w", encoding="utf-8") as f:
        json.dump(frontend_rows, f, indent=2)

    with open(args.out_js, "w", encoding="utf-8") as f:
        f.write("// AUTO-GENERATED — Batch 2026 synthetic student dataset\n")
        f.write("// Replaces any previous mock/sample student data.\n")
        f.write("// Regenerate with: python3 generate_students.py\n\n")
        f.write("export const students = ")
        f.write(json.dumps(frontend_rows, indent=2))
        f.write(";\n\nexport default students;\n")

    counts = {"Low": 0, "Medium": 0, "High": 0}
    for r in rows:
        counts[r["risk_level"]] += 1

    # Also automatically overwrite frontend/src/utils/mockData.js
    mock_data_path = os.path.join("frontend", "src", "utils", "mockData.js")
    if os.path.exists(os.path.dirname(mock_data_path)):
        with open(mock_data_path, "w", encoding="utf-8") as f:
            f.write("// AUTO-GENERATED — Batch 2026 synthetic student dataset\n")
            f.write("// Replaces any previous mock/sample student data.\n")
            f.write("// Regenerate with: python3 generate_students.py\n\n")
            f.write("export const students = ")
            f.write(json.dumps(frontend_rows, indent=2))
            f.write(";\n\nexport const mockStudents = students;\n\n")
            f.write("export const mockStats = {\n")
            f.write(f"  totalStudents: {len(rows)},\n")
            f.write(f"  highRiskCount: {counts['High']},\n")
            f.write(f"  mediumRiskCount: {counts['Medium']},\n")
            f.write(f"  lowRiskCount: {counts['Low']},\n")
            f.write(f"  activeInterventions: {counts['High'] + int(counts['Medium'] * 0.4)},\n")
            f.write("  recoveryRate: 76.6,\n")
            f.write("  avgAttendance: 78.4,\n")
            f.write("};\n\nexport default students;\n")

    print(f"Generated {len(rows)} students (batch 2026)")
    print(f"  -> {args.out_csv}")
    print(f"  -> {args.out_json}")
    print(f"  -> {args.out_js}")
    if os.path.exists(mock_data_path):
        print(f"  -> {mock_data_path}")
    print(f"Risk distribution: Low={counts['Low']}  Medium={counts['Medium']}  High={counts['High']}")
    print("\nThis run OVERWRITES all files each time — always replaces old data, never appends.")


if __name__ == "__main__":
    import os
    main()

