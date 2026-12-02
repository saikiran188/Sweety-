# SWEETY – Blood Glucose Tracker

**Your daily glucose companion.**

SWEETY is a full-stack personal blood glucose monitoring web application built with **React**, **Node.js**, **Express**, and **PostgreSQL**. It enables diabetes patients to securely record up to four daily glucose readings across structured meal-time slots, manage their reading history, and analyze daily, month-to-date, and previous-month health summaries.

---

## 1. Project Overview

Managing diabetes requires consistent daily tracking and clear visibility into short-term and monthly trends. SWEETY provides a clean, healthcare-focused SaaS interface backed by a concurrency-safe PostgreSQL API with strict user-level data isolation.

---

## 2. Features

- **Secure Authentication**: User registration, login, logout, and automatic session restoration using `bcrypt` password hashing and HTTP-only JWT cookies.
- **Multi-User Data Isolation**: Every reading and report query is strictly scoped to the authenticated user derived from the verified JWT.
- **Glucose Reading Management (CRUD)**:
  - Add readings for `MORNING_FASTING`, `AFTER_BREAKFAST`, `AFTER_LUNCH`, and `AFTER_DINNER`.
  - View, edit, and delete readings with confirmation dialogs.
  - Filter reading history by date with pagination support.
- **Strict Validation (Frontend & Backend)**:
  - Required integer glucose value between `40` and `600` mg/dL.
  - One reading per time slot per user per date.
  - Maximum of 4 readings per user per date (enforced with PostgreSQL advisory transaction locks).
  - Future dates rejected.
- **Reporting System**:
  - **Daily Report**: Highest, lowest, average (1 decimal), total readings, and individual slot breakdown.
  - **Month-to-Date Report**: Aggregated stats from the 1st of the selected month through the selected date (inclusive).
  - **Previous Month Report**: Aggregated stats for the complete previous calendar month (handles year boundaries and leap years).
  - **Interactive Trend Charts**: Daily average and min/max/avg trend charts powered by Recharts using live database data.

---

## 3. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, JavaScript (ES6+), Tailwind CSS v4, React Router DOM, Axios, Lucide React, Recharts |
| **Backend** | Node.js, Express.js, JavaScript, `pg` (node-postgres), `bcrypt`, `jsonwebtoken`, `zod`, `helmet`, `express-rate-limit`, `cors`, `cookie-parser` |
| **Database** | PostgreSQL 16 |
| **Testing** | Jest, Supertest, Vitest, React Testing Library, jsdom |

---

## 4. Architecture

The backend follows a modular layered architecture:

- **Routes** (`server/src/routes/`): Define REST endpoints and attach authentication/validation middleware.
- **Validators** (`server/src/validators/`): Zod schemas enforcing all business and input rules.
- **Controllers** (`server/src/controllers/`): Parse HTTP requests and return standardized JSON responses.
- **Services** (`server/src/services/`): Encapsulate business logic, PostgreSQL transactions, advisory locks, and SQL queries.
- **Middleware** (`server/src/middleware/`): JWT cookie verification, request validation, and centralized error handling.

---

## 5. Folder Structure

```text
Sweety/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/          # Logo, ProtectedRoute, ConfirmDialog, Skeleton, EmptyState
│   │   │   ├── dashboard/       # StatCard
│   │   │   ├── readings/        # ReadingFormModal, ViewReadingModal
│   │   │   └── reports/         # ReportSectionCard
│   │   ├── context/             # AuthContext, ToastContext
│   │   ├── layouts/             # DashboardLayout
│   │   ├── pages/               # LoginPage, RegisterPage, DashboardPage, ReadingsPage, ReportsPage
│   │   ├── services/            # Axios client & API service wrappers
│   │   ├── test/                # Vitest setup & frontend component tests
│   │   ├── utils/               # Date formatters & form validation
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── database/
│   │   ├── init.js              # Schema initialization script
│   │   ├── schema.sql           # PostgreSQL DDL & constraints
│   │   └── seed.js              # Demo user & sample readings seeder
│   ├── src/
│   │   ├── config/              # env.js, db.js (with DATE OID 1082 parser)
│   │   ├── controllers/         # authController, readingController, reportController
│   │   ├── middleware/          # authMiddleware, errorMiddleware, validateMiddleware
│   │   ├── routes/              # authRoutes, readingRoutes, reportRoutes
│   │   ├── services/            # authService, readingService, reportService
│   │   ├── utils/               # AppError, constants, dateUtils, response
│   │   ├── validators/          # authValidator, readingValidator
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/                   # setupEnv.js, unit.test.js, api.test.js
│   ├── .env.example
│   └── package.json
├── .gitignore
├── docker-compose.yml
└── README.md
```

---

## 6. PostgreSQL Schema

