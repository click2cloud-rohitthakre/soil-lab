import { NextResponse } from "next/server";
import { dbGet, dbRun } from "@/lib/db";

// Your water-testing machine (e.g. Raspberry Pi) posts live readings here.
// Auth: header  x-api-key: <water_station_key>  (or ?key=)
// Body: { ph, ec, temp, orp, turbidity, dissolved_oxygen }
function toNum(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
}

export async function POST(request) {
  const url = new URL(request.url);
  const provided = request.headers.get("x-api-key") || url.searchParams.get("key") || "";
  const row = await dbGet("SELECT value FROM settings WHERE key = 'water_station_key'");
  const expected = row?.value || "";
  if (!expected || provided !== expected) {
    return NextResponse.json({ error: "Invalid or missing API key" }, { status: 401 });
  }
  let b;
  try { b = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 }); }

  await dbRun(
    "INSERT INTO water_readings (ph, ec, temp, orp, turbidity, dissolved_oxygen, source) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [
      toNum(b.ph),
      toNum(b.ec),
      toNum(b.temp ?? b.temperature),
      toNum(b.orp),
      toNum(b.turbidity),
      toNum(b.dissolved_oxygen ?? b.do ?? b.do_mgl),
      (b.source || "machine").toString().slice(0, 40),
    ]
  );
  return NextResponse.json({ ok: true, message: "Water reading saved" });
}
