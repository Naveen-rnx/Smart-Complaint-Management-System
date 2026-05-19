# AI-Based Smart Complaint Management System

MERN-style full-stack app for online complaint registration, secure login, complaint tracking, AI-assisted complaint categorization, automated responses, and department recommendation.

## Folders

- `backend`: Express, MongoDB, authentication, complaint APIs, OpenRouter AI integration
- `frontend`: React + Vite dashboard for login, complaint registration, tracking, and AI analysis

## Run Locally

Backend:

```bash
cd backend
npm install
npm.cmd run dev
```

Frontend:

```bash
cd frontend
npm install
npm.cmd run dev
```

Open the frontend at `http://localhost:5173`.

## API Summary

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/complaints`
- `GET /api/complaints`
- `GET /api/complaints/track/:trackingId`
- `PATCH /api/complaints/:trackingId/status`
- `POST /api/ai/classify`

## Render Deployment

Deploy backend first as a Render Web Service:

- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`
- Add env vars from `backend/.env.example`
- Test after deploy: `https://your-backend.onrender.com/health`

Deploy frontend second as a Render Static Site:

- Root Directory: `frontend`
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`
- Add `VITE_API_URL` as your Render backend URL

After the frontend URL is available, update backend `FRONTEND_URL` on Render to that frontend URL.
