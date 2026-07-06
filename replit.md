# CodeInsight AI

An AI-powered coding workspace with user authentication, real-time streaming AI responses, and per-user history/stats, built on Node.js + Express.

## Architecture

- **Backend**: Node.js + Express 5 (port 5000 by default, host 0.0.0.0)
- **Frontend**: Vanilla HTML/CSS/JS SPA (protected, requires auth)
- **AI**: OpenRouter API — 6-model automatic fallback (openai/gpt-oss-120b:free primary)
- **Streaming**: Server-Sent Events (SSE) via `axios` responseType stream
- **Auth**: JWT (30-day tokens), bcryptjs password hashing, SHA-256-hashed reset tokens
- **Database**: PostgreSQL (pg) — users, user_stats, user_history tables
- **Security**: Helmet security headers, rate limiting on auth routes, CORS

## Key Files

| File | Purpose |
|---|---|
| `server.js` | Main server with all API routes, auth, streaming, security middleware |
| `db.js` | PostgreSQL pool, SSL config, and schema initialization |
| `email.js` | Nodemailer email utility (dev fallback: console log) |
| `public/index.html` | Main app SPA |
| `public/script.js` | App logic with auth, DB-backed history/stats, theme |
| `public/style.css` | Styles with dark/light theme CSS variables |
| `public/auth.html` | Login / Signup / Forgot password page |
| `public/auth.js` | Auth page logic |
| `public/auth.css` | Auth page styles |
| `public/reset-password.html` | Password reset page |
| `public/reset.js` | Reset page logic |

## Features

| Feature | Description |
|---|---|
| Auth | Signup, login, JWT auth, forgot/reset password |
| Dark/Light Mode | Toggle persisted per-user in DB + localStorage |
| Dashboard | Per-user stats and recent activity from DB |
| Error Explainer | Real-time streaming AI error explanations |
| Code Analyzer | Complexity, issues & improvements |
| Code Review | Senior-level review (security, perf, architecture) |
| AI Chat | Multi-turn conversational AI |
| History | DB-backed per-user history with filtering & modal |
| Code Translator | Idiomatic code translation between 15+ languages with explanations |
| Interview Coach | Generates 5 targeted interview Q&A from your actual code |
| Job Description Analyzer | Skill-gap analysis and a 30-day prep plan from a pasted job posting |
| Code Simplifier | Rewrites complex code with plain-English explanations for any skill level |
| System Design Practice | Guided system design interview walkthroughs |
| Learning Roadmap | Personalized phase-by-phase learning plan for any topic |

> Note: earlier drafts of this document referenced a few tools ("Bug Bounty
> Challenge", "Code DNA", "Regex Builder", "Test Generator") that were never
> actually wired up in the frontend or backend. They've been removed from
> this list to keep the docs honest; they'd make good follow-up features.

## Auth API Endpoints

- `POST /api/auth/signup` — Create account, returns JWT
- `POST /api/auth/login` — Login, returns JWT
- `GET  /api/auth/me` — Get current user (protected)
- `PUT  /api/auth/theme` — Update theme preference (protected)
- `POST /api/auth/forgot-password` — Send reset email (dev: console log)
- `POST /api/auth/reset-password` — Reset password with token

Auth endpoints are rate-limited (20 requests / 15 min per IP) to reduce brute-force risk.

## Tool API Endpoints (all protected with JWT)

- `POST /api/explain` — Streaming error explanation
- `POST /api/analyze` — Streaming code analysis
- `POST /api/chat` — Streaming multi-turn chat
- `POST /api/review` — Streaming code review
- `POST /api/translate` — Streaming idiomatic code translation
- `POST /api/interview` — Streaming interview Q&A from code
- `POST /api/jobanalyze` — Streaming job description / skill-gap analysis
- `POST /api/simplify` — Streaming code simplification
- `POST /api/sysdesign` — Streaming system design walkthrough
- `POST /api/roadmap` — Streaming learning roadmap
- `GET  /api/stats` — Get user stats
- `POST /api/stats/:type` — Increment stat counter
- `GET  /api/history` — Get history (last 100)
- `POST /api/history` — Save history item
- `DELETE /api/history` — Clear all history
- `DELETE /api/history/:id` — Delete single item
- `GET  /api/health` — Health check (uptime), unauthenticated

## Environment Variables

See `.env.example` for a template.

- `OPENROUTER_API_KEY` — Required. OpenRouter API key (secret)
- `JWT_SECRET` — Required for stable auth across restarts (secret)
- `DATABASE_URL` — PostgreSQL connection string
- `DATABASE_SSL` — Set to `true` if your Postgres provider requires SSL (optional, default `false`)
- `PORT` — Server port (optional, default `5000`)
- `EMAIL_USER` — Gmail address for password resets (optional)
- `EMAIL_PASS` — Gmail App Password (optional)
- `EMAIL_HOST` — SMTP host, default smtp.gmail.com (optional)
- `EMAIL_PORT` — SMTP port, default 587 (optional)

**Never commit a real `.env` file or paste secrets into `.replit`** — both
are covered by `.gitignore`; use your platform's secret manager instead.

## Database Schema

- `users` — id, email, username, password_hash, theme, reset_token (hashed), reset_token_expiry
- `user_stats` — user_id (FK), errors_explained, code_analyses, code_reviews, ai_chats
- `user_history` — id, user_id (FK), type, input_text, output_text, language, created_at

Indexes exist on `users.reset_token` and `user_history(user_id, created_at)` for fast lookups.

## Running

```bash
npm install
cp .env.example .env   # then fill in real values
npm start               # or: node server.js
```

Runs on port 5000 (or `$PORT`) at host `0.0.0.0`.

## Production Notes

- Zero `npm audit` vulnerabilities as of the last dependency update.
- `helmet` adds standard security headers (HSTS, X-Frame-Options, etc.); CSP
  is left disabled because the frontend loads `marked.js`/`highlight.js`
  from public CDNs — tighten this with a proper CSP if you self-host those
  scripts instead.
- `express-rate-limit` throttles the auth endpoints.
- The server shuts down gracefully on `SIGTERM`/`SIGINT`, closing the DB pool.
- The Postgres pool has an `error` listener so a dropped idle connection
  doesn't crash the process.
