# Smart Project Management System

A responsive React and Vite dashboard shell for organizing project tasks.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- MongoDB, if you later enable the backend API

## Run the frontend

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## Run the backend

Install and start MongoDB, then configure the backend environment:

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run dev
```

Set `MONGO_URI` to your MongoDB connection string and replace `JWT_SECRET` with a
private random value of at least 16 characters in `backend/.env`. The API listens
on port `5000` by default; `GET /api/health` reports whether it is available.

## API overview

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET`, `POST /api/projects`; `GET`, `PATCH`, `DELETE /api/projects/:projectId`
- `GET`, `POST /api/tasks`; `GET`, `PATCH`, `DELETE /api/tasks/:taskId`

Project and task routes require `Authorization: Bearer <token>`. Tasks belong to
a project and support `Pending`, `In Progress`, or `Completed` status and `Low`,
`Medium`, or `High` priority. The frontend dashboard still uses sample tasks;
it does not yet call these API routes.
