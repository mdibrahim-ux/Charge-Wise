from __future__ import annotations
import json
from pathlib import Path
from typing import Any
import joblib
import numpy as np
import pandas as pd
import requests
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import ExtraTreesRegressor, RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import GroupShuffleSplit, LeaveOneOut, cross_val_predict
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

ROOT = Path(__file__).resolve().parent
RAW, PROCESSED, MODELS, REPORTS = [ROOT / p for p in ("data/raw", "data/processed", "models", "reports")]
SOURCES = {
    "ather": "https://raw.githubusercontent.com/Naveen-Lara/Ather_Rizta_telemetry_DA/main/AtherRizta_s_telemetry.csv",
    "xiaomi": "https://raw.githubusercontent.com/SFIEssential/DualEMobilityData-datasets/main/datasets/e-scooter/data_summary.csv",
}
for folder in (RAW, PROCESSED, MODELS, REPORTS):
    folder.mkdir(parents=True, exist_ok=True)

def download(name: str, url: str) -> Path:
    path = RAW / f"{name}.csv"
    if not path.exists() or path.stat().st_size == 0:
        response = requests.get(url, timeout=120)
        response.raise_for_status()
        path.write_bytes(response.content)
    return path

def pipeline(numeric: list[str], categorical: list[str], estimator: Any) -> Pipeline:
    prep = ColumnTransformer([
        ("num", Pipeline([("impute", SimpleImputer(strategy="median")), ("scale", StandardScaler())]), numeric),
        ("cat", Pipeline([("impute", SimpleImputer(strategy="most_frequent")), ("encode", OneHotEncoder(handle_unknown="ignore"))]), categorical),
    ])
    return Pipeline([("prep", prep), ("model", estimator)])

def prepare_ather(path: Path):
    df = pd.read_csv(path)
    numeric = ["Front_PSI", "Rear_PSI", "Motor_Current", "Motor_Temp", "Battery_Voltage", "Discharge_Current", "Battery_Temp", "Speed", "Estimated_SOC", "Acceleration", "Efficiency"]
    categorical = ["Ride_Mode", "Regen_Triggered"]
    target = "Estimated_Range_km"
    required = numeric + categorical + [target, "Ride_id"]
    missing = [c for c in required if c not in df.columns]
    if missing:
        raise ValueError(f"Ather file missing columns: {missing}")
    df = df[required].copy()
    for c in numeric + [target]:
        df[c] = pd.to_numeric(df[c], errors="coerce")
    df = df.replace([np.inf, -np.inf], np.nan).dropna(subset=[target, "Ride_id"])
    df = df[df[target].between(0, 200)]
    df["Ride_Mode"] = df["Ride_Mode"].fillna("Unknown").astype(str)
    df["Regen_Triggered"] = df["Regen_Triggered"].fillna(False).astype(str)
    df.to_csv(PROCESSED / "ather_rizta_cleaned.csv", index=False)
    return df, numeric, categorical, target

def train_ather(path: Path):
    df, numeric, categorical, target = prepare_ather(path)
    features = numeric + categorical
    groups = df["Ride_id"].astype(str)
    split = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=42)
    train_idx, test_idx = next(split.split(df[features], df[target], groups))
    model = pipeline(numeric, categorical, ExtraTreesRegressor(n_estimators=250, min_samples_leaf=2, random_state=42, n_jobs=-1))
    model.fit(df.iloc[train_idx][features], df.iloc[train_idx][target])
    pred = model.predict(df.iloc[test_idx][features])
    metrics = {
        "dataset": "Ather Rizta S telemetry (emulated/simulated)",
        "rows": int(len(df)), "ride_groups": int(groups.nunique()), "target": target,
        "split": "80/20 grouped by Ride_id",
        "mae_km": round(float(mean_absolute_error(df.iloc[test_idx][target], pred)), 4),
        "rmse_km": round(float(np.sqrt(mean_squared_error(df.iloc[test_idx][target], pred))), 4),
        "r2": round(float(r2_score(df.iloc[test_idx][target], pred)), 4) if len(test_idx) > 1 else None,
        "warning": "Source author describes this telemetry as generated/emulated. Not validated real-world Ather performance."
    }
    joblib.dump({"model": model, "features": features, "target": target, "metadata": metrics}, MODELS / "ather_rizta_range.joblib")
    return metrics

def prepare_xiaomi(path: Path):
    df = pd.read_csv(path).dropna(how="all").copy()
    df.columns = [c.strip() for c in df.columns]
    numeric = ["duration(s)", "distance (km)", "starting_soc", "ending_soc", "average_speed (km/h)", "altitude_difference (m)", "wind_speed (m/s)", "slope"]
    categorical = ["weather", "weight_range (kg)"]
    target = "wh/km"
    required = numeric + categorical + [target]
    missing = [c for c in required if c not in df.columns]
    if missing:
        raise ValueError(f"Xiaomi summary missing columns: {missing}")
    for c in numeric + [target]:
        df[c] = pd.to_numeric(df[c], errors="coerce")
    df = df.replace([np.inf, -np.inf], np.nan).dropna(subset=[target, "distance (km)"])
    df = df[(df["distance (km)"] > 0) & df[target].between(0, 250)]
    for c in categorical:
        df[c] = df[c].fillna("Unknown").astype(str)
    df.to_csv(PROCESSED / "xiaomi_escooter_trip_summary_cleaned.csv", index=False)
    return df, numeric, categorical, target

def train_xiaomi(path: Path):
    df, numeric, categorical, target = prepare_xiaomi(path)
    features = numeric + categorical
    model = pipeline(numeric, categorical, RandomForestRegressor(n_estimators=250, random_state=42))
    oof = cross_val_predict(model, df[features], df[target], cv=LeaveOneOut())
    model.fit(df[features], df[target])
    metrics = {
        "dataset": "Xiaomi Mi Electric Scooter Pro 2 real trip summaries",
        "rows": int(len(df)), "target": target, "evaluation": "Leave-one-trip-out cross-validation",
        "mae_wh_per_km": round(float(mean_absolute_error(df[target], oof)), 4),
        "rmse_wh_per_km": round(float(np.sqrt(mean_squared_error(df[target], oof))), 4),
        "r2": round(float(r2_score(df[target], oof)), 4) if len(df) > 1 else None,
        "warning": "Only 30 collected trips are available; metrics are exploratory and not representative of Indian scooters."
    }
    joblib.dump({"model": model, "features": features, "target": target, "metadata": metrics}, MODELS / "xiaomi_trip_energy.joblib")
    return metrics

def main():
    ather = download("ather_rizta_telemetry_source", SOURCES["ather"])
    xiaomi = download("xiaomi_escooter_trip_summary_source", SOURCES["xiaomi"])
    result = {
        "generated_utc": pd.Timestamp.now(tz="UTC").isoformat(),
        "models": [train_ather(ather), train_xiaomi(xiaomi)],
        "provenance": {
            "ather_source": SOURCES["ather"], "xiaomi_source": SOURCES["xiaomi"],
            "note": "Ather file is emulated telemetry. Xiaomi summary contains 30 collected trips; the SDV-generated fake-data CSV is excluded."
        }
    }
    (REPORTS / "training_metrics.json").write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(json.dumps(result, indent=2))

if __name__ == "__main__":
    main()
