# ChargeWise scooter ML training

This isolated ML workspace does not replace existing trip-planning calculations or modify the website UI.

## Datasets

1. Ather Rizta S telemetry CSV: https://github.com/Naveen-Lara/Ather_Rizta_telemetry_DA. The source README says the telemetry was generated to emulate production-level logs. It is simulated/emulated, not genuine Ather fleet telemetry. Target: Estimated_Range_km.
2. Xiaomi Mi Electric Scooter Pro 2 trip summary: https://github.com/SFIEssential/DualEMobilityData-datasets. The summary contains 30 collected trips, including distance, duration, start/end state of charge, speed, weather, altitude and Wh/km. Target: wh/km. The separate SDV-generated fake-data CSV is excluded from real-trip evaluation.

Important: Xiaomi trips were collected in Ireland, not India. The Ather dataset is scooter-specific but emulated. Neither is a representative Indian real-world scooter fleet dataset.

## Run locally

Windows PowerShell:

    python -m venv .venv
    .venv\Scripts\Activate.ps1
    pip install -r ml/requirements.txt
    python ml/train.py

The script downloads original CSVs into ml/data/raw, creates cleaned CSVs in ml/data/processed, saves scikit-learn pipelines in ml/models, and writes metrics to ml/reports/training_metrics.json.

## Models and evaluation

- Ather: ExtraTrees regression, grouped 80/20 split by Ride_id to reduce same-ride leakage.
- Xiaomi: Random Forest regression, leave-one-trip-out cross-validation. Only 30 measured trips exist, so metrics are exploratory and unstable.
- The Ather target is the source's Estimated_Range_km field, not a separately measured range outcome. It demonstrates fitting a model to that telemetry file, not validated real-world range prediction.

The GitHub Actions workflow downloads the original CSVs, trains both models, and publishes cleaned datasets, model files and metrics as a workflow artifact. Original datasets are not copied into this repository.
