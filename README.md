# Algorithm Visualizer

Full-stack interactive Algorithm Visualizer built with a **Dark Claymorphism** design system.

## Tech Stack
- **Frontend:** React.js (Vite), Tailwind CSS + custom CSS tokens, Framer Motion, Lucide Icons
- **Backend:** Python FastAPI, SQLAlchemy 2.0, SQLite, Pydantic Settings
- **Containerization:** Docker & Docker Compose

## Quick Start (Docker Compose)
```bash
docker compose up --build
```
- Frontend: http://localhost:5173
- Backend API Docs: http://localhost:8000/docs
- Health Endpoint: http://localhost:8000/api/v1/health

## Local Development
### Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```
