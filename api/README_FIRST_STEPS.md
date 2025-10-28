# VisitorOS API — First Steps Starter

This starter is pre-wired for Windows + PowerShell, with a **flattened** folder layout and Alembic that auto-loads `.env`.

## What you need installed
- Docker Desktop (WSL2 updated), signed in to Docker Hub
- Python 3.11+
- VS Code
- (Later) SendGrid API key

## How to run (PowerShell)

```powershell
# Open a terminal in this folder (where the 'api' folder is visible)
cd api

# 1) Create a virtual environment and install deps
python -m venv .venv
. .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# 2) Create your .env
copy .env.sample .env
# then open .env and set JWT_SECRET, SENDGRID_API_KEY, EMAIL_FROM as needed

# 3) Start Postgres
docker compose up -d

# 4) Initialize DB schema
alembic upgrade head

# 5) Seed your first Safety Admin
python .\seed_admin.py

# 6) Run the API
uvicorn app.main:app --reload --port 8000
# Test: http://localhost:8000/api/health
```

> If `alembic` fails to load `.env`, ensure you're in `api/` **and** your venv is active. The loader is already wired in `alembic/env.py`.

## Next steps
- I will provide endpoints for login/JWT, and the **Create Invite** flow (SendGrid + QR) next.
