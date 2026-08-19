import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import StackingClassifier
import joblib
import os

try:
    from imblearn.over_sampling import SMOTE
except ImportError:
    SMOTE = None

try:
    import shap
except ImportError:
    shap = None

MODEL_PATH = "models/dropout_ensemble_v1.pkl"

FEATURE_EXPLANATIONS = {
    'attendance_current_pct': 'attendance percentage',
    'attendance_absence_streak': 'consecutive absences',
    'academic_semester_gpa': 'semester GPA',
    'academic_backlog_count': 'backlog subjects',
    'behaviour_lms_recency': 'days since last LMS login',
    'behaviour_assignment_late': 'late assignment percentage',
    'socio_fee_delay_streak': 'fee payment delays',
    'socio_family_income': 'family income bracket',
}

def prepare_features(student_data):
    features = {
        'attendance_current_pct': student_data.get('attendance', {}).get('current_pct', 75),
        'attendance_absence_streak': student_data.get('attendance', {}).get('absence_streak', 0),
        'academic_semester_gpa': student_data.get('academic', {}).get('semester_gpa', 7.0),
        'academic_backlog_count': student_data.get('academic', {}).get('backlog_count', 0),
        'behaviour_lms_recency': student_data.get('behaviour', {}).get('lms_login_recency_days', 1),
        'behaviour_assignment_late': student_data.get('behaviour', {}).get('assignment_late_pct', 0),
        'socio_fee_delay_streak': student_data.get('socio_economic', {}).get('fee_delay_streak', 0),
        'socio_family_income': student_data.get('socio_economic', {}).get('family_income_bracket', 3),
    }
    return pd.DataFrame([features])

def get_rule_based_score(student_data):
    attendance = student_data.get('attendance', {}).get('current_pct', 100)
    backlog = student_data.get('academic', {}).get('backlog_count', 0)
    fee_delay = student_data.get('socio_economic', {}).get('fee_delay_streak', 0)
    gpa = student_data.get('academic', {}).get('semester_gpa', 10)
    
    score = 0
    if attendance < 60 or backlog >= 4 or fee_delay >= 3:
        score = 85
    elif attendance < 75 and backlog >= 2:
        score = 55
    elif attendance > 85 and backlog == 0 and gpa > 7.0:
        score = 15
    else:
        score = 40
    
    tier = "red" if score > 70 else "amber" if score > 40 else "green"
    return score, tier, "rule"

def train_model(training_data=None):
    if os.path.exists(MODEL_PATH):
        try:
            return joblib.load(MODEL_PATH)
        except Exception:
            pass
    
    np.random.seed(42)
    n_samples = 1000
    
    X = pd.DataFrame({
        'attendance_current_pct': np.random.uniform(40, 100, n_samples),
        'attendance_absence_streak': np.random.randint(0, 15, n_samples),
        'academic_semester_gpa': np.random.uniform(4, 10, n_samples),
        'academic_backlog_count': np.random.randint(0, 8, n_samples),
        'behaviour_lms_recency': np.random.randint(0, 30, n_samples),
        'behaviour_assignment_late': np.random.uniform(0, 100, n_samples),
        'socio_fee_delay_streak': np.random.randint(0, 6, n_samples),
        'socio_family_income': np.random.randint(1, 6, n_samples),
    })
    
    dropout_prob = (
        (100 - X['attendance_current_pct']) * 0.3 +
        X['academic_backlog_count'] * 8 +
        X['socio_fee_delay_streak'] * 5 +
        X['behaviour_lms_recency'] * 0.5 +
        X['behaviour_assignment_late'] * 0.1
    ) / 100
    
    y = (dropout_prob > 0.5).astype(int)
    
    if SMOTE is not None:
        smote = SMOTE(random_state=42)
        X_res, y_res = smote.fit_resample(X, y)
    else:
        X_res, y_res = X, y
    
    base_learners = [
        ('rf', RandomForestClassifier(n_estimators=100, random_state=42)),
        ('gb', GradientBoostingClassifier(n_estimators=100, random_state=42))
    ]
    meta_learner = LogisticRegression(random_state=42)
    
    model = StackingClassifier(
        estimators=base_learners,
        final_estimator=meta_learner,
        cv=5
    )
    model.fit(X_res, y_res)
    
    os.makedirs(os.path.dirname(MODEL_PATH) or "models", exist_ok=True)
    joblib.dump(model, MODEL_PATH)
    return model

def predict_dropout(student_data):
    model = train_model()
    X = prepare_features(student_data)
    
    proba = model.predict_proba(X)[0][1]
    score = float(proba * 100)
    
    reasons = []
    if shap is not None:
        try:
            explainer = shap.TreeExplainer(model.named_estimators_['rf'])
            shap_values = explainer.shap_values(X.iloc[0:1].values)
            feature_names = list(X.columns)
            if isinstance(shap_values, list):
                shap_vals = shap_values[1][0]
            else:
                shap_vals = shap_values[0]
            top_indices = np.argsort(np.abs(shap_vals))[-3:][::-1]
            for idx in top_indices:
                feat_name = feature_names[idx]
                feat_val = X.iloc[0][feat_name]
                if 'attendance' in feat_name and feat_val < 75:
                    reasons.append(f"low attendance ({feat_val:.0f}%)")
                elif 'backlog' in feat_name and feat_val > 0:
                    reasons.append(f"{int(feat_val)} backlog subjects")
                elif 'fee' in feat_name and feat_val > 0:
                    reasons.append(f"{int(feat_val)} fee payment delays")
                elif 'gpa' in feat_name and feat_val < 6:
                    reasons.append(f"low GPA ({feat_val:.1f})")
                elif 'lms' in feat_name and feat_val > 7:
                    reasons.append(f"no LMS activity for {int(feat_val)} days")
                elif 'assignment' in feat_name and feat_val > 30:
                    reasons.append(f"{feat_val:.0f}% late assignments")
        except Exception:
            pass

    if not reasons:
        # Rule-derived explanation fallback
        att = student_data.get('attendance', {}).get('current_pct', 100)
        bk = student_data.get('academic', {}).get('backlog_count', 0)
        fee = student_data.get('socio_economic', {}).get('fee_delay_streak', 0)
        gpa = student_data.get('academic', {}).get('semester_gpa', 7.0)
        if att < 75: reasons.append(f"low attendance ({att:.0f}%)")
        if bk > 0: reasons.append(f"{int(bk)} backlog subjects")
        if fee > 0: reasons.append(f"{int(fee)} fee payment delays")
        if gpa < 6: reasons.append(f"low GPA ({gpa:.1f})")

    if not reasons:
        reasons = ["routine academic monitoring"]
    
    explanation = f"Flagged primarily due to: {', '.join(reasons)}."
    tier = "red" if score > 70 else "amber" if score > 40 else "green"
    
    return round(score, 1), tier, explanation, "ml"

train_model()
