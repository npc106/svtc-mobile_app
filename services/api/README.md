# SVTC API Service

Backend API for the SVTC MVP system.

## Current Status

This folder contains a runnable backend skeleton with in-memory mock data. No database, migration, or ORM has been created yet.

Files:

- `openapi.yaml`: mobile-facing API contract draft for authentication, profile, dashboard, classes, sessions, devices, and notifications.
- `src/server.js`: Node.js HTTP server using mock data.
- `src/mock-data.js`: In-memory sample data for local development.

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

Do not add database migrations or schema files until the database design is confirmed.
