from typing import Tuple, Dict, Any

class RuleEngine:
    @staticmethod
    def evaluate(
        attendance_pct: float,
        backlog_count: int,
        semester_gpa: float,
        fee_delay_streak: int
    ) -> Tuple[str, float, str]:
        """
        Deterministic rule-based risk evaluation.
        Returns: (risk_tier, calculated_dp_score, reason_string)
        """
        # Red Tier conditions (Highest priority)
        if attendance_pct < 60.0 or backlog_count >= 4 or fee_delay_streak >= 3:
            reasons = []
            if attendance_pct < 60.0:
                reasons.append(f"Critical attendance deficit ({attendance_pct:.1f}% < 60%)")
            if backlog_count >= 4:
                reasons.append(f"Severe academic backlogs ({backlog_count} subjects)")
            if fee_delay_streak >= 3:
                reasons.append(f"Acute fee payment delay ({fee_delay_streak} months)")
            
            dp_score = max(75.0, min(95.0, 70.0 + (backlog_count * 5.0) + (fee_delay_streak * 4.0) - (attendance_pct * 0.2)))
            return "Red", round(dp_score, 1), "; ".join(reasons)

        # Amber Tier conditions
        if attendance_pct < 75.0 and backlog_count >= 2:
            dp_score = 55.0 + (backlog_count * 4.0) - ((attendance_pct - 60.0) * 0.5)
            dp_score = min(69.0, max(42.0, dp_score))
            reason = f"Attendance below threshold ({attendance_pct:.1f}%) coupled with {backlog_count} pending backlogs."
            return "Amber", round(dp_score, 1), reason

        # Green Tier conditions
        if attendance_pct > 85.0 and backlog_count == 0 and semester_gpa > 7.0:
            dp_score = max(5.0, min(30.0, 35.0 - (semester_gpa * 2.0) - ((attendance_pct - 85.0) * 0.5)))
            return "Green", round(dp_score, 1), "Strong attendance (>85%), clear academic record, and high semester GPA (>7.0)."

        # Moderate middle-ground fallback
        if attendance_pct < 75.0 or backlog_count >= 2 or fee_delay_streak >= 2:
            return "Amber", 48.0, "Moderate risk indicators observed across attendance or exam records."
        
        return "Green", 22.0, "Standard academic engagement and consistent attendance patterns."

    @classmethod
    def blend_with_ml(
        cls,
        ml_tier: str,
        ml_dp_score: float,
        ml_confidence: float,
        attendance_pct: float,
        backlog_count: int,
        semester_gpa: float,
        fee_delay_streak: int
    ) -> Dict[str, Any]:
        """
        Blends rule-engine with ML score when model confidence is low (< 0.65).
        """
        rule_tier, rule_dp, rule_reason = cls.evaluate(
            attendance_pct=attendance_pct,
            backlog_count=backlog_count,
            semester_gpa=semester_gpa,
            fee_delay_streak=fee_delay_streak
        )

        if ml_confidence < 0.65:
            # Low ML confidence: Blend scores (60% Rule + 40% ML) and rule tier takes precedence if higher risk
            blended_dp = (0.60 * rule_dp) + (0.40 * ml_dp_score)
            
            # Risk hierarchy: Red > Amber > Green
            tier_weights = {"Green": 1, "Amber": 2, "Red": 3}
            final_tier = rule_tier if tier_weights[rule_tier] >= tier_weights[ml_tier] else ml_tier
            
            return {
                "dp_score": round(blended_dp, 1),
                "risk_tier": final_tier,
                "engine_used": "RuleEngine_Blended",
                "confidence": round(ml_confidence, 2),
                "explanation": f"[Blended Fallback] {rule_reason}"
            }
        else:
            return {
                "dp_score": round(ml_dp_score, 1),
                "risk_tier": ml_tier,
                "engine_used": "ML_Stacking_Ensemble",
                "confidence": round(ml_confidence, 2),
                "explanation": None # Will use SHAP explanation
            }
