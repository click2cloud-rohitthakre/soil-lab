// Seed ~1000 demo clients across India, UAE, Saudi Arabia & Oman,
// with soil tests (sample + results) done for a portion of them.
// Run with the server STOPPED (SQLite lock):  node scripts/seed-clients.mjs
import { createClient } from "@libsql/client";
import path from "node:path";

const URL = process.env.TURSO_DATABASE_URL;
const db = URL
  ? createClient({ url: URL, authToken: process.env.TURSO_AUTH_TOKEN })
  : createClient({ url: `file:${path.join(process.cwd(), "data", "soil-lab.db")}` });

const rand = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rand(a, b + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const jit = (v) => v + rand(-0.02, 0.02); // ~±2 km, stays on land
const r2 = (n) => Math.round(n * 100) / 100;

// [city, region, state/country, lat, lng]
const PLACES = {
  India: [
    ["Baramati", "Pune", "Maharashtra", 18.15, 74.58],
    ["Shirur", "Pune", "Maharashtra", 18.83, 74.37],
    ["Nashik", "Nashik", "Maharashtra", 20.0, 73.79],
    ["Nagpur", "Nagpur", "Maharashtra", 21.15, 79.09],
    ["Amravati", "Amravati", "Maharashtra", 20.93, 77.75],
    ["Kolhapur", "Kolhapur", "Maharashtra", 16.7, 74.24],
    ["Aurangabad", "Aurangabad", "Maharashtra", 19.88, 75.34],
    ["Solapur", "Solapur", "Maharashtra", 17.66, 75.9],
    ["Nanded", "Nanded", "Maharashtra", 19.15, 77.32],
    ["Ludhiana", "Ludhiana", "Punjab", 30.9, 75.86],
    ["Karnal", "Karnal", "Haryana", 29.69, 76.99],
    ["Meerut", "Meerut", "Uttar Pradesh", 28.98, 77.71],
    ["Indore", "Indore", "Madhya Pradesh", 22.72, 75.86],
    ["Rajkot", "Rajkot", "Gujarat", 22.3, 70.8],
    ["Guntur", "Guntur", "Andhra Pradesh", 16.31, 80.44],
    ["Warangal", "Warangal", "Telangana", 17.98, 79.6],
    ["Belagavi", "Belagavi", "Karnataka", 15.85, 74.5],
    ["Coimbatore", "Coimbatore", "Tamil Nadu", 11.02, 76.96],
    ["Ludhiana", "Bathinda", "Punjab", 30.21, 74.94],
    ["Jaipur", "Jaipur", "Rajasthan", 26.91, 75.79],
  ],
  UAE: [
    ["Al Ain", "Abu Dhabi", "UAE", 24.21, 55.74],
    ["Liwa Oasis", "Abu Dhabi", "UAE", 23.13, 53.78],
    ["Dubai", "Dubai", "UAE", 25.2, 55.27],
    ["Sharjah", "Sharjah", "UAE", 25.35, 55.39],
    ["Dhaid", "Sharjah", "UAE", 25.29, 55.88],
    ["Ras Al Khaimah", "Ras Al Khaimah", "UAE", 25.79, 55.94],
    ["Fujairah", "Fujairah", "UAE", 25.13, 56.33],
    ["Ajman", "Ajman", "UAE", 25.41, 55.44],
  ],
  "Saudi Arabia": [
    ["Al Kharj", "Riyadh", "Saudi Arabia", 24.15, 47.33],
    ["Buraydah", "Al-Qassim", "Saudi Arabia", 26.36, 43.98],
    ["Ha'il", "Ha'il", "Saudi Arabia", 27.52, 41.69],
    ["Tabuk", "Tabuk", "Saudi Arabia", 28.38, 36.57],
    ["Al Hofuf", "Eastern Province", "Saudi Arabia", 25.36, 49.59],
    ["Abha", "Asir", "Saudi Arabia", 18.22, 42.5],
    ["Jazan", "Jazan", "Saudi Arabia", 16.89, 42.55],
    ["Riyadh", "Riyadh", "Saudi Arabia", 24.71, 46.68],
  ],
  Oman: [
    ["Nizwa", "Ad Dakhiliyah", "Oman", 22.93, 57.53],
    ["Sohar", "Al Batinah North", "Oman", 24.34, 56.71],
    ["Barka", "Al Batinah South", "Oman", 23.68, 57.89],
    ["Salalah", "Dhofar", "Oman", 17.02, 54.09],
    ["Ibri", "Ad Dhahirah", "Oman", 23.22, 56.52],
    ["Sur", "Ash Sharqiyah South", "Oman", 22.57, 59.53],
    ["Rustaq", "Al Batinah South", "Oman", 23.39, 57.42],
    ["Muscat", "Muscat", "Oman", 23.59, 58.41],
  ],
};

const NAMES = {
  India: {
    first: ["Ramesh", "Suresh", "Anil", "Sunil", "Vijay", "Sanjay", "Prakash", "Mahesh", "Rahul", "Amit", "Pravin", "Nitin", "Deepak", "Ashok", "Vinod", "Santosh", "Bharat", "Kailash", "Sunita", "Kavita", "Pooja", "Anita", "Rekha", "Ganesh"],
    last: ["Patil", "Pawar", "Deshmukh", "Jadhav", "Shinde", "Gaikwad", "Kulkarni", "Chavan", "More", "Sawant", "Kumar", "Singh", "Sharma", "Verma", "Yadav", "Reddy", "Rao", "Naidu", "Gowda", "Thakre"],
  },
  arab: {
    first: ["Mohammed", "Ahmed", "Ali", "Khalid", "Saeed", "Rashid", "Sultan", "Abdullah", "Yousuf", "Omar", "Hassan", "Faisal", "Nasser", "Salim", "Hamad", "Majid", "Talib", "Fahad"],
    last: {
      UAE: ["Al Falasi", "Al Marri", "Al Suwaidi", "Al Ketbi", "Al Mansoori", "Al Shamsi", "Al Nuaimi"],
      "Saudi Arabia": ["Al Ghamdi", "Al Qahtani", "Al Otaibi", "Al Shammari", "Al Harbi", "Al Dossari", "Al Mutairi"],
      Oman: ["Al Balushi", "Al Harthi", "Al Riyami", "Al Habsi", "Al Amri", "Al Maskari", "Al Saadi"],
    },
  },
};

const PHONE = {
  India: () => "+91 9" + ri(100000000, 999999999),
  UAE: () => "+971 5" + ri(10000000, 99999999),
  "Saudi Arabia": () => "+966 5" + ri(10000000, 99999999),
  Oman: () => "+968 9" + ri(1000000, 9999999),
};

const CROPS = ["Wheat", "Cotton", "Sugarcane", "Rice (Paddy)", "Tomato", "Onion", "Maize", "Soybean", "Chickpea (Gram)", "Groundnut", "Date Palm", "Alfalfa", "Barley", "Potato", "Chilli", "Banana", "Mango"];
const SOILS = ["Black", "Red", "Alluvial", "Sandy", "Loamy", "Clayey", "Saline"];
const IRR = ["Drip", "Sprinkler", "Canal", "Borewell", "Flood", "Rainfed"];

function nameFor(country) {
  if (country === "India") return `${pick(NAMES.India.first)} ${pick(NAMES.India.last)}`;
  return `${pick(NAMES.arab.first)} ${pick(NAMES.arab.last[country])}`;
}

// weighted country distribution → 1000 total
const PLAN = [["India", 550], ["UAE", 170], ["Saudi Arabia", 170], ["Oman", 110]];

function soilResult() {
  return {
    ph: r2(rand(5.6, 8.6)),
    ec: r2(rand(0.2, 2.2)),
    oc: r2(rand(0.25, 1.1)),
    nitrogen: ri(150, 520),
    phosphorus: ri(7, 42),
    potassium: ri(90, 360),
    sulphur: r2(rand(4, 26)),
    zinc: r2(rand(0.3, 1.6)),
    iron: r2(rand(3, 11)),
    manganese: r2(rand(1, 8)),
    copper: r2(rand(0.2, 2)),
    boron: r2(rand(0.3, 1.4)),
  };
}

const CY = new Date().getFullYear();
function dateThisYear() {
  const m = ri(1, 7), d = ri(1, 28);
  return `${CY}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

let created = 0, tests = 0;
let seq = 2000; // sample codes start high to avoid clashing with existing

for (const [country, count] of PLAN) {
  for (let i = 0; i < count; i++) {
    const place = pick(PLACES[country]);
    const [city, region, state, lat, lng] = place;
    const name = nameFor(country);
    const cRes = await db.execute({
      sql: `INSERT INTO clients (name, phone, email, village, district, state, address) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [name, PHONE[country](), null, city, region, state, `${city}, ${region}, ${state}`],
    });
    created++;
    const clientId = Number(cRes.lastInsertRowid);

    // ~45% get a completed soil test
    if (Math.random() < 0.45) {
      seq++;
      const code = `AG-${CY}-${seq}`;
      const sRes = await db.execute({
        sql: `INSERT INTO samples (sample_code, client_id, received_on, crop_intended, soil_type, irrigation, latitude, longitude, status)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'completed')`,
        args: [code, clientId, dateThisYear(), pick(CROPS), pick(SOILS), pick(IRR), r2(jit(lat)), r2(jit(lng))],
      });
      const sampleId = Number(sRes.lastInsertRowid);
      const v = soilResult();
      await db.execute({
        sql: `INSERT INTO results (sample_id, tested_on, ph, ec, oc, nitrogen, phosphorus, potassium, sulphur, zinc, iron, manganese, copper, boron, analyst)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Lab')`,
        args: [sampleId, dateThisYear(), v.ph, v.ec, v.oc, v.nitrogen, v.phosphorus, v.potassium, v.sulphur, v.zinc, v.iron, v.manganese, v.copper, v.boron],
      });
      tests++;
    }
    if (created % 100 === 0) console.log(`  ${created} clients…`);
  }
}

const tc = (await db.execute("SELECT COUNT(*) AS n FROM clients")).rows[0].n;
const ts = (await db.execute("SELECT COUNT(*) AS n FROM samples")).rows[0].n;
console.log(`\n✅ Added ${created} clients (${tests} with soil tests). Totals now: ${tc} clients, ${ts} samples.`);
