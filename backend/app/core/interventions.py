from typing import List, Dict, Any

class InterventionEngine:
    @staticmethod
    def get_recommendations(
        attendance_dim: float, # 0-100 (lower means higher risk)
        academic_dim: float,   # 0-100 (lower means higher risk)
        behaviour_dim: float,  # 0-100 (lower means higher risk)
        socio_dim: float,      # 0-100 (lower means higher risk)
        risk_tier: str,
        backlogs: int,
        fee_delay: int,
        lms_recency: int
    ) -> List[Dict[str, Any]]:
        """
        Ranked intervention recommendations based on multi-dimensional deficits.
        """
        # Invert dimensions to deficit scores (higher deficit = greater urgency)
        deficits = {
            "attendance": 100.0 - attendance_dim,
            "academic": 100.0 - academic_dim,
            "socio_economic": 100.0 - socio_dim,
            "behaviour": 100.0 - behaviour_dim
        }

        # Sort dimensions by highest deficit
        sorted_deficits = sorted(deficits.items(), key=lambda x: x[1], reverse=True)
        
        recommendations = []
        rank = 1

        for domain, score in sorted_deficits:
            if score < 20.0 and len(recommendations) >= 2:
                continue # Skip low deficit domains if we already have sufficient actions

            priority = "High" if risk_tier == "Red" or score > 50.0 else ("Medium" if score > 30.0 else "Standard")

            if domain == "attendance":
                recommendations.append({
                    "rank": rank,
                    "action_type": "Attendance Outreach & Parent Notification",
                    "title": "Mandatory Counsellor Meeting & Guardian Alert",
                    "description": f"Attendance is severely compromised (Deficit score {score:.0f}/100). Initiate an in-person attendance review and notify guardian via SMS/email.",
                    "priority": priority,
                    "suggested_by": "Attendance Tracking Engine"
                })
                rank += 1
            elif domain == "academic":
                recommendations.append({
                    "rank": rank,
                    "action_type": "Remedial Coaching & Peer Tutoring",
                    "title": "Remedial Class Enrollment + Peer Mentor Pair",
                    "description": f"Academic distress detected with {backlogs} subject backlogs. Assign high-performing senior student tutor and schedule Saturday remedial sessions.",
                    "priority": priority,
                    "suggested_by": "Academic Diagnostic Engine"
                })
                rank += 1
            elif domain == "socio_economic":
                recommendations.append({
                    "rank": rank,
                    "action_type": "Financial Aid & Welfare Support",
                    "title": "Emergency Fee Waiver & Scholarship Counseling",
                    "description": f"Fee delay streak of {fee_delay} months identified. Route file to Student Welfare Cell for emergency installment plans and institutional grants.",
                    "priority": priority,
                    "suggested_by": "Socio-Economic Welfare Radar"
                })
                rank += 1
            elif domain == "behaviour":
                recommendations.append({
                    "rank": rank,
                    "action_type": "Digital LMS Engagement & Study Habits Nudge",
                    "title": "LMS Re-engagement Push & Academic Skills Workshop",
                    "description": f"Student has been inactive on LMS for {lms_recency} days. Trigger automated study schedule reminders and library resource access guides.",
                    "priority": priority,
                    "suggested_by": "Behavioral Analytics Engine"
                })
                rank += 1

        # Add proactive light-touch check-in if Green
        if risk_tier == "Green" and not recommendations:
            recommendations.append({
                "rank": 1,
                "action_type": "Proactive Recognition & Motivation",
                "title": "Send Routine Academic Commendation",
                "description": "Student is performing well across all 4 pillars. Send an encouraging check-in to sustain momentum.",
                "priority": "Standard",
                "suggested_by": "Retention AI System"
            })

        return recommendations
