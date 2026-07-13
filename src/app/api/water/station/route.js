import { NextResponse } from "next/server";
import { dbGet } from "@/lib/db";

// Latest reading from the user's water-testing machine (for the Water page).
export async function GET() {
  const latest = await dbGet("SELECT * FROM water_readings ORDER BY id DESC LIMIT 1");
  const nameRow = await dbGet("SELECT value FROM settings WHERE key = 'water_station_name'");
  return NextResponse.json({ latest: latest || null, name: nameRow?.value || "" });
}
