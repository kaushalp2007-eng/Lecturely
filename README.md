# College Lecture-Based Attendance Tracker

A responsive React dashboard for recording lecture attendance, reviewing attendance history, and tracking semester progress by subject and month.

## Problem and objective

Attendance totals based on lecture counts can be difficult to track consistently, especially when subjects have different numbers of classes or sessions count for more than one lecture. This project provides a personal tracker that calculates attendance from logged lecture counts and helps compare local records with college portal percentages.

## Features

- Add and edit subjects with a code, color, and optional college portal percentage. Archive and restore subjects while retaining their attendance history.
- Log attendance by date, subject, lecture count, and Present, Absent, or Canceled status. Review, edit, and delete entries in lecture history.
- Add, edit, and remove weekly timetable classes. View today's scheduled classes and mark them present.
- Set semester name, dates, and the minimum attendance threshold.
- View overall and subject attendance, monthly percentages and their unweighted average, monthly subject summaries, and attendance insights.
- Export attendance data as CSV or the full tracker data as JSON.
- Switch between dark and light themes. Destructive actions use confirmation; selected actions offer undo.

## Attendance calculations

Attendance is calculated from lecture counts:

```text
Attendance % = attended lectures / conducted lectures × 100
```

Each log's lecture count is its weight, so a session with count `2` contributes two lectures. Present sessions add their count to attended and conducted totals. Absent sessions add their count to conducted only. Canceled sessions are excluded from both totals.

Each month's percentage is calculated from that month's attended and conducted lecture counts. The monthly average is the unweighted mean of the percentages for months with non-canceled lecture logs:

```text
Monthly average % = sum of active monthly percentages / number of active months
```

The true overall percentage is calculated from total attended divided by total conducted, so it can differ from the monthly average when monthly lecture counts vary.

## Technology

- React 18
- Vite 6
- JavaScript and CSS
- Supabase Auth and PostgreSQL for authenticated persistence

The app uses Supabase email/password authentication and stores each user's tracker under their account. Row Level Security restricts access to the owner. Existing browser data can be imported into an empty cloud account and remains in local storage.

## Project structure

```text
.
├── index.html
├── package.json
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── assets/
│   │   └── styles.css
│   ├── components/
│   │   ├── attendance/
│   │   ├── charts/
│   │   ├── layout/
│   │   └── subjects/
│   ├── hooks/
│   ├── layouts/
│   ├── pages/
│   ├── services/
│   └── utils/
└── vite.config.js
```

## Install and run locally

Install [Node.js](https://nodejs.org/) and npm, then from the project directory run:

```bash
npm install
npm run dev
```

Create `.env.local` from `.env.example` if it does not already exist. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` using your project's URL and publishable key. Never put a service role key or database password in Vite environment variables.

In the Supabase dashboard, open **SQL Editor**, create a new query, paste the contents of `supabase/migrations/001_lecturely.sql`, and run it once on the intended project. Enable email authentication in **Authentication → Providers** and configure the site URL and allowed redirect URLs for your local or hosted app. Email confirmation depends on the project's Auth settings.

After signing in, use **Import local data** before the first cloud save to import the browser's tracker. Import validates the data and requires an account with no existing tracker. The local copy is retained. If another session changes the tracker, the app reports a save conflict. Export any needed work and reload the cloud data before continuing.

Open the local URL printed by Vite. To create and preview a production build:

```bash
npm run build
npm run preview
```

## Current limitations and future improvements

- Cloud storage requires a configured Supabase project and the manually applied migration.
- Changes are saved as a complete tracker snapshot. Concurrent changes from another session require a reload after a conflict.
- Timetable entries are weekly and do not include holidays or canceled-class scheduling; canceled attendance logs can be entered manually.

Potential future work includes richer calendar and timetable handling.
