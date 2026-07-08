// OPTIONAL: copy your local demo data (clients, samples, results, invoices,
// users, settings) from the local file DB into your Turso cloud DB.
//
// Run this ONCE, AFTER you have deployed the app at least once (so the tables
// already exist in Turso). Usage (PowerShell):
//
//   $env:TURSO_DATABASE_URL="libsql://your-db.turso.io"
//   $env:TURSO_AUTH_TOKEN="your-token"
//   node scripts/migrate-to-turso.mjs
//
// It uses INSERT OR IGNORE, so running twice won't duplicate rows.

import { createClient } from "@libsql/client";
import path from "node:path";

const URL = process.env.TURSO_DATABASE_URL;
const TOKEN = process.env.TURSO_AUTH_TOKEN;
if (!URL) {
  console.error("Set TURSO_DATABASE_URL (and TURSO_AUTH_TOKEN) first.");
  process.exit(1);
}

const local = createClient({ url: `file:${path.join(process.cwd(), "data", "soil-lab.db")}` });
const remote = createClient({ url: URL, authToken: TOKEN });

const TABLES = ["clients", "samples", "results", "users", "invoices", "settings"];

async function columnsOf(table) {
  const r = await local.execute(`PRAGMA table_info(${table})`);
  return r.rows.map((c) => c.name);
}

for (const table of TABLES) {
  const cols = await columnsOf(table);
  if (!cols.length) { console.log(`- ${table}: skipped (no such table)`); continue; }
  const rows = (await local.execute(`SELECT * FROM ${table}`)).rows;
  let n = 0;
  for (const row of rows) {
    const placeholders = cols.map(() => "?").join(", ");
    const args = cols.map((c) => row[c]);
    await remote.execute({
      sql: `INSERT OR IGNORE INTO ${table} (${cols.join(", ")}) VALUES (${placeholders})`,
      args,
    });
    n++;
  }
  console.log(`- ${table}: ${n} rows copied`);
}

console.log("\n✅ Migration done. Refresh your Vercel app — the data should appear.");
