# CampusConnect

A full-stack campus event discovery and registration web application built with **React + TypeScript + Tailwind CSS**, **FastAPI**, and **Supabase**.

## Project Structure

- `frontend/` — React + Vite + Tailwind CSS client app (`Explore Events`, `Event Details`, `My Registrations`, Organizer event creation & attendee roster)
- `backend/` — FastAPI REST API (`GET /api/events`, `POST /api/events`, `PATCH /api/events/{id}/status`, `GET /api/events/{id}`, `POST /api/registrations`, `DELETE /api/registrations/{id}`, `GET /api/me/registrations`, `GET /api/events/{id}/registrations`)
- `database/` — PostgreSQL / Supabase schema and seed data (`schema.sql`)
- `UIdesign/` — Design system specification and reference HTML mockups

## Local Setup

### 1. Database
Run `database/schema.sql` in your Supabase SQL Editor to create the `users`, `events`, and `registrations` tables with sample campus events.

### 2. Backend
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirments.txt
cp .env.example .env  # Add your SUPABASE_URL and SUPABASE_KEY
uvicorn app.main:app --reload
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.
