# Smart Project Management System

A full-stack project management application built with React, Vite, Express, and MongoDB.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- MongoDB (local or MongoDB Atlas)

## Run the app

Start the backend in one terminal:

```powershell
cd backend
npm install
npm run dev
```

Start the frontend in a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite. The Vite development server proxies `/api`
requests to the hosted backend at
`https://smart-project-management-system-kbx7.onrender.com`. The Vercel
configuration proxies `/api` to the same hosted backend, so production requests
remain same-origin and avoid CORS preflight errors. Set `VITE_API_URL` to
override the API base URL.

The backend CORS allowlist includes both the hosted frontend origin and the
Vercel frontend origin.
Register or sign in to load your projects, tasks, team members, notifications,
and live reports from MongoDB. The API health check is available at
`https://smart-project-management-system-kbx7.onrender.com/api/health`.

For the backend, install and start MongoDB, then configure its environment:

```powershell
cd backend
Copy-Item .env.example .env
```

Set `MONGO_URI` to your MongoDB connection string and replace `JWT_SECRET` with a
private random value of at least 16 characters in `backend/.env`.

## API overview

- `GET /api/health`
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET`, `POST /api/projects`; `GET`, `PATCH`, `DELETE /api/projects/:projectId`
- `GET`, `POST /api/tasks`; `GET`, `PATCH`, `DELETE /api/tasks/:taskId`
- `GET`, `POST /api/team`; `PATCH`, `DELETE /api/team/:memberId`
- `GET /api/reports/summary`, `GET /api/reports/notifications`

Protected routes require `Authorization: Bearer <token>`. The frontend stores the
login token, syncs views via React Router (`/dashboard`, `/projects`, `/tasks`,
`/team`, `/reports`), and keeps projects, tasks, team assignments, alerts, and
analytics synchronized with MongoDB.
