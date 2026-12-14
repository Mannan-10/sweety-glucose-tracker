# Sweety — Blood Glucose Tracker

A full-stack web application for recording, managing and reviewing blood glucose measurements. Built as a technical assignment for the Junior Full Stack Developer – JavaScript & AI role at Kenpath Technologies.

## Application Screenshots

### Login
![Login](screenshots/login.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Glucose Readings
![Readings](screenshots/readings.png)

### Add Glucose Reading
![Add Reading](screenshots/add-reading.png)

### Daily Report
![Daily Report](screenshots/daily-report.png)

### Month-to-Date Report
![Month-to-Date Report](screenshots/month-to-date-report.png)

### Previous Month Report
![Monthly Report](screenshots/monthly-report.png)

## Features

- User registration, login, JWT authentication and bcrypt password hashing.
- User-specific glucose reading creation, viewing, editing and deletion.
- Daily dashboard with highest, lowest, average and total readings.
- Daily, month-to-date and previous-calendar-month reports.
- Clear validation messages, loading states and friendly empty states.
- Responsive React interface, Recharts daily visualization and client-side pagination (10 records per page).
- PostgreSQL constraints, automated backend tests and repeatable demo seeding.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, React Router, Axios, Lucide React, Recharts |
| Backend | Node.js, Express, Zod |
| Database | PostgreSQL, Prisma ORM 6 |
| Authentication | JWT, bcrypt |
| Testing | Vitest, Supertest, PostgreSQL integration tests |

## Architecture

```mermaid
flowchart LR
    A[React UI] --> B[Axios REST client]
    B --> C[Express routes]
    C --> D[Authentication and validation]
    D --> E[Controllers and report service]
    E --> F[Prisma ORM]
    F --> G[(PostgreSQL)]
```

The frontend communicates with the REST API. Protected routes verify the JWT, and database queries scope readings to the authenticated user's ID. PostgreSQL enforces unique user/date/slot combinations and the glucose value range.

## Project structure

```text
sweety-glucose-tracker/
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── utils/
│   └── .env.example
├── server/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   ├── tests/
│   ├── .env.example
│   ├── .env.test.example
│   └── vitest.config.js
├── screenshots/
├── .gitignore
└── README.md
```

## Getting started

### Prerequisites

- Node.js 22 LTS (22.12 or newer in the 22.x series recommended) and npm
- PostgreSQL 15 or compatible version
- Git
- pgAdmin or psql (for database creation)

### 1. Clone the repository

```bash
git clone https://github.com/Mannan-10/sweety-glucose-tracker.git
cd sweety-glucose-tracker
```

### 2. Create the development database

Run the following SQL using pgAdmin or psql while connected to an existing database such as `postgres`:

```sql
CREATE DATABASE sweety_db;
```

Skip creation if it already exists. Ensure PostgreSQL is running.

### 3. Configure the backend

```bash
cd server
npm ci
```

Copy `.env.example` to `.env` (`Copy-Item .env.example .env` in PowerShell, or `cp .env.example .env` in Bash). Set the following values:

```dotenv
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/sweety_db?schema=public"
PORT=5000
JWT_SECRET="replace-with-a-long-random-secret"
CLIENT_URL="http://localhost:5173"
APP_TIMEZONE=Asia/Kolkata
```

Replace the database credentials with your local credentials. URL-encode special characters in the database password. Generate a JWT secret with:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Never commit actual environment files or secrets.

### 4. Apply migrations and seed demo data

From `server/`:

```bash
npx prisma migrate deploy
npx prisma generate
npm run seed
```

The seed script targets `sweety_db`, creates a demo account and inserts fictional readings for the current and previous calendar months. Repeated execution skips duplicate readings and resets the demo account password to the documented value. Existing readings are preserved.

### 5. Start the backend

```bash
npm run dev
```

API: http://localhost:5000/api

Health check: http://localhost:5000/api/health

### 6. Configure and start the frontend

Open another terminal from the repository root:

```bash
cd client
npm ci
```

Copy `.env.example` to `.env` and set:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

Open http://localhost:5173. Keep both servers running. If Vite uses another port, update the backend `CLIENT_URL` and restart the backend.

## Demo account

| Field | Value |
| --- | --- |
| Email | `demo@sweety.app` |
| Password | `SweetyDemo123` |

These are public local demonstration credentials, not production credentials. All seeded measurements are fictional. Do not seed a production database.

## Business rules

- Each reading requires a date, time slot and integer glucose value in mg/dl.
- Accepted values are 40–600 inclusive.
- Dates cannot be in the future.
- A user may record at most one reading per slot per day, with four slots available: Morning (fasting), After breakfast, After lunch and After dinner.
- Users may access and modify only their own readings.
- Reports calculate maximum, minimum, average (displayed to one decimal place) and count.
- Daily reports cover the selected date and include individual readings.
- Month-to-date reports cover the first day of the selected month through the selected date, inclusive.
- Previous-month reports cover the entire calendar month preceding the selected date.
- Empty reports return null statistics and a count of zero.

## API reference

Base URL: `http://localhost:5000/api`

Protected endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Authentication | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | No | API and database health |
| POST | `/auth/register` | No | Register user |
| POST | `/auth/login` | No | Login and receive JWT |
| GET | `/auth/me` | Yes | Current user profile |
| POST | `/readings` | Yes | Create reading |
| GET | `/readings` | Yes | List own readings; optional `?date=YYYY-MM-DD` |
| GET | `/readings/:id` | Yes | Retrieve own reading |
| PUT | `/readings/:id` | Yes | Replace reading fields |
| DELETE | `/readings/:id` | Yes | Delete own reading |
| GET | `/reports/daily` | Yes | Daily report |
| GET | `/reports/month-to-date` | Yes | Month-to-date report |
| GET | `/reports/monthly` | Yes | Previous-calendar-month report |

Report endpoints accept `?date=YYYY-MM-DD` and default to today if omitted.

### Register request

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "ExamplePassword123"
}
```

### Login request

```json
{
  "email": "demo@sweety.app",
  "password": "SweetyDemo123"
}
```

### Create or update reading request

```json
{
  "date": "2026-12-10",
  "slot": "MORNING",
  "value": 95
}
```

Use a date no later than today and an available slot. Valid slot values are `MORNING`, `AFTER_BREAKFAST`, `AFTER_LUNCH`, and `AFTER_DINNER`.

### Example daily report response

For illustrative readings of 95, 135, 145 and 120 mg/dl, the statistics portion of the response is:

```json
{
  "highest": 145,
  "lowest": 95,
  "average": 123.8,
  "count": 4
}
```

### HTTP status codes

| Code | Meaning |
| --- | --- |
| 200 | Successful retrieval, update or deletion |
| 201 | User or reading created |
| 400 | Invalid input |
| 401 | Missing or invalid authentication, or incorrect login credentials |
| 404 | Resource not found or not owned by the authenticated user |
| 409 | Duplicate email, duplicate reading slot or daily limit reached |
| 500 | Unexpected server error |
| 503 | Database unavailable during health check |

## Testing

The backend includes validation, date-range, API and database integration tests. Integration coverage includes password hashing, reading CRUD, database constraints, report calculations and cross-user access restrictions.

### Configure a separate test database

```sql
CREATE DATABASE sweety_test_db;
```

From `server/`, copy `.env.test.example` to `.env.test` and configure its database URL to point to `sweety_test_db`:

```dotenv
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/sweety_test_db?schema=public"
JWT_SECRET="replace-with-a-test-secret-at-least-32-characters"
PORT=5001
CLIENT_URL=http://localhost:5173
APP_TIMEZONE=Asia/Kolkata
NODE_ENV=test
```

Use a separate test secret. Never point integration tests at the development or production database. Ensure the shell does not have a conflicting `DATABASE_URL` before running migrations.

```bash
npm run test:db
npm test
```

Verify the migration output identifies `sweety_test_db`. Integration tests clean up the temporary accounts they create.

Other commands:

```bash
npm run test:unit
npm run test:integration
npm run test:watch
```

### Frontend checks

From `client/`:

```bash
npm run lint
npm run build
```

Manual browser checks include registration, login, session persistence, logout, CRUD, validation messages, date filtering, report accuracy, pagination and responsive layout.

## Screenshots

<!-- Add actual application screenshots in screenshots/ and uncomment these links once the files exist.
### Login
![Login](screenshots/login.png)
### Dashboard
![Dashboard](screenshots/dashboard.png)
### Reading history
![Reading history](screenshots/readings.png)
### Add reading
![Add reading](screenshots/add-reading.png)
### Daily report
![Daily report](screenshots/daily-report.png)
### Month-to-date report
![Month-to-date report](screenshots/month-to-date-report.png)
### Previous-month report
![Previous-month report](screenshots/monthly-report.png)
-->

## Notes: assumptions and trade-offs

- PostgreSQL is the relational database used for this assignment; MongoDB is not required.
- Calendar dates use the application timezone (Asia/Kolkata by default). The frontend assumes Asia/Kolkata; keep both layers aligned.
- JWTs expire after one day and are stored in localStorage for this local demonstration. A production implementation should consider secure HttpOnly cookies and appropriate CSRF protections.
- Pagination is client-side; the API currently returns the matching reading history in full.
- Daily charts show recorded values only. Monthly reports display aggregate statistics rather than a fabricated trend.
- Integration tests use a separate database and sequential scenarios. Frontend end-to-end checks are manual.
- The accepted glucose range is an assignment validation rule, not a clinical recommendation.

## Future improvements

- Server-side pagination and larger-dataset performance optimization.
- Automated frontend and browser tests using React Testing Library or Playwright.
- Rate limiting, stronger production session management and deployment hardening.
- Docker-based local setup and CI automation.
- Improved modal focus management and accessibility testing.
- Optional doctor-role access with explicit authorization and privacy controls.

## Author

**Mohammed Abdul Mannan**

B.Tech — Computer Science and Engineering (Data Science)

GitHub: [Mannan-10](https://github.com/Mannan-10)

---

Sweety is an educational glucose tracking application, not a medical diagnosis or treatment tool.
