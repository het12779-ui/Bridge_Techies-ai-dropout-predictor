import os
import joblib
import numpy as np
import pandas as pd
from typing import Dict, Any, List, Tuple
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier, StackingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, f1_score, roc_auc_score
from imblearn.over_sampling import SMOTE
import shap

MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "models")
MODEL_PATH = os.path.join(MODELS_DIR, "dropout_ensemble_v1.pkl")
EXPLAINER_PATH = os.path.join(MODELS_DIR, "shap_explainer_v1.pkl")

FEATURE_COLUMNS = [
    "current_pct",
    "absence_streak",
    "monday_pattern",
    "semester_gpa",
    "internal_test_avg",
    "backlog_count",
    "lms_login_recency_days",
    "assignment_late_pct",
    "library_visits_monthly",
    "remedial_attendance_pct",
    "family_income_bracket",
    "first_generation",
    "fee_delay_streak",
    "commute_distance_km",
    # Derived features
    "attendance_velocity",
    "academic_stress_index",
    "engagement_score",
    "financial_strain_index"
]

def compute_derived_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    
    # 1. Attendance velocity (estimated 3-week negative delta trend)
    df["attendance_velocity"] = -(df["absence_streak"] * 1.8) - (df["monday_pattern"].astype(int) * 3.5)
    
    # 2. Academic stress index: backlog_count * (10 - gpa)
    df["academic_stress_index"] = df["backlog_count"] * (10.0 - df["semester_gpa"].clip(lower=0.0, upper=10.0))
    
    # 3. Engagement score composite: LMS + library - late assignments
    df["engagement_score"] = (
        100.0 
        - (df["lms_login_recency_days"] * 2.8) 
        - (df["assignment_late_pct"] * 0.4) 
        + (df["library_visits_monthly"] * 1.5)
        + (df["remedial_attendance_pct"] * 0.2)
    ).clip(lower=0.0, upper=100.0)
    
    # 4. Financial strain index: fee_delay_streak * inverted income bracket
    df["financial_strain_index"] = df["fee_delay_streak"] * (6 - df["family_income_bracket"])
    
    return df

def feature_to_plain_text(feat_name: str, feat_val: float, orig_row: Dict[str, Any]) -> str:
    """Translates a SHAP feature impact into natural language."""
    if feat_name == "attendance_velocity" or feat_name == "current_pct" or feat_name == "absence_streak":
        curr_pct = orig_row.get("current_pct", feat_val)
        streak = orig_row.get("absence_streak", 0)
        return f"{curr_pct:.1f}% attendance with {streak}-day absence streak"
    elif feat_name == "academic_stress_index" or feat_name == "backlog_count":
        backlogs = orig_row.get("backlog_count", int(feat_val))
        gpa = orig_row.get("semester_gpa", 6.0)
        return f"{backlogs} active subject backlogs with {gpa:.2f} SGPA"
    elif feat_name == "fee_delay_streak" or feat_name == "financial_strain_index":
        delay = orig_row.get("fee_delay_streak", int(feat_val))
        return f"{delay}-month pending tuition fee delay"
    elif feat_name == "engagement_score" or feat_name == "lms_login_recency_days":
        recency = orig_row.get("lms_login_recency_days", int(feat_val))
        return f"Inactive on digital LMS portal for {recency} days"
    elif feat_name == "assignment_late_pct":
        return f"{feat_val:.1f}% assignment submission delay rate"
    elif feat_name == "internal_test_avg":
        return f"Low internal assessment score ({feat_val:.1f}/100)"
    elif feat_name == "commute_distance_km":
        return f"Extended daily commute ({feat_val:.1f} km)"
    else:
        return f"{feat_name.replace('_', ' ').capitalize()} ({feat_val:.1f})"

