import { NextResponse } from "next/server";
import { dbGet, dbRun } from "@/lib/db";

// Your own weather station posts live readings here.
// Auth: header  x-api-key: <weather_station_key>  (or ?key=)
// Body: { temperature, humidity, rainfall, wind_speed, pressure }
function toNum(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
}

export async function POST(request) {
  const url = new URL(request.url);
  const provided = request.headers.get("x-api-key") || url.searchParams.get("key") || "";
  const row = await dbGet("SELECT value FROM settings WHERE key = 'weather_station_key'");
  const expected = row?.value || "";
  if (!expected || provided !== expected) {
    return NextResponse.json({ error: "Invalid or missing API key" }, { status: 401 });
  }
  let b;
  try { b = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 }); }

  await dbRun(
    "INSERT INTO weather_readings (temperature, humidity, rainfall, wind_speed, pressure, source) VALUES (?, ?, ?, ?, ?, ?)",
    [toNum(b.temperature ?? b.temp), toNum(b.humidity), toNum(b.rainfall ?? b.rain), toNum(b.wind_speed ?? b.wind), toNum(b.pressure), (b.source || "station").toString().slice(0, 40)]
  );
  return NextResponse.json({ ok: true, message: "Reading saved" });
}
