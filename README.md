# Lookout

Fullstack project scaffolded using the **MMOGO Stack**.

## Stack

- **Backend (`backend/`)**: Python 3.12+, FastAPI, Pydantic v2, SQLAlchemy 2.0 (async), Alembic, PostgreSQL (Supabase), `uv`, `pytest`
- **Frontend (`frontend/`)**: Next.js (App Router), TypeScript (strict), TailwindCSS, shadcn/ui, Zustand, Zod, Vitest

## Getting Started

### Backend

```bash
cd backend
cp .env.example .env
uv sync
uv run uvicorn app.main:app --reload
```

Run backend tests:

```bash
cd backend
uv run pytest
```

### Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Run frontend tests:

```bash
cd frontend
npm test
```
