# GreenCharge frontend

React single-page app for GreenCharge. How to run the whole project (database, backend and this app) is described in
the [main README](../README.md).

## Commands

| Command              | What it does                                      |
| -------------------- | ------------------------------------------------- |
| `npm install`        | Installs the dependencies                         |
| `npm run dev`        | Starts the app on <http://localhost:5173>         |
| `npm test`           | Runs the tests once (Vitest and Testing Library)  |
| `npm run test:watch` | Runs the tests again after every change           |
| `npm run lint`       | Checks the code with ESLint                       |
| `npm run build`      | Type-checks and builds the app into `dist/`       |

The address of the backend is set by `VITE_API_URL` in `.env.development`.

## How the app is built

The home page is one long page with a full-screen section per feature: hero, energy mix, charging window, chargers,
booking and my reservations (the last one only for logged in drivers). The navbar tabs scroll to the sections, and an
address like `/#chargers` opens the page at that section. Login and sign up are separate pages.

- `src/api`: one function per backend endpoint, built on `apiFetch`, which adds the login token and turns error
  responses into `ApiError`.
- `src/hooks`: loading data for the sections, plus page behaviour (active section, reveal on scroll, current time).
- `src/utils`: pure functions with their own tests, such as UK time and calendar days, booking overlaps, the best
  charging window and form validation.
- `src/index.css`: Tailwind and the shared component styles (panels, buttons, dropdowns, calendar, map).

All dates and times are handled in UK time (`Europe/London`), including the days when the clocks change.
