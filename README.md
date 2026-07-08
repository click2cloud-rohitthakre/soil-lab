# 🌱 Soil Lab

A web app for managing a soil testing laboratory: clients, samples, test results,
and printable soil health reports with fertilizer recommendations.

## Features

- **Clients** — register farmers/clients with contact and location details.
- **Samples** — log incoming soil samples with an auto-generated code (e.g. `SL-2026-0001`),
  crop, field, depth, soil type, and workflow status.
- **Test results** — record 12 parameters (pH, EC, organic carbon, N-P-K, S, and
  micronutrients Zn/Fe/Mn/Cu/B) with automatic Low/Medium/High ratings as you type.
- **Reports** — a print-ready A4 Soil Health Report with your lab letterhead,
  results table with ratings, and tailored recommendations. Use the browser's
  "Save as PDF" to export.
- **Settings** — set your lab name, address, and contact for the report letterhead.

## Requirements

- Node.js 22.5 or newer (uses the built-in `node:sqlite`, no compiler needed).

## Running the app

```bash
npm install      # first time only
npm run dev      # start the app
```

Then open **http://localhost:3000** in your browser.

For everyday lab use (faster), build once and start in production mode:

```bash
npm run build
npm run start
```

## Data & backups

All data lives in a single SQLite file at **`data/soil-lab.db`**.
To back up, just copy that file. To start fresh, delete it (a new empty
database is created automatically on next launch).

## First steps

1. Go to **Settings** and enter your lab's name and address.
2. Add a **Client**.
3. Register a **Sample** for that client.
4. Open the sample, enter **test results**, and click **View report** to print.
