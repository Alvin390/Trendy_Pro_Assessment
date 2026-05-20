# Name: Alvin Kariuki
# Email: alvinkariuki07@gmail.com

# Application Workflow Tracker

A full-stack workflow tracker for managing business applications through a structured review process, built with Django + Django Ninja on the backend and React + TypeScript on the frontend.

## Workflow

Applications move through the following states:

```
                                  +----------+
                                  |          |
  Draft --> Submitted --> Under Review --> Approved
                |                  |
                |                  +--> Rejected
                |                  |
                |                  +--> Need More Information
                |                              |
                +------------------------------+
                         (edit and resubmit)
```

---

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Backend API | Python 3.11, Django 4.2, Django Ninja 1.3 |
| Database | PostgreSQL (Docker) / SQLite (local dev) |
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS v4, custom component library |
| State / Data | TanStack Query v5, React Router v6 |
| Forms | React Hook Form, Zod v4 |
| Infra | Docker, docker-compose, nginx |

---

## Running with Docker (recommended)

One command brings up the database, backend, and frontend.

**Prerequisites:** Docker Desktop installed and running.

```bash
docker-compose up --build
```

Once everything is up:

| Service | URL |
|---------|-----|
| Frontend | http://localhost |
| API | http://localhost:8000/api |
| Interactive API docs | http://localhost:8000/api/docs |
| Django Admin | http://localhost:8000/admin |

Migrations run automatically on container startup.

---

## Running Locally

You need Python 3.11+ and Node 18+.

### Backend

```bash
cd backend

python -m venv .venv

# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

# Use requirements-local.txt on Windows (skips psycopg2 build)
pip install -r requirements-local.txt

copy .env.example .env

python manage.py migrate
python manage.py runserver
```

API: `http://localhost:8000/api` | Docs: `http://localhost:8000/api/docs`

### Frontend

```bash
cd frontend

npm install

copy .env.example .env.local

npm run dev

For Tests: npm run test
```

App: `http://localhost:5173`

---

## Running Tests

```bash
cd backend

pip install -r requirements-dev.txt

pytest
```

---

## API Endpoints

All endpoints are documented in the interactive Swagger UI at `/api/docs`.

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/applications/ | List with search, filter, pagination |
| POST | /api/applications/ | Create a draft |
| GET | /api/applications/stats | Status counts for the dashboard |
| GET | /api/applications/{id} | Get full details |
| PATCH | /api/applications/{id} | Update a draft or NMI application |
| POST | /api/applications/{id}/submit | Submit for review |
| POST | /api/applications/{id}/start-review | Move to Under Review |
| POST | /api/applications/{id}/decision | Record Approve/Reject/NMI decision |

---

## Assumptions

- No authentication is required for this exercise - a single shared session accesses all applications.
- Tracking numbers are auto-generated server-side in `APP-YYYYMMDD-XXXX` format, with the counter resetting each day.
- The "Need More Information" status lets the applicant edit and resubmit, re-entering the normal review flow.
- `reviewed_at` is set whenever a reviewer decision is recorded.

---

## Future Improvements

- **Auth and roles** - separate applicant and reviewer accounts with JWT or session auth
- **Email notifications** - status change emails to applicants, new submission alerts to reviewers
- **Audit log** - a dedicated `ApplicationEvent` table tracking every transition with actor and timestamp
- **File attachments** - let applicants upload supporting documents per application
- **CI pipeline** - GitHub Actions running lint, tests, and Docker build on every push
