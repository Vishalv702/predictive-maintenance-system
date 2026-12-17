# FastAPI backend

Install: `pip install -r requirements.txt`
Run from the project root: `uvicorn backend.app.main:app --reload`

Endpoints: `GET /health`, `POST /predict`. The API intentionally returns 503 until the production model and metadata exported from Colab are copied into `models/`.
