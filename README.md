# HealthCare — Doctor Appointment Booking

A doctor appointment booking demo built with **Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4**.
Pick a doctor and an open time slot, and the app keeps you from double-booking. All data is stored **in your browser** (`localStorage`) — there is no backend and no real patient data.

**Live demo:** https://doctor-booking-app.netlify.app

![Appointments](docs/home.png)

| Booking dialog | Dashboard | Mobile |
| --- | --- | --- |
| ![Booking dialog](docs/booking.png) | ![Dashboard](docs/dashboard.png) | ![Mobile](docs/mobile.png) |

## Features

- **Monthly calendar** with every date under the correct weekday, month navigation, a *Today* shortcut, and appointment chips on busy days.
- **Smart booking** — choose a doctor (4 specialties), a date and a 30-minute slot. Slots that are in the past or already taken for that doctor are not offered, and the same rules are validated again on submit.
- **Edit, delete with Undo** — deleting shows a toast with an *Undo* button; editing an old appointment's details doesn't force you to move it.
- **Dashboard from real data** — today's schedule, next-7-days chart, upcoming bookings per doctor, open slots today. *Load sample appointments* gives you something to explore.
- **Records & prescriptions** — searchable, filterable sample-data pages (clearly labelled as sample data).
- **Accessible** — fully keyboard-operable calendar (arrow keys), native `<dialog>` with focus trap / Esc / focus restore, labelled form fields with inline errors, skip link, `aria-current`/`aria-pressed` states, reduced-motion support.
- **Responsive** — mobile drawer navigation that is inert while closed and closes on navigation.
- **Resilient storage** — appointments saved by earlier versions (ISO timestamps, no doctor) are migrated automatically; corrupted storage is ignored instead of crashing; changes sync across browser tabs.

> **Note:** this is a demo. It does not provide medical advice, does not handle real patient data, and makes no compliance claims (e.g. HIPAA). Emergency number `108` is India's ambulance line.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Dates | date-fns |
| UI | lucide-react, react-hot-toast |
| State | `useSyncExternalStore` over `localStorage` (no state library needed) |
| Tests | Vitest + Testing Library (30 tests) |

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # logic + calendar UI tests
npm run lint
npm run typecheck
npm run build
```

## Project structure

```
src/
  app/            routes: / (calendar), /dashboard, /records, /prescriptions
  components/     Calendar, AppointmentDialog, Sidebar, AppShell, LiveStats, UpcomingAppointments, …
  hooks/          useAppointments, useHydrated
  lib/
    appointments.ts       pure logic: month grid, slots, conflicts, validation, storage parsing
    appointmentStore.ts   localStorage-backed external store (cross-tab sync)
```

All scheduling rules live in `src/lib/appointments.ts` as pure functions with unit tests, so the UI stays thin.

## Design notes

- Dates are stored as local `yyyy-MM-dd` strings, never UTC timestamps, so an appointment can't shift to a different day across time zones.
- The calendar renders after hydration (it depends on "today"), with a skeleton placeholder, which avoids server/client mismatches on a statically exported page.
