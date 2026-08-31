# Financcfy Backend

REST API backend for [Financcfy](../README.md) (the Next.js frontend one level up). Implements the stack below and mirrors every domain entity already built in the frontend's mock data.

| Layer | Choice |
|---|---|
| Backend | Next.js 16 (Route Handlers) + TypeScript |
| Database | MySQL 8.x |
| ORM | Prisma |
| Cache | Redis |
| Authentication | JWT + HTTP-only cookie (access + refresh, with server-side revocation) |
| Password hashing | Argon2id (bcrypt-swappable, see `src/lib/password.ts`) |
| API | REST |
| Validation | Zod |
| File storage | Local disk or any S3-compatible store (swap via one env var) |
| Email | SMTP (nodemailer) |
| SMS | Generic HTTP gateway adapter (bring your own provider) |
| Real-time | Socket.IO (own process — see below) |
| Background jobs | Redis + BullMQ |
| API docs | Swagger UI at `/api/docs`, generated from JSDoc |
| Testing | Jest |
| Deploy target | Linux + Nginx + PM2 |

## Status: what's real vs. what's next

This is the **foundation + one fully-wired module**, not the whole API surface:

- ✅ **Prisma schema** models every entity from the frontend (Customers, Suppliers, Chart of Accounts, Journal, Sales, Purchases, Products/Services, Cash books, Settings, Members, ...) — see the section comments in `prisma/schema.prisma` for what maps to which frontend file, and what was deliberately normalized (money as `Decimal` everywhere, real foreign keys instead of the frontend's name-string matching, etc.). Migrated onto a real MySQL database — 35 tables.
- ✅ **Auth** (`src/modules/auth`) — register, login, logout, refresh (with rotation + revocation), `/me` — fully wired and load-tested against a live database (see below).
- ✅ **Customers** (`src/modules/customers`) — full CRUD + file attachments, used as the reference pattern for every other module. Every operation verified against real MySQL + real disk storage.
- ⏳ **Everything else** (Suppliers, Sales, Purchases, Journal, Chart of Accounts, Products/Services, Members, Settings, Reports) — schema is ready; copy the Customers module's shape (`*.schema.ts` for Zod, `*.service.ts` for Prisma calls + business rules, thin route handlers under `src/app/api/**`) to build each one out.

### Verified live against real MySQL + Redis

MySQL 8.4 and Redis (via a portable build — see "Local MySQL/Redis on Windows" below) are installed and running on this machine. Beyond `lint`/`build`/`test` all passing clean, the full request lifecycle has been exercised end to end with curl against the live, running server:

- `POST /api/auth/register` → real row created in `users`, session cookies set → `GET /api/auth/me` returns it.
- `POST /api/auth/login` with the seeded admin succeeds; with a wrong password, cleanly 401s.
- `POST /api/auth/refresh` rotates the token; `POST /api/auth/logout` revokes it — `/me` correctly 401s immediately after.
- `POST /api/customers` creates a real row (auto-generated `slug`/`customerNo` confirmed unique); `GET` (list + by-slug), `PATCH`, and `DELETE` all round-trip correctly against MySQL.
- File upload (`POST /api/customers/{id}/attachments`) writes a real file to `uploads/`, returns a fetchable URL; fetching it without the auth cookie correctly 401s; deleting the customer correctly cleans up the file from disk, not just the DB row.
- The CORS proxy (`src/proxy.ts`) allows the configured frontend origin and rejects others — checked with real `Origin` headers, not just read from source.
- Every server log line for this whole run matched what was expected — no unhandled exceptions.

### Local MySQL/Redis on Windows

Neither runs as a Windows Service here (that needs admin rights this shell doesn't have) — both are plain background processes:

- **MySQL 8.4** — installed via `winget install Oracle.MySQL` (official Oracle package), initialized at `C:\Users\Sani\.local-dev-db\mysql-financcfy`. Root password: `RootLocalDevOnly123!` (local dev only — never used outside this machine). App database/user: `financcfy` / `financcfy`, matching `.env`.
- **Redis 8.10.1** — no official Windows build exists; installed the portable (zip, no admin, no service) build via `winget install taizod1024.redis-windows-fork`, extracted to `%LOCALAPPDATA%\Microsoft\WinGet\Packages\...`, data dir at `C:\Users\Sani\.local-dev-db\redis-financcfy`.

Both need to be started again after a reboot:

```bash
powershell -File Backend/scripts/start-local-db.ps1   # idempotent — safe to run anytime
powershell -File Backend/scripts/stop-local-db.ps1
```

`docker-compose.yml` remains the cleaner option (one command, isolated, no manual service management) once Docker Desktop is installed — the native setup above was only necessary because Docker wasn't available in this environment.

## Quick start

```bash
cp .env.example .env
# Edit .env — at minimum DATABASE_URL and REDIS_URL need a real instance.
# No Docker/MySQL/Redis installed locally? `docker compose up -d` once Docker is available,
# or install MySQL 8 / Redis natively and update the URLs to match.

npm install
npm run db:migrate      # creates the schema in your database
npm run db:seed         # seeds tax rates, currencies, price lists, and an admin login
npm run dev             # http://localhost:4000
```

Default seeded login (from `npm run db:seed`): `admin@financcfy.local` / `ChangeMe123!` — **change this password immediately**, it's a placeholder.

Optional, separate processes (only needed once you use real-time or background jobs):

```bash
npm run socket-server   # Socket.IO, port 4001
npm run worker          # BullMQ email worker
```

API docs: `http://localhost:4000/api/docs`

## Project structure

```
prisma/schema.prisma       Full data model (see section comments for frontend cross-references)
prisma/seed.ts              Reference data + admin login
src/proxy.ts                 CORS (Next.js 16 renamed middleware.ts → proxy.ts — see node_modules/next/dist/docs)
src/lib/                      Framework-agnostic building blocks: env, jwt, password, cookies,
                                storage (local/S3), email (SMTP), sms (generic gateway), queue (BullMQ),
                                swagger, prisma/redis client singletons
src/modules/<name>/            Business logic per domain: <name>.schema.ts (Zod), <name>.service.ts (Prisma + rules)
src/app/api/<name>/            Thin Route Handlers — parse request, call the service, return JSON
tests/                          Jest — currently unit tests for password/jwt (no DB needed);
                                 add service-layer tests per module with jest.mock('@/lib/prisma')
```

## Adding the next module

Follow the Customers module as the template:

1. Confirm the Prisma model already exists in `schema.prisma` (it does, for every entity — see the section comments).
2. `src/modules/<name>/<name>.schema.ts` — Zod schemas for create/update/list-query.
3. `src/modules/<name>/<name>.service.ts` — list/get/create/update/delete functions, each a thin wrapper over `prisma.<name>.*` plus whatever business rules apply (uniqueness, cross-entity validation, etc.).
4. `src/app/api/<name>/route.ts` + `src/app/api/<name>/[id]/route.ts` — call `requireAuth()`, parse input with `parseJsonBody`/`parseSearchParams`, call the service, wrap in `withErrorHandling`. Add an `@openapi` JSDoc block above each handler so it shows up at `/api/docs` automatically.
5. `tests/<name>.test.ts` — unit-test the service with `jest.mock('@/lib/prisma')`, following the shape in `tests/password.test.ts`/`jwt.test.ts` for how this project's Jest config is wired.

## Known issue accepted as-is

`npm audit` reports one high-severity advisory in `deepmerge-ts`, pulled in transitively by Prisma's CLI config loader (`@prisma/config`). It's a stack-exhaustion DoS in a dev-only CLI tool, not reachable from any code path this API executes at runtime — the only available fix is an unstable Prisma 8 release candidate, which is a worse trade for a new project than carrying this advisory. Revisit once Prisma 8 is stable.

## Deploying

- `npm run build && pm2 start ecosystem.config.js` starts the API, the Socket.IO server, and the BullMQ worker as three PM2-managed processes.
- `nginx.conf.example` shows the reverse-proxy config: plain HTTP proxy to the API port, `Upgrade`-aware proxy to the Socket.IO port.
- Run `npm run db:migrate:deploy` (not `db:migrate`, which is for dev) as part of your deploy step.
