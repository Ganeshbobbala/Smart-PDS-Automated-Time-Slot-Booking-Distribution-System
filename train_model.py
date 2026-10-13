import os
import sys
import json
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, accuracy_score

# Ensure utf-8 output on Windows
if sys.platform == 'win32':
    import codecs
    sys.stdout = codecs.getwriter('utf-8')(sys.stdout.buffer, 'strict')
    sys.stderr = codecs.getwriter('utf-8')(sys.stderr.buffer, 'strict')

def train():
    print("=" * 60)
    print("  Smart PDS: Machine Learning Model Training Pipeline")
    print("=" * 60)

    # 1. Load Dataset
    dataset_path = os.path.join("dataset", "master_pds_dataset.csv")
    if not os.path.exists(dataset_path):
        raise FileNotFoundError(f"Master dataset not found at {dataset_path}")

    print(f"\n[+] Loading master dataset from: {dataset_path}")
    df = pd.read_csv(dataset_path)
    print(f"    Total records: {len(df)}")
    print(f"    States included: {df['state'].unique().tolist()}")
    print(f"    Card types: {df['card_type'].unique().tolist()}")

    # 2. Feature Engineering & Preprocessing
    df['monthly_income'] = (df['annual_family_income_inr'] / 12.0).round()
    df['family_members'] = df['family_size']
    df['rice_quota_kg'] = df['rice_kg']
    df['wheat_quota_kg'] = df['wheat_kg']
    df['sugar_quota_kg'] = df['sugar_kg']
    df['status'] = df['card_status']

    feature_cols = [
        'district',
        'family_members',
        'monthly_income',
        'rice_quota_kg',
        'wheat_quota_kg',
        'sugar_quota_kg',
        'gas_connection',
        'status'
    ]

    print(f"\n[+] Selected features: {feature_cols}")

    # 3. Fit Label Encoders
    all_districts = sorted(df['district'].unique().tolist())
    gas_classes = ['No', 'Yes']
    status_classes = ['Active', 'Inactive']
    card_classes = sorted(df['card_type'].unique().tolist())

    le_district = LabelEncoder().fit(all_districts)
    le_gas = LabelEncoder().fit(gas_classes)
    le_status = LabelEncoder().fit(status_classes)
    le_card = LabelEncoder().fit(card_classes)

    print(f"    District classes ({len(all_districts)}): {all_districts[:5]} ... {all_districts[-5:]}")
    print(f"    Gas classes: {le_gas.classes_.tolist()}")
    print(f"    Status classes: {le_status.classes_.tolist()}")
    print(f"    Target card classes: {le_card.classes_.tolist()}")

    # Prepare Training Matrix
    X = df[feature_cols].copy()
    X['district'] = le_district.transform(X['district'])
    X['gas_connection'] = le_gas.transform(X['gas_connection'])
    X['status'] = le_status.transform(X['status'])
    y = le_card.transform(df['card_type'])

    # 4. Train/Test Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )
    print(f"\n[+] Split: Train={len(X_train)} samples, Test={len(X_test)} samples")

    # 5. Train Model
    print("\n[+] Training RandomForestClassifier (150 trees, balanced weights)...")
    clf = RandomForestClassifier(
        n_estimators=150,
        max_depth=12,
        min_samples_split=4,
        min_samples_leaf=2,
        class_weight="balanced",
        random_state=42
    )
    clf.fit(X_train, y_train)

    # 6. Evaluation
    y_pred = clf.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    report_dict = classification_report(y_test, y_pred, target_names=le_card.classes_, output_dict=True)
    report_str = classification_report(y_test, y_pred, target_names=le_card.classes_)
    
    print(f"\n[+] Model Evaluation Result:")
    print(f"    Overall Accuracy: {acc * 100:.2f}%\n")
    print(report_str)

    # Feature Importance
    importances = dict(zip(feature_cols, clf.feature_importances_.round(4).tolist()))
    print("[+] Feature Importances:")
    for f, imp in sorted(importances.items(), key=lambda x: x[1], reverse=True):
        print(f"    - {f:18}: {imp:.4f}")

    # 7. Save Models and Encoders
    print("\n[+] Saving model artifacts to root directory...")
    joblib.dump(clf, "ration_model.pkl")
    joblib.dump(le_district, "le_district.pkl")
    joblib.dump(le_gas, "le_gas.pkl")
    joblib.dump(le_status, "le_status.pkl")
    joblib.dump(le_card, "le_card.pkl")
    print("    * Saved ration_model.pkl")
    print("    * Saved le_district.pkl")
    print("    * Saved le_gas.pkl")
    print("    * Saved le_status.pkl")
    print("    * Saved le_card.pkl")

    # Save metrics JSON for tracking
    metrics_path = os.path.join("dataset", "model_metrics.json")
    metrics_data = {
        "accuracy": float(round(acc, 4)),
        "samples_total": len(df),
        "features": feature_cols,
        "feature_importances": importances,
        "districts_count": len(all_districts),
        "target_classes": card_classes,
        "classification_report": report_dict
    }
    with open(metrics_path, "w", encoding="utf-8") as f:
        json.dump(metrics_data, f, indent=2)
    print(f"    * Saved metrics report to {metrics_path}")

    print("\n[SUCCESS] ML Model Development & Training Complete!")

if __name__ == "__main__":
    train()