class MLPipeline:
    def __init__(self):
        self.model = None
        self.rf_base = None
        self.explainer = None
        self.load_or_train()

    def train(self, df: pd.DataFrame):
        os.makedirs(MODELS_DIR, exist_ok=True)
        
        df = compute_derived_features(df)
        X = df[FEATURE_COLUMNS]
        y = df["dropped_out"]

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.20, random_state=42, stratify=y
        )

        # Handle class imbalance using SMOTE
        smote = SMOTE(random_state=42)
        X_train_res, y_train_res = smote.fit_resample(X_train, y_train)

        # Base Estimators with tuned parameters
        rf = RandomForestClassifier(n_estimators=150, max_depth=8, min_samples_split=4, random_state=42)
        gb = GradientBoostingClassifier(n_estimators=120, learning_rate=0.06, max_depth=5, subsample=0.85, random_state=42)
        
        # Meta Estimator Stacking Ensemble
        stacking_clf = StackingClassifier(
            estimators=[("rf", rf), ("gb", gb)],
            final_estimator=LogisticRegression(C=1.0, max_iter=500),
            cv=5
        )

        stacking_clf.fit(X_train_res, y_train_res)
        
        # Also fit standalone RF for fast TreeExplainer SHAP calculations
        rf.fit(X_train_res, y_train_res)
        explainer = shap.TreeExplainer(rf)

        # Validation
        y_pred = stacking_clf.predict(X_test)
        f1 = f1_score(y_test, y_pred)
        print(f"[ML Pipeline] Model trained. Holdout F1-Score: {f1:.4f}")
        print(classification_report(y_test, y_pred))

        # Save artifacts
        joblib.dump(stacking_clf, MODEL_PATH)
        joblib.dump(explainer, EXPLAINER_PATH)
        joblib.dump(rf, os.path.join(MODELS_DIR, "rf_base_v1.pkl"))

        self.model = stacking_clf
        self.rf_base = rf
        self.explainer = explainer

    def load_or_train(self):
        if os.path.exists(MODEL_PATH) and os.path.exists(EXPLAINER_PATH):
            try:
                self.model = joblib.load(MODEL_PATH)
                self.explainer = joblib.load(EXPLAINER_PATH)
                self.rf_base = joblib.load(os.path.join(MODELS_DIR, "rf_base_v1.pkl"))
                print("[ML Pipeline] Loaded pre-trained Stacking Ensemble & SHAP Explainer.")
                return
            except Exception as e:
                print(f"[ML Pipeline] Error loading models ({e}), retraining...")

        # Generate data and train
        from app.scripts.generate_synthetic_data import generate_synthetic_dataset
        df = generate_synthetic_dataset(num_records=500)
        self.train(df)

    def predict_student(self, raw_features: Dict[str, Any]) -> Dict[str, Any]:
        """
        Takes raw student feature dictionary and returns DP score, risk tier, confidence, 
        and plain-text SHAP explanation.
        """
        df = pd.DataFrame([raw_features])
        df = compute_derived_features(df)
        
        # Fill missing features if any
        for col in FEATURE_COLUMNS:
            if col not in df.columns:
                df[col] = 0

        X = df[FEATURE_COLUMNS]
        
        # Probabilities
        probs = self.model.predict_proba(X)[0] # [P(0), P(1)]
        dropout_prob = float(probs[1])
        dp_score = round(dropout_prob * 100.0, 1)
        
        # Confidence metric (distance from uncertain 0.50 boundary)
        confidence = round(float(np.max(probs)), 2)

        # Risk Tier mapping
        if dp_score >= 70.0:
            risk_tier = "Red"
        elif dp_score >= 40.0:
            risk_tier = "Amber"
        else:
            risk_tier = "Green"

        # Compute SHAP values
        shap_values = self.explainer.shap_values(X)
        
        # Handle SHAP output format for binary classification
        if isinstance(shap_values, list):
            sv = shap_values[1][0] # class 1
        elif len(shap_values.shape) == 3:
            sv = shap_values[0, :, 1]
        else:
            sv = shap_values[0]

        # Top 3 feature contributions towards dropout risk
        top_indices = np.argsort(sv)[::-1][:3]
        top_reasons = []
        for idx in top_indices:
            feat = FEATURE_COLUMNS[idx]
            val = float(X.iloc[0, idx])
            top_reasons.append(feature_to_plain_text(feat, val, raw_features))

        explanation_str = "Flagged primarily due to: " + ", ".join(top_reasons) + "."

        # Multi-dimensional pillar scores for Radar Chart (0-100 where 100 is best / safe)
        curr_pct = float(raw_features.get("current_pct", 75.0))
        gpa = float(raw_features.get("semester_gpa", 6.5))
        backlogs = int(raw_features.get("backlog_count", 0))
        lms_recency = int(raw_features.get("lms_login_recency_days", 2))
        late_pct = float(raw_features.get("assignment_late_pct", 10.0))
        fee_delay = int(raw_features.get("fee_delay_streak", 0))

        attendance_dim = max(0.0, min(100.0, curr_pct))
        academic_dim = max(0.0, min(100.0, (gpa * 10.0) - (backlogs * 12.0)))
        behaviour_dim = max(0.0, min(100.0, 100.0 - (lms_recency * 3.0) - (late_pct * 0.5)))
        socio_dim = max(0.0, min(100.0, 100.0 - (fee_delay * 22.0)))

        return {
            "dp_score": dp_score,
            "risk_tier": risk_tier,
            "confidence": confidence,
            "explanation": explanation_str,
            "top_reasons": top_reasons,
            "attendance_dim": round(attendance_dim, 1),
            "academic_dim": round(academic_dim, 1),
            "behaviour_dim": round(behaviour_dim, 1),
            "socio_dim": round(socio_dim, 1)
        }

# Global singleton instance
pipeline_instance = None

def get_pipeline():
    global pipeline_instance
    if pipeline_instance is None:
        pipeline_instance = MLPipeline()
    return pipeline_instance
