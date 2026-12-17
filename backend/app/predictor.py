
from pathlib import Path
import json
import joblib
import pandas as pd


# Project paths
ROOT = Path(__file__).resolve().parents[2]

MODEL_PATH = ROOT / "models" / "predictive_maintenance_production.joblib"
METADATA_PATH = ROOT / "models" / "production_metadata.json"


# Cached artifacts
_model = None
_metadata = None


def artifacts_exist():
    """Check whether both production artifacts are available."""
    return MODEL_PATH.is_file() and METADATA_PATH.is_file()


def load_artifacts():
    """Load the production model and metadata."""
    global _model, _metadata

    if not artifacts_exist():
        raise FileNotFoundError(
            "Production model not found. Export the retrained model "
            "and metadata from Colab into the models/ folder."
        )

    _model = joblib.load(MODEL_PATH)
    _metadata = json.loads(METADATA_PATH.read_text(encoding="utf-8"))

    return _model, _metadata


def predict(payload):
    """Generate a machine failure prediction."""
    global _model, _metadata

    # Load artifacts only once
    if _model is None or _metadata is None:
        load_artifacts()

    # Feature engineering
    temp_diff = payload.process_temperature - payload.air_temperature

    power = (
        2 * 3.141592653589793
        * payload.rotational_speed
        * payload.torque
    ) / 60

    # Prepare model input
    row = pd.DataFrame([{
        "Type": payload.machine_type,
        "Air temperature [K]": payload.air_temperature,
        "Process temperature [K]": payload.process_temperature,
        "Rotational speed [rpm]": payload.rotational_speed,
        "Torque [Nm]": payload.torque,
        "Tool wear [min]": payload.tool_wear,
        "Temperature Difference": temp_diff,
        "Power [W]": power,
    }])

    # Predict failure probability
    probability = float(_model.predict_proba(row)[0, 1])

    # Apply validation-selected threshold
    threshold = float(_metadata.get("threshold", 0.27))

    failed = probability >= threshold

    return {
        "prediction": "Failure" if failed else "Normal",
        "failure_probability": probability,
        "threshold": threshold,
        "message": (
            "Potential failure risk detected. Inspect the machine."
            if failed
            else "No failure risk detected at the configured threshold."
        ),
    }
