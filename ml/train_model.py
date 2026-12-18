#!/usr/bin/env python3
"""Train and evaluate the ChargeWise Random Forest range-regression prototype.

The supplied dataset contains synthetic riding scenarios and synthetic target
labels. Results must not be interpreted as real-world scooter-range accuracy.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import sklearn
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder


TARGET = "estimated_remaining_range_km"

NUMERIC_FEATURES = [
    "battery_capacity_kwh",
    "idc_range_km",
    "top_speed_kmph",
    "average_speed_kmph",
    "ambient_temperature_c",
    "passengers",
    "battery_age_years",
    "tyre_pressure_deviation_psi",
    "state_of_charge_pct",
]

CATEGORICAL_FEATURES = [
    "city_scenario",
    "brand",
    "scooter_model",
    "variant",
    "traffic_condition",
    "terrain_type",
    "riding_mode",
]

REQUIRED_COLUMNS = NUMERIC_FEATURES + CATEGORICAL_FEATURES + [TARGET]


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--data",
        type=Path,
        default=Path("data/ChargeWise_India_Electric_Scooter_Dataset.csv"),
        help="Path to the ChargeWise scooter dataset CSV.",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=Path("artifacts"),
        help="Directory for the trained model and metrics JSON.",
    )
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--trees", type=int, default=160)
    return parser.parse_args()


def main() -> None:
    args = parse_args()

    if not args.data.is_file():
        raise FileNotFoundError(
            f"Dataset not found: {args.data}. Download the CSV and pass its path "
            "using --data."
        )
    if args.trees < 1:
        raise ValueError("--trees must be at least 1.")

    frame = pd.read_csv(args.data)
    missing_columns = sorted(set(REQUIRED_COLUMNS) - set(frame.columns))
    if missing_columns:
        raise ValueError(f"Dataset is missing required columns: {missing_columns}")
    if frame[TARGET].isna().any():
        raise ValueError(f"Target column {TARGET!r} contains missing values.")
    if frame.empty:
        raise ValueError("Dataset is empty.")

    feature_columns = NUMERIC_FEATURES + CATEGORICAL_FEATURES
    X = frame[feature_columns].copy()
    y = frame[TARGET].astype(float)

    # Numeric values are passed through unchanged. Categorical values are
    # one-hot encoded; unseen categories are safely ignored at prediction time.
    preprocessing = ColumnTransformer(
        transformers=[
            (
                "categorical",
                OneHotEncoder(handle_unknown="ignore"),
                CATEGORICAL_FEATURES,
            ),
            ("numeric", "passthrough", NUMERIC_FEATURES),
        ]
    )

    pipeline = Pipeline(
        steps=[
            ("preprocessing", preprocessing),
            (
                "regressor",
                RandomForestRegressor(
                    n_estimators=args.trees,
                    random_state=args.seed,
                    n_jobs=-1,
                ),
            ),
        ]
    )

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=args.seed,
    )
    pipeline.fit(X_train, y_train)
    predictions = pipeline.predict(X_test)

    metrics = {
        "model": "RandomForestRegressor",
        "n_estimators": args.trees,
        "random_state": args.seed,
        "test_size": 0.20,
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "dataset_rows": int(len(frame)),
        "dataset_columns": int(len(frame.columns)),
        "unique_brands": int(frame["brand"].nunique()),
        "unique_scooter_models": int(frame["scooter_model"].nunique()),
        "missing_values_total": int(frame.isna().sum().sum()),
        "duplicate_rows": int(frame.duplicated().sum()),
        "target": TARGET,
        "target_units": "km",
        "r2": float(r2_score(y_test, predictions)),
        "mae_km": float(mean_absolute_error(y_test, predictions)),
        "rmse_km": float(np.sqrt(mean_squared_error(y_test, predictions))),
        "numeric_features": NUMERIC_FEATURES,
        "categorical_features": CATEGORICAL_FEATURES,
        "pandas_version": pd.__version__,
        "scikit_learn_version": sklearn.__version__,
        "synthetic_data_notice": (
            "Riding scenarios and target labels are synthetic. These metrics "
            "are not validated real-world scooter-range performance."
        ),
    }

    args.output_dir.mkdir(parents=True, exist_ok=True)
    model_path = args.output_dir / "chargewise_random_forest.joblib"
    metrics_path = args.output_dir / "model_metrics.json"

    joblib.dump(pipeline, model_path)
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n", encoding="utf-8")

    print("ChargeWise Random Forest evaluation")
    print(f"Rows: {len(frame)} | train: {len(X_train)} | test: {len(X_test)}")
    print(f"R2:   {metrics['r2']:.4f}")
    print(f"MAE:  {metrics['mae_km']:.2f} km")
    print(f"RMSE: {metrics['rmse_km']:.2f} km")
    print(f"Saved model:   {model_path}")
    print(f"Saved metrics: {metrics_path}")
    print("\nLIMITATION: evaluation targets are synthetic, not measured ride data.")


if __name__ == "__main__":
    main()
