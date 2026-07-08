import { NextResponse } from "next/server";
import { dbGet, dbRun } from "@/lib/db";
import { validateResult } from "@/lib/soil";

const FIELDS = ["ph", "ec", "oc", "nitrogen", "phosphorus", "potassium", "sulphur", "zinc", "iron", "manganese", "copper", "boron"];

function toNum(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
}

async function getKey() {
  const row = await dbGet("SELECT value FROM settings WHERE key = 'device_api_key'");
  return row?.value || "";
}

// Companion software / machine gateway posts readings here to auto-fill a sample.
// Auth: header  x-api-key: <key>  OR  ?key=<key>  (key set in Settings).
// Body: { sample_code: "SL-2026-0001", ph, ec, oc, nitrogen, ... , analyst? }
export async function POST(request) {
  const url = new URL(request.url);
  const provided = request.headers.get("x-api-key") || url.searchParams.get("key") || "";
  const expected = await getKey();
  if (!expected || provided !== expected) {
    return NextResponse.json({ error: "Invalid or missing API key" }, { status: 401 });
  }

  let b;
  try { b = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 }); }

  const code = (b.sample_code || b.sampleCode || "").trim();
  if (!code) return NextResponse.json({ error: "sample_code is required" }, { status: 400 });

  const sample = await dbGet("SELECT id FROM samples WHERE sample_code = ?", [code]);
  if (!sample) return NextResponse.json({ error: `Sample ${code} not found` }, { status: 404 });

  const errors = validateResult(b);
  if (errors.length) {
    return NextResponse.json({ error: "Out-of-range values", fields: errors.map((e) => e.key) }, { status: 400 });
  }

  const values = FIELDS.map((f) => toNum(b[f]));
  const analyst = b.analyst || "Device";
  const existing = await dbGet("SELECT id FROM results WHERE sample_id = ?", [sample.id]);
  if (existing) {
    await dbRun(
      `UPDATE results SET ph=?, ec=?, oc=?, nitrogen=?, phosphorus=?, potassium=?,
         sulphur=?, zinc=?, iron=?, manganese=?, copper=?, boron=?, analyst=?
       WHERE sample_id=?`,
      [...values, analyst, sample.id]
    );
  } else {
    await dbRun(
      `INSERT INTO results
        (sample_id, tested_on, ph, ec, oc, nitrogen, phosphorus, potassium,
         sulphur, zinc, iron, manganese, copper, boron, analyst)
       VALUES (?, date('now'), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [sample.id, ...values, analyst]
    );
  }
  await dbRun("UPDATE samples SET status='completed' WHERE id=?", [sample.id]);

  return NextResponse.json({ ok: true, sample_code: code, message: "Readings saved" });
}
