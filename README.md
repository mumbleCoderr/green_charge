# GreenCharge

GreenCharge helps electric car drivers in the UK charge when the grid is cleanest. It reads the national energy forecast,
finds the hours with the most clean energy (wind, solar, hydro, nuclear and biomass) and lets drivers book a charging
station for exactly that time.

![Database schema](docs/greencharge_db_schema.webp)

## Features

- **Energy mix**: the share of every energy source today, tomorrow and the day after, with the cleanest day marked.
- **Charging window**: a chart of every possible start time for a 1–6 hour charge, with the best window and a comparison
  with charging right now.
- **Chargers**: 16 stations in London, Liverpool, Manchester and Birmingham on a map and in a list filtered by city.
- **Booking**: a calendar with the daily forecast, booked times and the suggested cleanest free window. Overlapping
  bookings are refused.
- **My reservations**: upcoming and past bookings. An active reservation can be cancelled before it starts.
- **Accounts**: sign up and log in with JWT tokens.

The forecast comes from the [NESO Carbon Intensity API](https://carbonintensity.org.uk/) and is free, with no API key.
All times are shown in UK time.

## Tech stack

| Part     | Technologies                                                                         |
| -------- | ------------------------------------------------------------------------------------ |
| Backend  | Java 21, Spring Boot 4, Spring Security (JWT), Spring Data JPA, Flyway, PostgreSQL     |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Leaflet                      |
| Tests    | JUnit 5, Mockito, MockMvc (backend); Vitest, Testing Library (frontend)                |
| Database | PostgreSQL 17 in Docker for local development                                         |

## Project structure

```
GreenCharge/
├── docker-compose.yml        Local PostgreSQL
├── docs/                     Database schema
├── backend/                  Spring Boot REST API
│   ├── .env.example          Settings to copy into backend/.env
│   └── src/main/
│       ├── java/.../greencharge/
│       │   ├── clients/      NESO API client
│       │   ├── config/       Security, JWT, CORS, clock
│       │   ├── controllers/  REST endpoints
│       │   ├── dtos/         Request and response objects
│       │   ├── entities/     JPA entities (users, chargers, reservations)
│       │   ├── exceptions/   Errors and the global handler (problem+json responses)
│       │   ├── models/       Enums: clean fuels, reservation status
│       │   ├── repositories/ Spring Data repositories
│       │   └── services/     Business logic
│       └── resources/
│           ├── application.properties
│           └── db/migration/ Flyway migrations: tables, 16 chargers, demo user
└── frontend/                 React single-page app
    └── src/
        ├── api/              Calls to the backend
        ├── auth/             Login state (token in localStorage)
        ├── components/       Page sections and UI parts
        ├── hooks/            Data loading and page behaviour
        ├── pages/            Home, login and sign up pages
        ├── types/            API types
        └── utils/            Formatting, UK time, booking rules, validation
```

## Running the project

### Requirements

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) for the database
- Java 21 or newer (Maven comes with the project as `mvnw`, so you do not need to install it)
- Node.js 20.19+ or 22.12+

### 1. Start the database

From the repository root:

```bash
docker compose up -d
```

This starts an empty PostgreSQL on `localhost:5432` (database, user and password are all `greencharge`). You do not
have to create any tables: the backend does that on its first start.

### 2. Start the backend

```bash
cd backend
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
./mvnw spring-boot:run      # Windows: .\mvnw.cmd spring-boot:run
```

The API runs on <http://localhost:8080>. On the first start Flyway runs the migrations from
`src/main/resources/db/migration`: it creates the tables and adds the 16 chargers and the demo account. Flyway records
what it has done, so later starts skip migrations that already ran.

The defaults in `.env.example` work with the database from step 1. To use another database (for example a hosted one),
change `DB_URL`, `DB_USERNAME` and `DB_PASSWORD` in `backend/.env`. Environment variables of the same names take
precedence over the file.

| Variable               | What it is                                               | Default in `.env.example`                      |
| ---------------------- | -------------------------------------------------------- | ---------------------------------------------- |
| `DB_URL`               | JDBC address of the database                             | `jdbc:postgresql://localhost:5432/greencharge` |
| `DB_USERNAME`          | Database user                                            | `greencharge`                                  |
| `DB_PASSWORD`          | Database password                                        | `greencharge`                                  |
| `JWT_SECRET`           | Key that signs login tokens, at least 32 characters      | a development-only value                       |
| `CORS_ALLOWED_ORIGINS` | Frontend addresses allowed to call the API, comma separated | `http://localhost:5173`                     |

### 3. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. The frontend finds the API through `VITE_API_URL` in `frontend/.env.development`
(`http://localhost:8080`).

### 4. Log in

Use the demo account, or create your own with **Sign up**:

- Email: `demo@greencharge.app`
- Password: `demo12345`

### Stopping

Stop the backend and the frontend with `Ctrl+C`. Then:

```bash
docker compose down        # stops the database and keeps its data
docker compose down -v     # stops it and deletes the data; the next start begins from an empty database
```

## Tests

```bash
cd backend && ./mvnw test        # backend, does not need the database
cd frontend && npm test          # frontend
cd frontend && npm run lint      # frontend code style
```

## API

Endpoints marked 🔒 need the header `Authorization: Bearer <token>` with the token returned by register or login.
Errors are returned as `application/problem+json` with a readable `detail`.

| Method | Path                                    | Description                                                   |
| ------ | --------------------------------------- | ------------------------------------------------------------- |
| POST   | `/api/auth/register`                    | Create an account, returns a token                            |
| POST   | `/api/auth/login`                       | Log in, returns a token                                       |
| GET    | `/api/generation-mix`                   | Average energy mix for today and the next two days            |
| GET    | `/api/charging-windows?hours=3`         | Clean energy share for every start time of a 1–6 hour charge  |
| GET    | `/api/charging-windows/best?hours=3`    | The cleanest of those windows                                 |
| GET    | `/api/chargers`                         | All charging stations                                         |
| GET    | `/api/chargers/{chargerId}/reservations`| Booked times of one station, without who booked them           |
| POST   | `/api/reservations` 🔒                  | Book a charger: `{ "chargerId", "startsAt", "hours" }`         |
| GET    | `/api/reservations` 🔒                  | My reservations                                               |
| PATCH  | `/api/reservations/{reservationId}` 🔒  | Cancel a reservation: `{ "status": "CANCELLED" }`             |

Booking rules: a reservation starts in the future at a full or half hour, lasts 1–6 hours and cannot overlap another
active reservation on the same charger.
