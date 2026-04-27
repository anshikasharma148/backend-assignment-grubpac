# Content Broadcasting System (Backend)

Node.js (Express) + **MySQL** backend for teacher uploads, principal approval, and a **public** teacher-scoped live feed with **per-subject rotation**.

## Tech stack

- Node.js 18+, Express 4
- **MySQL 8+** + Sequelize 6 (`mysql2` driver)
- JWT auth, bcrypt passwords
- multer (local `uploads/`), Zod validation
- Swagger UI at `/api-docs`
- Rate limiting on public live route (`express-rate-limit`)

## Assumptions / deviations

- **Schema:** On startup the app runs `sequelize.sync()` so tables are created automatically (fine for dev/demo). For production, replace with explicit migrations.
- **Teacher id in public URL:** Use the teacher’s numeric user id, e.g. `GET /content/live/2`.
- **Status `uploaded`:** New items enter the principal queue as **`pending`** immediately after upload (simple one-step submit).
- **Deployment / demo video / Postman:** Add your own links before form submission.

## Setup

1. Install [MySQL 8](https://dev.mysql.com/doc/refman/8.0/en/installing.html) locally (or a hosted instance) and create an empty database, e.g. `content_broadcast`.

2. Clone and install:

```bash
cd backend-assignment-grubpac
cp .env.example .env
# edit .env — set DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, JWT_SECRET
npm install
npm run seed
npm run dev
```

Default server: `http://localhost:3000` (or your `PORT` in `.env`).

### Deploy on Render (or any PaaS)

The Web Service **does not include MySQL**. `DB_HOST=127.0.0.1` only works on your own machine. Create a **hosted MySQL** (PlanetScale, Aiven, Railway, etc.), then in Render **Environment** set:

`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, and `NODE_ENV=production`.

If the provider requires TLS, set `DB_SSL=true` (and `DB_SSL_REJECT_UNAUTHORIZED=false` only if their docs say to).

After the first successful deploy, run **`npm run seed`** once against that database (e.g. Render **Shell** with the same env, or from your PC with production `DB_*`) so demo users exist.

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
- `GET /content/:id` — own content by id (numeric id)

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

Open `http://localhost:<PORT>/api-docs` after starting the server.

## Edge cases (public API)

- No approved content, outside time window, missing schedule, invalid teacher id, non-teacher id, or unknown `subject` filter → **200** with `No content available` and `data: null`.

## Tests

```bash
npm test
```
