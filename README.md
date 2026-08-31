# Financcfy

A finance/accounting web app: Next.js frontend, a separate Next.js (API-only) backend, and MySQL via Prisma.

This repo is organized into three top-level folders:

| Folder | Contents |
|---|---|
| [`frontend/`](./frontend) | The Next.js UI application. |
| [`backend/`](./backend) | The Next.js API-only backend (Route Handlers under `src/app/api`), JWT auth, file storage. |
| [`DB/`](./DB) | Database code: Prisma schema, migrations, seed script, and local MySQL/Redis start/stop scripts. |

## Running locally

1. **Database** — start MySQL + Redis (see [`DB/start-local-db.ps1`](./DB/start-local-db.ps1)), then from `backend/`, copy `.env.example` to `.env`, fill in `DATABASE_URL` etc., and run:
   ```bash
   npm install
   npm run db:migrate:deploy
   npm run db:seed
   ```
2. **Backend** — from `backend/`:
   ```bash
   npm install
   npm run dev
   ```
3. **Frontend** — from `frontend/`, copy `.env.example` to `.env.local`, then:
   ```bash
   npm install
   npm run dev
   ```

See each folder's own README for details specific to that part of the stack.

## Note on this split

`backend/` and `DB/` were originally one project (Prisma lived at `backend/prisma`); they're separated here per repo-organization preference. `backend/prisma.config.ts` and `backend/package.json`'s `db:seed` script already point at `../DB/prisma`, so `npm run db:*` from `backend/` works unmodified against this layout.
