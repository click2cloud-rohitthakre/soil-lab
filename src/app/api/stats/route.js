import { NextResponse } from "next/server";
import { dbGet, dbAll } from "@/lib/db";

export async function GET() {
  const clients = (await dbGet("SELECT COUNT(*) AS n FROM clients")).n;
  const samples = (await dbGet("SELECT COUNT(*) AS n FROM samples")).n;
  const pending = (await dbGet("SELECT COUNT(*) AS n FROM samples WHERE status != 'completed'")).n;
  const completed = (await dbGet("SELECT COUNT(*) AS n FROM samples WHERE status = 'completed'")).n;
  const recent = await dbAll(
    `SELECT s.id, s.sample_code, s.status, s.created_at, c.name AS client_name
     FROM samples s JOIN clients c ON c.id = s.client_id
     ORDER BY s.created_at DESC LIMIT 8`
  );
  return NextResponse.json({ clients, samples, pending, completed, recent });
}
