# GoEvent

Event venue booking platform. Customers browse venues, build a package (event
type, foods, services) and book dates; organizers list venues and manage
bookings; admins manage users and everything else.

**Live site:** https://kmmehedihassan.github.io/GoEvent/

| Part | Tech | Folder |
| --- | --- | --- |
| Frontend | React 18, Vite, React Router | `GoEvent frontend/` |
| Backend | Spring Boot 3.3, JPA, BCrypt | `GoEvent backend/` |
| Database | H2 (local), PostgreSQL / MySQL (hosted) | – |

## Features

- Register / login (customer or organizer), hashed passwords
- Browse and search venues by name and location
- Organizers: add, edit and delete venues with events, foods (per guest) and services
- Book a venue: live price calculation, date-conflict check per venue, confirmation dialog
- Booking history with status filters; cancel pending bookings
- Organizers/admins: see bookings for their venues, mark completed or cancel
- Admin: user list with stats, delete accounts (and their venues/bookings)
- Notifications derived from booking status
- Profile with editable details and picture upload
- Responsive layout (phone, tablet, desktop)

Demo accounts (created automatically on an empty database):

| Role | Username | Password |
| --- | --- | --- |
| Customer | `user` | `user123` |
| Organizer | `organizer` | `organizer123` |
| Admin | `admin` | `admin123` (set `ADMIN_PASSWORD` in production) |

## Run locally

Backend (Java 17+, no database setup needed – uses an H2 file in `./data`):

```bash
cd "GoEvent backend"
./mvnw spring-boot:run        # http://localhost:8081
```

Frontend (Node 18+):

```bash
cd "GoEvent frontend"
npm install
echo "VITE_API_URL=http://localhost:8081" > .env.local
npm start                     # http://localhost:3000
```

Without `VITE_API_URL` the frontend runs in **demo mode**, with a built-in mock
API that stores data in the browser.

## Free hosting

### Website – GitHub Pages (already set up)

`.github/workflows/deploy-frontend.yml` builds the frontend and publishes it to
the `gh-pages` branch on every push. In the repository settings,
**Pages → Source** must be *Deploy from a branch* → `gh-pages` / `root`.

Until a backend is connected the site runs in demo mode (every visitor has
their own data in their browser).

### API – Render + Neon (free)

1. Create a free PostgreSQL database at <https://neon.tech> and copy its
   connection details.
2. On <https://render.com>: **New → Blueprint**, pick this repository
   (`render.yaml` is detected). Fill in:
   - `DATABASE_URL` = `jdbc:postgresql://<neon-host>/<db>?sslmode=require`
   - `DATABASE_USERNAME`, `DATABASE_PASSWORD` = from Neon
   - `ADMIN_PASSWORD` = a strong password for the `admin` account
3. When it is live, copy the service URL (e.g. `https://goevent-api.onrender.com`).
4. In GitHub: **Settings → Secrets and variables → Actions → Variables** add
   `API_URL` = that URL, then re-run the *Deploy website* workflow.
   The site now uses the real, shared database.

Render's free tier sleeps after 15 minutes without traffic; the first request
after that takes about a minute.

### Backend configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8081` | HTTP port |
| `DATABASE_URL` | H2 file `./data/goevent` | JDBC URL (PostgreSQL, MySQL or H2) |
| `DATABASE_USERNAME` / `DATABASE_PASSWORD` | `sa` / empty | DB credentials |
| `CORS_ALLOWED_ORIGINS` | localhost:3000, GitHub Pages | Allowed websites |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | `admin` / `admin123` | Admin created at startup |
| `SEED_DEMO_DATA` | `true` | Create demo accounts and venues on an empty DB |

> Upgrading an existing local MySQL database from the old version: the table
> layout changed (ids, table names), so start from an empty database.
