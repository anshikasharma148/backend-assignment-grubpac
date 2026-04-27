# Content Broadcasting System (Backend)

Node.js (Express) + MongoDB backend for teacher uploads, principal approval, and a **public** teacher-scoped live feed with **per-subject rotation**.

## Tech stack

- Node.js 18+, Express 4
- MongoDB + Mongoose
- JWT auth, bcrypt passwords
- multer (local `uploads/`), Zod validation
- Swagger UI at `/api-docs`
- Rate limiting on public live route (`express-rate-limit`)

## Assumptions / deviations

- **Database:** Assignment text lists PostgreSQL/MySQL; this repo uses **MongoDB** as requested for your build. Relational concepts map to collections (see [architecture-notes.txt](architecture-notes.txt)).
- **Teacher id in public URL:** Use the teacher’s MongoDB `_id` hex string, e.g. `GET /content/live/507f1f77bcf86cd799439011`.
- **Status `uploaded`:** New items enter the principal queue as **`pending`** immediately after upload (simple one-step submit).
- **Deployment / demo video / Postman:** Add your own links before form submission.

## Setup

1. Install [MongoDB](https://www.mongodb.com/docs/manual/installation/) locally or use Atlas and set `MONGODB_URI`.

2. Clone and install:

```bash
cd backend-assignment
cp .env.example .env
# edit .env — set MONGODB_URI and a strong JWT_SECRET
npm install
npm run seed
npm run dev
```

Default server: `http://localhost:3000`

## Scripts

| Command        | Description                    |
| -------------- | ------------------------------ |
| `npm run dev`  | Start with `--watch`           |
| `npm start`    | Production-style start         |
| `npm run seed` | Upsert demo principal + teacher |
| `npm test`     | Unit tests (scheduling)        |

## Seeded users (after `npm run seed`)

- Principal: `principal@school.test` / `password123`
- Teacher: `teacher@school.test` / `password123`

## API overview

### Auth

- `POST /auth/register` — register as **teacher** only (name, email, password)
- `POST /auth/login` — `{ "email", "password" }` → JWT

Use header: `Authorization: Bearer <token>`

### Teacher (JWT + teacher role)

- `POST /content` — `multipart/form-data`  
  Fields: `file` (required), `title`, `subject`, optional `description`, `startTime`, `endTime` (ISO strings), `rotationDurationMinutes` (default 5), `rotationOrder` (default 0).  
  **Without both `startTime` and `endTime`, content never goes live** (even if approved).
- `GET /content/mine` — own uploads with status
- `GET /content/:id` — own content by id

### Principal (JWT + principal role)

- `GET /content/pending` — pending queue
- `GET /content` — query: `status`, `subject`, `uploadedBy`, `page`, `limit`
- `PATCH /content/:id/approve` — approve
- `PATCH /content/:id/reject` — body `{ "reason": "..." }` (required)
- `GET /content/:id` — any content

### Public (no auth)

- `GET /content/live/:teacherId` — optional `?subject=maths`  
  Returns `{ message, data }`. If nothing is live: `message: "No content available"`, `data: null` (HTTP 200).  
  If live: `data.items` is an array of `{ subject, content }` with safe fields only (title, fileUrl, etc.).

## Swagger

Open `http://localhost:3000/api-docs` after starting the server.

## Edge cases (public API)

- No approved content, outside time window, missing schedule, invalid teacher id, non-teacher id, or unknown `subject` filter → **200** with `No content available` and `data: null`.

## Tests

```bash
npm test
```
