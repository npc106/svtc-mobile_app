# SVTC API Service

Backend API for the SVTC MVP system.

## Current Status

The API service now has a PostgreSQL-backed data layer wired into the main server routes. The implementation uses the existing Node.js HTTP server and routes, but resolves student, dashboard, classes, sessions, notifications, admin, and import operations through a PostgreSQL service layer when the database is available.

### What changed

- Added a PostgreSQL connection module in [src/db.js](src/db.js).
- Added a service layer in [src/postgresService.js](src/postgresService.js) to read and write core MVP data from PostgreSQL.
- Updated [src/server.js](src/server.js) so the main API routes use the database-backed service layer.
- Added Google ID token verification logic in [src/authService.js](src/authService.js) for student authentication.
- Updated the admin login path to authenticate against the database-backed admin records.
- Added admin endpoints for courses, classes, enrollments, session CRUD, and schedule generation.
- Wired the admin web app to the live backend for student import, course/class management, enrollment approval, session creation, and notification sending.
- Added basic API tests in [test/server.test.js](test/server.test.js) for session filtering, notification pagination, admin course listing, and admin session creation.
- Added a npm test script in [package.json](package.json).
- Added a mobile auth client in [apps/mobile/app/src/main/java/com/svtc/mobile/data/AuthRepository.kt](apps/mobile/app/src/main/java/com/svtc/mobile/data/AuthRepository.kt) so the Android app can sign in through the backend auth endpoint.

### Notes

- The service is designed to work with PostgreSQL when available.
- If PostgreSQL is not reachable, the API falls back to the existing mock data so the local development flow remains runnable.
- Docker-based PostgreSQL can be started from the repository root with docker compose up -d postgres.

## Remaining work / Chưa hoàn thành

Các phần vẫn chưa hoàn tất đầy đủ và cần ưu tiên tiếp theo:

- Hoàn thiện tích hợp Google Sign-In SDK thật trên Android thay vì flow auth tạm thời hiện tại.
- Thay toàn bộ dữ liệu mock trên mobile bằng API thật cho dashboard, sessions, notifications và profile.
- Hoàn thiện UI admin cho chỉnh sửa session và sinh lịch học từ giao diện thay vì chỉ API.
- Bổ sung push notification thực tế bằng Firebase/FCM.
- Cải thiện validation và báo lỗi cho CSV/Excel import.
- Bảo mật thêm: rate limiting, RBAC, session management và refresh token.
- Kiểm thử end-to-end và verify luồng PostgreSQL/Docker trên môi trường thật.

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
