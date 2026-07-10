// Fix seeded sample coordinates that landed in the sea — snap them back to
// on-land city centres with tiny jitter. Run with the server STOPPED.
import { createClient } from "@libsql/client";
import path from "node:path";

const URL = process.env.TURSO_DATABASE_URL;
const db = URL
  ? createClient({ url: URL, authToken: process.env.TURSO_AUTH_TOKEN })
  : createClient({ url: `file:${path.join(process.cwd(), "data", "soil-lab.db")}` });

// On-land city centres [lat, lng]
const CITY = {
  // India
  Baramati: [18.15, 74.58], Shirur: [18.83, 74.37], Nashik: [20.0, 73.79], Nagpur: [21.15, 79.09],
  Amravati: [20.93, 77.75], Kolhapur: [16.7, 74.24], Aurangabad: [19.88, 75.34], Solapur: [17.66, 75.9],
  Nanded: [19.15, 77.32], Ludhiana: [30.9, 75.86], Karnal: [29.69, 76.99], Meerut: [28.98, 77.71],
  Indore: [22.72, 75.86], Rajkot: [22.3, 70.8], Guntur: [16.31, 80.44], Warangal: [17.98, 79.6],
  Belagavi: [15.85, 74.5], Coimbatore: [11.02, 76.96], Jaipur: [26.91, 75.79],
  // UAE (nudged inland)
  "Al Ain": [24.19, 55.76], "Liwa Oasis": [23.13, 53.78], Dubai: [25.15, 55.35], Sharjah: [25.32, 55.43],
  Dhaid: [25.29, 55.88], "Ras Al Khaimah": [25.72, 55.98], Fujairah: [25.15, 56.28], Ajman: [25.4, 55.51],
  // Saudi Arabia
  "Al Kharj": [24.15, 47.33], Buraydah: [26.36, 43.98], "Ha'il": [27.52, 41.69], Tabuk: [28.38, 36.57],
  "Al Hofuf": [25.36, 49.59], Abha: [18.22, 42.5], Jazan: [16.97, 42.7], Riyadh: [24.71, 46.68],
  // Oman (nudged inland)
  Nizwa: [22.93, 57.53], Sohar: [24.3, 56.73], Barka: [23.66, 57.92], Salalah: [17.1, 54.12],
  Ibri: [23.22, 56.52], Sur: [22.55, 59.49], Rustaq: [23.39, 57.42], Muscat: [23.58, 58.38],
};

const jit = () => (Math.random() - 0.5) * 0.04; // ±0.02° ≈ ±2 km
const r2 = (n) => Math.round(n * 100) / 100;

const rows = (await db.execute(
  `SELECT s.id, c.village AS city FROM samples s JOIN clients c ON c.id = s.client_id WHERE s.sample_code LIKE 'AG-%'`
)).rows;

let fixed = 0, skipped = 0;
for (const row of rows) {
  const coord = CITY[row.city];
  if (!coord) { skipped++; continue; }
  await db.execute({
    sql: "UPDATE samples SET latitude = ?, longitude = ? WHERE id = ?",
    args: [r2(coord[0] + jit()), r2(coord[1] + jit()), row.id],
  });
  fixed++;
}
console.log(`✅ Fixed ${fixed} sample locations (snapped to land). Skipped ${skipped} (unknown city).`);
