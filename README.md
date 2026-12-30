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
- Browser `localStorage` for persistence

The current version stores data in the browser on the current device. It does not have cloud storage or cloud-based multi-user authentication. Clearing browser data can remove the locally stored tracker; CSV and JSON exports are available for backup.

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

Open the local URL printed by Vite. To create and preview a production build:

```bash
npm run build
npm run preview
```

## Current limitations and future improvements

- Data is stored only in the current browser; there is no remote backup or synchronization.
- There is no sign-up, login, or cloud-based multi-user support.
- Timetable entries are weekly and do not include holidays or canceled-class scheduling; canceled attendance logs can be entered manually.

Potential future work includes secure multi-user authentication, a cloud database with synchronization, and richer calendar and timetable handling.
