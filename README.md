# Gym Management System

Full-stack gym management system with a FastAPI backend and React + Tailwind frontend.

## Stack

- Backend: FastAPI, SQLAlchemy, SQLite, JWT auth
- Frontend: React, Vite, Tailwind CSS, Recharts
- Email: SMTP
- QR: Common gym QR leading to secure member check-in page

## Project Structure

- `backend/` FastAPI application
- `frontend/` React application

## Quick Start

Backend:

```powershell
pip install -r backend/requirements.txt
Copy-Item backend/.env.example backend/.env
cd backend
uvicorn app.main:app --reload
```

Frontend:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Seed sample data:

```powershell
cd backend
python -m app.seed
```

Demo accounts created by the seed script:

- Owner: `OWNER001` / `owner123`
- Trainer: `9000000002` / `trainer123`
- Member: `9000000001` / `member123`
