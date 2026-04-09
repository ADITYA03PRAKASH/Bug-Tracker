# Bug Tracker (Premium MERN)

Startup-grade Bug Tracking / Issue Management system inspired by Jira/Linear with a premium UI, micro-interactions, and a Kanban workflow.

## Folder structure

- `backend/`: Express + **MySQL** + JWT (MVC)
- `frontend/`: React + Tailwind + Framer Motion (premium UI/UX)

## Setup

### 1) Backend

1. Create `backend/.env` from `backend/.env.example`
2. Ensure **MySQL** is running locally (or provide hosted MySQL credentials)
3. Install + run:

```bash
cd backend
npm install
npm run dev
```

Backend runs on `http://localhost:5000` and exposes:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/bugs`
- `POST /api/bugs`
- `GET /api/bugs/:id`
- `PATCH /api/bugs/:id`
- `DELETE /api/bugs/:id`
- `POST /api/bugs/:bugId/comments`

### 2) Frontend

1. Create `frontend/.env` from `frontend/.env.example`
2. Install + run:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## Notes

- **Theme**: Dark default, light toggle (CSS variables + Tailwind utilities)
- **UX**: Skeleton loading, toasts, keyboard shortcut **N** for new bug
- **Board**: Drag & drop with `@dnd-kit/*`

## MySQL notes

- Create the database first (optional; Sequelize can create tables, not databases):
  - See `backend/sql/init.sql`
- Put your DB password in `backend/.env` (**never commit it**).

## LocalStorage mode (no backend / no DB)

If DB setup is blocking you, you can run the app **without any backend**:

1. In `frontend/.env` set:
   - `VITE_DATA_MODE=local`
2. Start frontend:

```bash
cd frontend
npm run dev
```

Auth, bugs, and comments will persist in your browser LocalStorage.

