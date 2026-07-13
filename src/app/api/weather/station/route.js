import { NextResponse } from "next/server";
import { dbGet } from "@/lib/db";

// Latest reading from the user's own weather station (for the Weather page).
export async function GET() {
  const latest = await dbGet("SELECT * FROM weather_readings ORDER BY id DESC LIMIT 1");
  const nameRow = await dbGet("SELECT value FROM settings WHERE key = 'weather_station_name'");
  return NextResponse.json({ latest: latest || null, name: nameRow?.value || "" });
}
