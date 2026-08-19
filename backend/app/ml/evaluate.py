import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.metrics import classification_report, confusion_matrix, ConfusionMatrixDisplay, roc_auc_score, f1_score
from app.ml.pipeline import get_pipeline, compute_derived_features, FEATURE_COLUMNS
from app.scripts.generate_synthetic_data import generate_synthetic_dataset

def run_evaluation():
    assets_dir = os.path.join(os.path.dirname(__file__), "..", "..", "assets")
    os.makedirs(assets_dir, exist_ok=True)
    cm_path = os.path.join(assets_dir, "confusion_matrix.png")

    print("[Evaluation] Generating synthetic test validation batch (n=200)...")
    df_eval = generate_synthetic_dataset(num_records=200, seed=123)
    df_eval_feat = compute_derived_features(df_eval)

    pipeline = get_pipeline()
    X = df_eval_feat[FEATURE_COLUMNS]
    y_true = df_eval["dropped_out"]

    y_pred = pipeline.model.predict(X)
    y_proba = pipeline.model.predict_proba(X)[:, 1]

    f1 = f1_score(y_true, y_pred)
    auc = roc_auc_score(y_true, y_proba)

    print("\n=======================================================")
    print("      SDG 4 DROPOUT ENSEMBLE MODEL EVALUATION REPORT   ")
    print("=======================================================")
    print(f"Validation F1-Score: {f1:.4f} (Target > 0.75)")
    print(f"ROC-AUC Score:      {auc:.4f}")
    print("-------------------------------------------------------")
    print(classification_report(y_true, y_pred, target_names=["Retained (0)", "Dropped Out (1)"]))
    print("=======================================================\n")

    # Generate Confusion Matrix Plot
    cm = confusion_matrix(y_true, y_pred)
    fig, ax = plt.subplots(figsize=(6, 5))
    disp = ConfusionMatrixDisplay(confusion_matrix=cm, display_labels=["Retained", "Dropout Risk"])
    disp.plot(ax=ax, cmap="Blues", colorbar=False)
    ax.set_title("Stacking Ensemble Confusion Matrix (F1: {:.2f})".format(f1), fontsize=12, pad=12)
    plt.tight_layout()
    plt.savefig(cm_path, dpi=200)
    plt.close()
    print(f"[Evaluation] Saved confusion matrix plot to {cm_path}")

if __name__ == "__main__":
    run_evaluation()
