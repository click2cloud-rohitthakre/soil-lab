import { createClient } from "@libsql/client";
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";

// Database connection.
// - Production (Vercel): set TURSO_DATABASE_URL + TURSO_AUTH_TOKEN (Turso cloud SQLite).
// - Local dev: falls back to a libSQL file at ./data/soil-lab.db (same SQLite file
//   the app used before, so existing local data is preserved).
const TURSO_URL = process.env.TURSO_DATABASE_URL;
const TURSO_TOKEN = process.env.TURSO_AUTH_TOKEN;

function makeClient() {
  if (TURSO_URL) {
    return createClient({ url: TURSO_URL, authToken: TURSO_TOKEN });
  }
  // Local file DB
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  return createClient({ url: `file:${path.join(dataDir, "soil-lab.db")}` });
}

// Reuse a single client + init across module reloads (dev) and warm instances (prod).
const g = globalThis;
export const client = g.__soilLabClient ?? (g.__soilLabClient = makeClient());

const SCHEMA = `
CREATE TABLE IF NOT EXISTS clients (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  phone         TEXT,
  email         TEXT,
  village       TEXT,
  district      TEXT,
  state         TEXT,
  address       TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS samples (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  sample_code    TEXT NOT NULL UNIQUE,
  client_id      INTEGER NOT NULL,
  collected_on   TEXT,
  received_on    TEXT NOT NULL DEFAULT (date('now')),
  field_name     TEXT,
  survey_no      TEXT,
  area_acres     REAL,
  crop_intended  TEXT,
  depth_cm       TEXT,
  soil_type      TEXT,
  irrigation     TEXT,
  latitude       REAL,
  longitude      REAL,
  status         TEXT NOT NULL DEFAULT 'received',
  created_at     TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS results (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  sample_id      INTEGER NOT NULL UNIQUE,
  tested_on      TEXT NOT NULL DEFAULT (date('now')),
  ph             REAL, ec REAL, oc REAL,
  nitrogen       REAL, phosphorus REAL, potassium REAL,
  sulphur        REAL, zinc REAL, iron REAL, manganese REAL, copper REAL, boron REAL,
  remarks        TEXT,
  analyst        TEXT,
  created_at     TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (sample_id) REFERENCES samples(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_samples_client ON samples(client_id);
CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT
);
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name          TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS invoices (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_no   TEXT NOT NULL UNIQUE,
  client_id    INTEGER,
  sample_id    INTEGER,
  date         TEXT NOT NULL DEFAULT (date('now')),
  description  TEXT,
  amount       REAL NOT NULL DEFAULT 0,
  tax_pct      REAL NOT NULL DEFAULT 0,
  tax_amount   REAL NOT NULL DEFAULT 0,
  total        REAL NOT NULL DEFAULT 0,
  status       TEXT NOT NULL DEFAULT 'unpaid',
  method       TEXT,
  paid_on      TEXT,
  notes        TEXT,
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL,
  FOREIGN KEY (sample_id) REFERENCES samples(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE TABLE IF NOT EXISTS scan_logs (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  type        TEXT,
  username    TEXT,
  ip          TEXT,
  device      TEXT,
  user_agent  TEXT,
  lat         REAL,
  lng         REAL,
  place       TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_scanlogs_created ON scan_logs(created_at);
CREATE TABLE IF NOT EXISTS feedback (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  context     TEXT,
  rating      INTEGER,
  comment     TEXT,
  username    TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS weather_readings (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  temperature  REAL,
  humidity     REAL,
  rainfall     REAL,
  wind_speed   REAL,
  pressure     REAL,
  source       TEXT,
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS water_readings (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  ph                REAL,
  ec                REAL,
  temp              REAL,
  orp               REAL,
  turbidity         REAL,
  dissolved_oxygen  REAL,
  source            TEXT,
  created_at        TEXT NOT NULL DEFAULT (datetime('now'))
);
`;

async function initDb() {
  await client.executeMultiple(SCHEMA);

  // Migrations for older databases (ALTER throws if the column already exists).
  for (const col of ["latitude REAL", "longitude REAL"]) {
    try { await client.execute(`ALTER TABLE samples ADD COLUMN ${col}`); } catch { /* exists */ }
  }

  // Seed default lab identity + billing defaults.
  const defaults = {
    lab_name: "Soil Testing Laboratory",
    lab_address: "Your lab address, City, State - PIN",
    lab_contact: "Phone: 0000000000  |  Email: lab@example.com",
    report_signatory: "Rohit Thakre",
    device_api_key: "agri-" + crypto.randomBytes(8).toString("hex"),
    test_price: "500",
    gst_pct: "0",
    invoice_prefix: "INV",
    business_gstin: "",
    // Personal weather-station integration
    weather_station_key: "wx-" + crypto.randomBytes(8).toString("hex"),
    weather_station_name: "",
    // Water-testing machine integration
    water_station_key: "wt-" + crypto.randomBytes(8).toString("hex"),
    water_station_name: "",
  };
  for (const [k, v] of Object.entries(defaults)) {
    await client.execute({
      sql: "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO NOTHING",
      args: [k, v],
    });
  }
}

// Run schema init exactly once per instance; every query awaits it first.
export function ready() {
  return (g.__soilLabReady ??= initDb());
}

// ---- Async query helpers (replace the old sync db.prepare(...).get/all/run) ----
export async function dbGet(sql, args = []) {
  await ready();
  const r = await client.execute({ sql, args });
  return r.rows[0] || null;
}
export async function dbAll(sql, args = []) {
  await ready();
  const r = await client.execute({ sql, args });
  return r.rows;
}
export async function dbRun(sql, args = []) {
  await ready();
  const r = await client.execute({ sql, args });
  return {
    lastInsertRowid: r.lastInsertRowid != null ? Number(r.lastInsertRowid) : null,
    rowsAffected: r.rowsAffected,
  };
}
