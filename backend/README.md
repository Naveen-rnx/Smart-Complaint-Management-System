# Smart Complaint Backend

Express API with MongoDB complaint storage, secure auth, complaint tracking, rule-based fallback classification, and OpenRouter AI categorization.

## Local Setup

```bash
npm install
cp .env.example .env
npm run dev
```

If `MONGO_URI` is empty or MongoDB is unavailable, the API uses demo in-memory complaint storage.

## Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/complaints`
- `GET /api/complaints`
- `GET /api/complaints/track/:trackingId`
- `PATCH /api/complaints/:trackingId/status`
- `POST /api/ai/classify`

## Render Deployment

- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`
- Environment Variables: `MONGO_URI`, `FRONTEND_URL`, `JWT_SECRET`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`
