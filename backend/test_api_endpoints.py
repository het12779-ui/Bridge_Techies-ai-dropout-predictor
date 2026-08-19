import time
import requests
import json

BASE_URL = "http://127.0.0.1:8000/api/v1"

def test_all():
    print("=== Testing FastAPI Endpoints ===")
    
    # 1. Login
    login_resp = requests.post(f"{BASE_URL}/auth/login", json={
        "username": "mentor@ldrphackathon.com",
        "password": "hackathon2026"
    })
    assert login_resp.status_code == 200, f"Login failed: {login_resp.text}"
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("[PASS] [Auth] Mentor JWT login successful.")

    # 2. Get Students
    students_resp = requests.get(f"{BASE_URL}/students?limit=10", headers=headers)
    assert students_resp.status_code == 200, f"Get students failed: {students_resp.text}"
    students = students_resp.json()
    assert len(students) > 0, "No students returned"
    sample_student = students[0]
    print(f"[PASS] [Students] Fetched {len(students)} students. Sample: {sample_student['name']} ({sample_student['roll_number']})")

    # 3. Student Detail
    detail_resp = requests.get(f"{BASE_URL}/students/{sample_student['id']}", headers=headers)
    if detail_resp.status_code != 200:
        print(f"Detail error: {detail_resp.status_code}, {detail_resp.text}")
    assert detail_resp.status_code == 200, f"Detail error: {detail_resp.text}"
    detail = detail_resp.json()
    print(f"[PASS] [Student 360 Detail] Attendance: {detail['attendance']['current_pct']}%, SGPA: {detail['academic']['semester_gpa']}")

    # 4. Predict
    predict_resp = requests.post(f"{BASE_URL}/predict/{sample_student['id']}", headers=headers)
    assert predict_resp.status_code == 200
    pred = predict_resp.json()
    print(f"[PASS] [Prediction & SHAP] DP Score: {pred['dp_score']}%, Tier: {pred['risk_tier']}, Explanation: {pred['explanation'][:60]}...")

    # 5. Recommendations
    recs_resp = requests.get(f"{BASE_URL}/interventions/recommend/{sample_student['id']}", headers=headers)
    assert recs_resp.status_code == 200
    recs = recs_resp.json()
    print(f"[PASS] [Interventions] Generated {len(recs)} recommended actions.")

    # 6. Log Intervention
    interv_resp = requests.post(f"{BASE_URL}/interventions", headers=headers, json={
        "student_id": sample_student["id"],
        "intervention_type": "Remedial Coaching Session",
        "notes": "Assigned peer tutor for DSA"
    })
    assert interv_resp.status_code == 200
    print(f"[PASS] [Intervention Log] Successfully created intervention id: {interv_resp.json()['id']}")

    # 7. Dashboard Stats & Trends
    stats_resp = requests.get(f"{BASE_URL}/dashboard/stats", headers=headers)
    trends_resp = requests.get(f"{BASE_URL}/dashboard/trends", headers=headers)
    assert stats_resp.status_code == 200 and trends_resp.status_code == 200
    print(f"[PASS] [Dashboard] Stats: {stats_resp.json()['total_students']} total students, {stats_resp.json()['red_count']} Red Tier.")

    # 8. Agentic AI Mentor Chat & Crisis Guardrail
    chat_init = requests.post(f"{BASE_URL}/chat/initiate/{sample_student['id']}/2", headers=headers)
    assert chat_init.status_code == 200
    print(f"[PASS] [AI Chat Initiate] Eva: {chat_init.json()['message'][:60]}...")

    # Send distress phrase
    crisis_msg = requests.post(f"{BASE_URL}/chat/message", headers=headers, json={
        "student_id": sample_student["id"],
        "message": "I feel hopeless and depressed, I just want to give up.",
        "sender": "student"
    })
    assert crisis_msg.status_code == 200
    crisis_logs = crisis_msg.json()
    escalation = any(m.get("is_escalation") for m in crisis_logs)
    assert escalation, "Crisis escalation guardrail failed to trigger!"
    print(f"[PASS] [Crisis Guardrail] Correctly detected distress keyword and triggered Tier 3 escalation lock.")

    # 9. Outcomes Impact
    impact_resp = requests.get(f"{BASE_URL}/outcomes/impact", headers=headers)
    assert impact_resp.status_code == 200
    print(f"[PASS] [Outcomes Impact] Recovery Rate: {impact_resp.json()['recovery_rate_pct']}%, Recovered: {impact_resp.json()['recovered_count']}")

    print("\nALL VERIFICATION TESTS PASSED SUCCESSFULLY! [SUCCESS]")

if __name__ == "__main__":
    test_all()