Defined in [schema.sql](file:///c:/Users/SAIKIRAN%20REPAKA/OneDrive/Desktop/Sweety/server/database/schema.sql):

- **`users`**: `id` (UUID PK), `name`, `email` (UNIQUE), `password_hash`, `created_at`, `updated_at`
- **`glucose_readings`**: `id` (UUID PK), `user_id` (FK -> `users.id` ON DELETE CASCADE), `reading_date` (DATE), `time_slot` (CHECK IN 4 allowed slots), `glucose_value` (INTEGER CHECK BETWEEN 40 AND 600), `created_at`, `updated_at`
- **Unique Constraint**: `UNIQUE (user_id, reading_date, time_slot)`
- **Index**: `idx_glucose_readings_user_date ON glucose_readings (user_id, reading_date DESC)`

---

## 7. Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ GLUCOSE_READINGS : "records (max 4/day)"
    USERS {
        uuid id PK
        varchar name
        varchar email UK
        text password_hash
        timestamptz created_at
        timestamptz updated_at
    }
    GLUCOSE_READINGS {
        uuid id PK
        uuid user_id FK
        date reading_date
        varchar time_slot
        integer glucose_value
        timestamptz created_at
        timestamptz updated_at
    }
```

---

## 8. API Documentation

All responses follow a consistent JSON envelope:

- **Success**: `{ "success": true, "message": "...", "data": { ... } }`
- **Error**: `{ "success": false, "message": "...", "errors": [] }`

### Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user and set HTTP-only JWT cookie |
| `POST` | `/api/auth/login` | Public | Authenticate user and set HTTP-only JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/api/auth/me` | Protected | Return current authenticated user's profile |

### Readings (`/api/readings`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/readings` | Protected | Create a glucose reading (transactional + advisory lock) |
| `GET` | `/api/readings` | Protected | List user readings (supports `date`, `startDate`, `endDate`, `page`, `limit`) |
| `GET` | `/api/readings/:id` | Protected | Get a single reading owned by the authenticated user |
| `PUT` | `/api/readings/:id` | Protected | Update reading date, slot, or value with full revalidation |
| `DELETE` | `/api/readings/:id` | Protected | Delete a reading owned by the authenticated user |

### Reports (`/api/reports`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/reports/daily?date=YYYY-MM-DD` | Protected | Daily max, min, avg, count, and ordered readings |
| `GET` | `/api/reports/month-to-date?date=YYYY-MM-DD` | Protected | Month-to-date max, min, avg, count |
| `GET` | `/api/reports/monthly?date=YYYY-MM-DD` | Protected | Previous calendar month max, min, avg, count |
| `GET` | `/api/reports/trend?date=YYYY-MM-DD` | Protected | Daily aggregated trend points for the selected month |

---

## 9. Environment Setup

Copy `server/.env.example` to `server/.env` and update values as needed:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/sweety_db
TEST_DATABASE_URL=postgresql://postgres:password@localhost:5432/sweety_test_db
PORT=5000
JWT_SECRET=replace_with_a_secure_random_secret
NODE_ENV=development
CLIENT_URL=http://localhost:5173
COOKIE_SECURE=false
```

---

## 10. Database Creation Instructions

### Option A: Using Docker Compose (Recommended)

```bash
docker compose up -d
```

Create the separate test database for automated tests:

```bash
docker exec -it sweety_postgres psql -U postgres -c "CREATE DATABASE sweety_test_db;"
```

### Option B: Local PostgreSQL

```sql
CREATE DATABASE sweety_db;
CREATE DATABASE sweety_test_db;
```

Then initialize the schema and optional demo data:

```bash
cd server
npm run db:init
npm run db:seed
```

---

## 11. Installation Instructions

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

---

## 12. Backend Startup Command

```bash
cd server
npm run dev
```

The API server listens on `http://localhost:5000`.

---

## 13. Frontend Startup Command

```bash
cd client
npm run dev
```

The Vite development server listens on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

---

## 14. Testing Commands

```bash
# Backend unit tests (no database required)
cd server
npx jest tests/unit.test.js

# Full backend integration + unit tests (requires sweety_test_db)
cd server
npm test

# Frontend component & validation tests
cd client
npm test

# Frontend production build check
cd client
npm run build
```

---

## 15. Screenshots & Screen Recording

- **Demo Account (Seeded via `npm run db:seed`)**:
  - **Email**: `demo@sweety.health`
  - **Password**: `DemoPass123!`
- **Screenshots**:
  - **Login Page**: https://github.com/saikiran188/Sweety-/blob/main/docs/screenshots/login.png
  - **Dashboard Overview**: https://github.com/saikiran188/Sweety-/blob/main/docs/screenshots/dashboard.png
  - **My Readings**: https://github.com/saikiran188/Sweety-/blob/main/docs/screenshots/readings.png
  - **Health Reports**: https://github.com/saikiran188/Sweety-/blob/main/docs/screenshots/reports.png

  ![Login Page](docs/screenshots/login.png)
  ![Dashboard Overview](docs/screenshots/dashboard.png)
  ![My Readings](docs/screenshots/readings.png)
  ![Health Reports](docs/screenshots/reports.png)
- **Screen Recording (2–3 min walkthrough)**:
  - Demo Video URL: `<Add Loom / YouTube / Google Drive link here>`

---

## 16. Notes (Assumptions, Limitations & Future Improvements)

### Assumptions
- **Date-Only Handling**: Time-of-day comparison for "future date" uses the local calendar date (`YYYY-MM-DD`), and PostgreSQL `DATE` values (`OID 1082`) are parsed as raw `YYYY-MM-DD` strings in `node-postgres` to avoid UTC off-by-one timezone shifts.
- **Immediate Session on Registration**: Newly registered users are automatically signed in with an HTTP-only JWT cookie.
- **Glucose Units & Ranges**: All readings are stored as whole integers in `mg/dL` between `40` and `600`, with up to 4 fixed daily slots (`MORNING_FASTING`, `AFTER_BREAKFAST`, `AFTER_LUNCH`, `AFTER_DINNER`).

### Known Limitations
- Rate limiting uses an in-memory store (`express-rate-limit`), which resets on server restart and is per-process.
- Integration tests (`server/tests/api.test.js`) require a running PostgreSQL instance with `sweety_test_db` created.

### What I'd Improve With More Time
- **Exportable Reports**: Add PDF and CSV export for sharing daily/monthly glucose logs with healthcare providers.
- **Personalized Target Ranges**: Allow users to customize their fasting and post-meal target ranges in profile settings.
- **Account Recovery & Security**: Add email verification, password reset flows, and refresh-token rotation.
- **Code Splitting & E2E Tests**: Lazy-load the 3D/Recharts bundles to reduce initial chunk size and add Playwright end-to-end tests.
