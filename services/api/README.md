# SVTC API Service

Backend API for the SVTC MVP system.

## Current Status

This folder contains a runnable backend skeleton with in-memory mock data. The first PostgreSQL schema and demo seed SQL files are available, but the runtime still reads from mock data until the database integration is implemented.

Files:

- `openapi.yaml`: mobile-facing API contract draft for authentication, profile, dashboard, classes, sessions, devices, and notifications.
- `src/server.js`: Node.js HTTP server using mock data.
- `src/mock-data.js`: In-memory sample data for local development.
- `db/migrations/001_initial_schema.sql`: Initial PostgreSQL schema for MVP core data.
- `db/seeds/001_demo_data.sql`: Demo seed data for local development.

## MVP Scope

- Google authentication verification for students.
- Admin authentication.
- Student, course, class, lesson, and notification APIs.
- CSV import processing.
- Schedule generation.
- Push notification scheduling and cancellation.

## Data Rules

- Store timestamps in UTC.
- Display times in `Asia/Ho_Chi_Minh`.
- Keep reference codes on core data for future integration with SVTC systems.
- Do not commit secrets or personal service credentials.

## Setup

Install Node.js LTS 20+ and run:

```powershell
cd services/api
npm.cmd start
```

If PowerShell blocks `npm.ps1`, use `npm.cmd`.

Health check:

```text
GET http://localhost:4000/health
```

Mock authenticated endpoints expect any bearer token, for example:

```text
Authorization: Bearer mock-access-token
```

## Database SQL

Start PostgreSQL from the repository root:

```powershell
docker compose up -d postgres
```

Apply the initial schema:

```powershell
docker compose exec -T postgres psql -U svtc -d svtc -f - < services/api/db/migrations/001_initial_schema.sql
```

Load demo data:

```powershell
docker compose exec -T postgres psql -U svtc -d svtc -f - < services/api/db/seeds/001_demo_data.sql
```

The backend does not use these tables yet. Keep using the mock API while the database access layer is being implemented.
