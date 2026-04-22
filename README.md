# HR System - PT Sumber Masanda Jaya

Fullstack HR Probation Management System built with **Nuxt 3**, **Nitro**, and **PostgreSQL**.

## Prerequisites

- Node.js 20+
- Docker & Docker Compose

## Development Setup

```bash
# 1. Enter project directory
cd hrd-system

# 2. Install dependencies
npm install

# 3. Copy environment file and fill in values
cp .env.example .env

# 4. Start PostgreSQL (database only)
docker compose up -d postgres

# 5. Start Nuxt dev server (hot reload)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> The database is initialised automatically on first container creation via `db/init.sql` (seed data + tables).

## Production Deployment

```bash
# Build image and start all services (web + postgres)
docker compose --profile prod up --build -d
```

> Note: the `web` service uses `profiles: [prod]`, so running `docker compose up -d` without `--profile prod` will only start postgres. This is intentional for dev mode.

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `NUXT_SESSION_PASSWORD` | Cookie encryption key (min 32 chars) |

## Demo Accounts

| Role | NIK | Password |
|---|---|---|
| HRD Manager | `HRD001` | `password123` |
| Team Leader | `TL001` | `password123` |
| Team Leader | `TL002` | `password123` |
| Team Member | `EMP001` | `password123` |
| Team Member | `EMP009` | `password123` |

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Nuxt 3, Vue 3, Tailwind CSS v3 |
| Backend | Nitro (built-in to Nuxt) |
| ORM | Drizzle ORM + postgres.js |
| Auth | nuxt-auth-utils (cookie sessions) |
| Database | PostgreSQL 15 + pgcrypto |
| Containers | Docker Compose |

## Features

- **3 User Roles**: HRD Manager, Team Leader, Team Member
- **HRD Dashboard**: Probation stats, employee CRUD, evaluation results
- **Team Leader Dashboard**: Evaluate team members via 3-step form
- **Team Member Dashboard**: View own probation status and scores
- **Evaluation Form**: 3 categories (Kinerja, Kedisiplinan, Sikap) with 11 aspects
- **PDF Report**: Print-friendly evaluation report per employee
- **Role-based Navigation**: Automatic redirect based on session role
