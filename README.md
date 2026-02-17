# AI Career Navigator

AI Career Navigator is a full-stack app that:

- uploads and parses resumes (PDF)
- calculates readiness/ATS-style scoring and skill gaps
- generates a personalized career roadmap
- includes a community/trending skills section

The repo contains:

- **Backend**: FastAPI (`backend/`)
- **Frontend**: Next.js (Pages Router) + Tailwind (`frontend/`)

## Project structure

```
ai-career-navigator/
  backend/
    main.py
    database.py
    modules/
    database/
    requirements.txt
    .env
  frontend/
    src/
      pages/
      components/
      contexts/
    package.json
    .env.local
  README.md
```

## Tech stack

### Backend

- FastAPI
- Supabase (Postgres)
- Google Gemini (`google-generativeai`)

### Frontend

- Next.js 14
- React 18 + TypeScript
- Tailwind CSS
- Axios

## Local development

### Prerequisites

- Python 3.9+ recommended
- Node.js 18+

### 1) Backend setup (FastAPI)

1. Create and activate a virtual environment.

2. Install dependencies:

   ```bash
   pip install -r backend/requirements.txt
   ```

3. Create `backend/.env` (this repo already contains `backend/.env` locally; ensure it has the right values for your machine).

   Required variables (commonly used in this project):

   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` (optional)
   - `SUPABASE_URL`
   - `SUPABASE_KEY`
   - `SUPABASE_SERVICE_KEY` (optional, only if needed)

4. Run the API server:

   ```bash
   uvicorn backend.main:app --reload --port 8000
   ```

Backend will be available at:

- `http://localhost:8000`

### 2) Frontend setup (Next.js)

1. Install dependencies:

   ```bash
   npm --prefix frontend install
   ```

2. Ensure `frontend/.env.local` exists and contains:

- `NEXT_PUBLIC_API_URL=http://localhost:8000`

3. Run the dev server:

   ```bash
   npm --prefix frontend run dev
   ```

Frontend will be available at:

- `http://localhost:3000`

## API endpoints (backend)

These are implemented in `backend/main.py`:

- `GET /`
- `GET /health`
- `GET /test-gemini`
- `GET /test-db`
- `POST /auth/google`
- `POST /register`
- `POST /login`
- `POST /upload-resume/{user_id}`
- `GET /resume/latest/{user_id}`
- `POST /analyze-career/{user_id}`
- `GET /job-roles`
- `GET /job-roles/search`
- `GET /job-roles/categories`
- `GET /job-roles/category/{category}`
- `GET /community/trending-skills`
- `GET /community/active-learning`
- `GET /community/popular-roles`
- `GET /profile/{user_id}`
- `POST /profile/{user_id}`
- `GET /profile/{user_id}/progress`

## Notes

- Resume upload currently expects **PDF**.
- If the frontend can’t call the backend, check CORS settings in `backend/main.py`.
