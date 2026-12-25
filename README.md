<div align="center">

# GoEvent

**Find a venue, build your event package and book it online.**

An event venue booking platform with three roles: customers who book events,
organizers who list venues, and admins who manage the platform.

🌐 **Live demo:** https://kmmehedihassan.github.io/GoEvent/

![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3-6db33f?logo=springboot&logoColor=white)
![Java](https://img.shields.io/badge/Java-17-orange?logo=openjdk&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-ready-336791?logo=postgresql&logoColor=white)
[![Deploy website](https://github.com/kmmehedihassan/GoEvent/actions/workflows/deploy-frontend.yml/badge.svg)](https://github.com/kmmehedihassan/GoEvent/actions/workflows/deploy-frontend.yml)
[![Backend tests](https://github.com/kmmehedihassan/GoEvent/actions/workflows/backend-ci.yml/badge.svg)](https://github.com/kmmehedihassan/GoEvent/actions/workflows/backend-ci.yml)

![GoEvent landing page](docs/screenshots/01-landing.jpg)

</div>

## Contents

- [Try it](#try-it)
- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [API overview](#api-overview)
- [Run locally](#run-locally)
- [Free hosting](#free-hosting)

## Try it

Open the [live demo](https://kmmehedihassan.github.io/GoEvent/), click **Login** and pick a demo account:

| Role | Username | Password |
| --- | --- | --- |
| Customer | `user` | `user123` |
| Organizer | `organizer` | `organizer123` |
| Admin | `admin` | `admin123` (demo mode only) |

> Without a connected backend the site runs in **demo mode**: a built-in mock API keeps
> all data in your browser, so you can try every feature safely.

## Features

### 👤 Customers
- Register and log in (passwords are hashed with BCrypt)
- Browse and search venues by name or location
- Build a booking: location → venue → event type, dates, guests, foods and services
- **Live price calculation**: food is priced per guest, services and events have a fixed price
- Review the booking in a confirmation dialog before placing it
- **No double bookings**: dates already taken at a venue are rejected
- Booking history with *Pending / Completed / Cancelled* filters; cancel pending bookings
- Notifications for confirmations, cancellations and upcoming events
- Profile page with editable details and profile picture upload

### 🏛️ Organizers
- Add, edit and delete venues
- Manage each venue's event types, foods and services with prices
- See all bookings for their venues, including the customer
- Mark bookings as completed or cancel them
- Notifications for new booking requests

### 🛡️ Admins
- User list with counts per role, search and role filter
- Delete users (their venues and bookings are cleaned up too)
- See and manage every venue and every booking

### ✨ General
- Responsive design for phone, tablet and desktop
- Clear feedback: toast messages, confirmation dialogs, loading and empty states
- Runs in demo mode with no server, or against the Spring Boot API with a real database

## Screenshots

### Login & registration
![Login](docs/screenshots/02-login.jpg)

### Browse venues
![Browse venues](docs/screenshots/03-browse-venues.jpg)

### Book a venue with live pricing
![Book a venue](docs/screenshots/04-book-venue.jpg)

### Confirm the booking
![Booking review](docs/screenshots/05-booking-review.jpg)

### Booking history
![Booking history](docs/screenshots/06-booking-history.jpg)

### Organizer: manage venues
![Manage venues](docs/screenshots/10-manage-venues.jpg)

### Organizer: add a venue with events, foods and services
![Add venue](docs/screenshots/09-add-venue.jpg)

### Organizer: bookings for my venues
![Organizer bookings](docs/screenshots/07-organizer-bookings.jpg)

### Booking details with complete / cancel actions
![Booking details](docs/screenshots/08-booking-details.jpg)

### Notifications
![Notifications](docs/screenshots/11-notifications.jpg)

### Admin: users
![Admin users](docs/screenshots/12-admin-users.jpg)

### Profile
![Profile](docs/screenshots/13-profile.jpg)

### Mobile
![Mobile views](docs/screenshots/14-mobile.jpg)

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React 18, Vite, React Router, Axios, Radix UI Dialog, React Icons |
| Backend | Spring Boot 3.3, Spring Data JPA, Bean Validation, BCrypt |
| Database | H2 (local, zero setup), PostgreSQL (e.g. Neon) or MySQL |
| Hosting | GitHub Pages (website), Render (API), Neon (database) |
| CI | GitHub Actions: website deploy, backend tests |

## Project structure

```
GoEvent/
├── GoEvent frontend/          React app
│   └── src/
│       ├── api/               API client, endpoints, demo backend
│       ├── components/        Navbar, Footer, AuthModal, dialogs, booking list
│       ├── context/           Auth and toast state
│       ├── pages/             Landing, About, Contact, 404
│       │   └── dashboard/     Venues, booking, history, users, profile ...
│       └── styles.css         Design system and responsive layout
├── GoEvent backend/           Spring Boot API
│   └── src/main/java/.../evently/
│       ├── controller/        REST endpoints
│       ├── services/          Business logic (bookings, pricing, users)
│       ├── model/             JPA entities
│       ├── repository/        Data access
│       └── config/            CORS, password encoder, demo data seeder
├── docs/screenshots/          Images used in this README
└── render.yaml                One-click backend deploy on Render
```

## API overview

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/users/register` | Create an account (`user` or `organizer`) |
| POST | `/api/users/login` | Log in, returns the user |
| GET | `/api/users/all` | List users |
| DELETE | `/api/users/{id}` | Delete a user and their data |
| GET | `/api/venues/all` | List venues with events and foods/services |
| GET | `/api/venues/places` | Distinct locations |
| GET | `/api/venues/all/{place}` | Venues in a location |
| GET | `/api/venues/{id}` | One venue |
| POST | `/api/venues/events` | Create a venue |
| POST | `/api/venues/events/{id}` | Update a venue |
| DELETE | `/api/venues/del/{id}` | Delete a venue |
| POST | `/api/venues/bookings` | Place a booking (checks availability, calculates cost) |
| GET | `/api/venues/bookings/user/{userId}` | Bookings of a customer |
| GET | `/api/venues/bookings/venue/{venueId}` | Bookings of a venue |
| PUT | `/api/venues/booking/{id}` | Change status (`pending`, `completed`, `cancelled`) |
| GET / POST | `/api/personalInfo/{userId}` | Read / update profile |
| GET / POST | `/api/personalInfo/{userId}/picture` | Download / upload profile picture |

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
