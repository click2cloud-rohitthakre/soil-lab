import { NextResponse } from "next/server";
import { dbAll, dbRun } from "@/lib/db";

export async function GET() {
  const rows = await dbAll("SELECT key, value FROM settings");
  const out = {};
  for (const r of rows) out[r.key] = r.value;
  // Never expose secret keys; only report whether each is configured.
  out.ai_configured = !!out.ai_api_key;
  out.plantid_configured = !!out.plantid_api_key;
  out.gemini_configured = !!out.gemini_api_key;
  delete out.ai_api_key;
  delete out.plantid_api_key;
  delete out.gemini_api_key;
  return NextResponse.json(out);
}

export async function PUT(request) {
  const b = await request.json();
  for (const [k, v] of Object.entries(b)) {
    await dbRun(
      "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
      [k, String(v ?? "")]
    );
  }
  const rows = await dbAll("SELECT key, value FROM settings");
  const out = {};
  for (const r of rows) out[r.key] = r.value;
  return NextResponse.json(out);
}
