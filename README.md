# Predictive Maintenance System

A machine-learning application that estimates the risk of machine failure from operating conditions. The project combines an end-to-end ML experimentation workflow with a FastAPI inference service and a React dashboard.

## Project Overview

Unexpected machine failures can lead to production downtime and maintenance costs. This project uses the **AI4I 2020 Predictive Maintenance dataset** to build a binary classification model that estimates whether a machine is likely to fail based on its sensor and operating measurements.

The trained model is exposed through a REST API and can be queried through a web-based dashboard.

## Key Features

- Exploratory data analysis and data-quality checks.
- Feature engineering for temperature difference and mechanical power.
- Comparison of eight model and class-imbalance experiment configurations.
- Validation-based model selection and decision-threshold tuning.
- Held-out test-set evaluation.
- Production pipeline retraining on the combined training and validation partitions.
- FastAPI endpoint for machine-failure predictions.
- React + Vite dashboard for entering machine conditions and viewing prediction results.

## Technology Stack

| Area | Technologies |
|---|---|
| Machine learning | Python, Pandas, NumPy, Scikit-learn, Imbalanced-learn |
| Model persistence | Joblib |
| Backend | FastAPI, Pydantic, Uvicorn |
| Frontend | React, Vite, JavaScript, CSS |
| Dataset | AI4I 2020 Predictive Maintenance Dataset |

## Model Development

The target variable is `Machine failure`. The failure class is a small minority of the dataset, so the experiments compare baseline models and multiple class-imbalance handling strategies.

### Feature engineering

Two derived features are included:

- **Temperature Difference** = Process temperature − Air temperature
- **Power [W]** = \(2\pi \times RPM \times Torque / 60\)

The failure-mode indicator columns (`TWF`, `HDF`, `PWF`, `OSF`, `RNF`) are excluded from model inputs to prevent target leakage. Identifier columns are also excluded.

### Model selection and evaluation

Eight experiment configurations were compared. The baseline Random Forest was selected using validation performance. The decision threshold was selected on the validation set and fixed at **0.27** before final test evaluation.

The held-out test results for the experimental champion were:

| Metric | Test result |
|---|---:|
| Precision | 87.50% |
| Recall | 82.35% |
| F1-score | 84.85% |
| ROC-AUC | 96.57% |
| PR-AUC | 88.16% |
| Accuracy | 99.00% |

**Evaluation note:** These metrics describe the experimental champion evaluated on the untouched test partition. The production pipeline was subsequently refitted using the combined training and validation partitions (8,000 records). The reported test metrics should not be presented as a new evaluation of that refitted production artifact.

## Application Architecture

```text
React + Vite dashboard
        |
        | POST /predict
        v
FastAPI backend
        |
        | feature engineering + inference
        v
Persisted Random Forest pipeline
        |
        v
Prediction, failure probability, threshold, message
```

## Repository Structure

```text
Predictive-Maintenance/
├── backend/
│   ├── app/
│   │   ├── services/
│   │   ├── main.py
│   │   ├── predictor.py
│   │   └── schemas.py
│   └── requirements.txt
├── data/
│   ├── raw/
│   │   └── ai4i2020.csv
│   └── README.md
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
├── models/
│   ├── predictive_maintenance_production.joblib
│   └── production_metadata.json
├── notebooks/
│   └── Predictive_Maintenance_Colab_Experiments.ipynb
├── .gitignore
├── README.md
└── notes.txt
```

## Getting Started

### Prerequisites

- Python 3.10 or a compatible Python version supported by the pinned ML dependencies.
- Node.js LTS and npm.
- Git (optional, for cloning the repository).

### 1. Clone the repository

```bash
git clone https://github.com/VishalV702/predictive-maintenance-system.git
cd predictive-maintenance-system
```

### 2. Set up the backend

Create and activate a virtual environment from the project root.

**Windows PowerShell:**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r backend/requirements.txt
```

**macOS / Linux:**

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
```

Start the API from the project root:

```bash
uvicorn backend.app.main:app --reload
```

API documentation: http://127.0.0.1:8000/docs

Health endpoint: http://127.0.0.1:8000/health

### 3. Set up the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL shown in the terminal (usually http://localhost:5173).

## API Usage

### `POST /predict`

Example request:

```json
{
  "machine_type": "M",
  "air_temperature": 300.0,
  "process_temperature": 310.0,
  "rotational_speed": 1500,
  "torque": 40.0,
  "tool_wear": 100
}
```

The response contains:

- `prediction`: `Normal` or `Failure` according to the configured decision threshold.
- `failure_probability`: model-estimated probability for the failure class.
- `threshold`: decision threshold loaded from production metadata.
- `message`: human-readable prediction summary.

## Model Artifact

The backend expects these files in the repository's `models/` directory:

- `predictive_maintenance_production.joblib`
- `production_metadata.json`

The model was serialized with Joblib and must be loaded with a compatible Scikit-learn environment. The backend dependency versions should be kept aligned with the versions used to export the model. If the model artifact is distributed separately rather than committed to Git, download it into `models/` before starting the API.

## Limitations

- The model is trained and evaluated on the AI4I 2020 synthetic dataset; performance on real industrial equipment may differ.
- A predicted failure probability is a model estimate, not a guarantee that a machine will fail.
- The configured threshold is a decision rule selected on validation data and may need recalibration for a different operating environment.
- Inputs outside the dataset's operating ranges may produce unreliable predictions. Input-range validation should be considered before operational use.
- This project is a portfolio and demonstration application, not a certified industrial safety or maintenance system.

## Future Improvements

- Add robust input-range and cross-field validation.
- Add automated API and frontend tests.
- Add model monitoring and prediction logging.
- Add explainability using feature-attribution methods.
- Deploy the API and frontend with environment-specific configuration.

## Acknowledgements

Dataset: **AI4I 2020 Predictive Maintenance Dataset**, available through the UCI Machine Learning Repository.
