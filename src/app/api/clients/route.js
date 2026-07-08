import { NextResponse } from "next/server";
import { dbGet, dbAll, dbRun } from "@/lib/db";

export async function GET() {
  const rows = await dbAll(
    `SELECT c.*, COUNT(s.id) AS sample_count
     FROM clients c
     LEFT JOIN samples s ON s.client_id = c.id
     GROUP BY c.id
     ORDER BY c.name COLLATE NOCASE`
  );
  return NextResponse.json(rows);
}

export async function POST(request) {
  const b = await request.json();
  if (!b.name || !b.name.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }
  const info = await dbRun(
    `INSERT INTO clients (name, phone, email, village, district, state, address)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      b.name.trim(),
      b.phone || null,
      b.email || null,
      b.village || null,
      b.district || null,
      b.state || null,
      b.address || null,
    ]
  );
  const row = await dbGet("SELECT * FROM clients WHERE id = ?", [info.lastInsertRowid]);
  return NextResponse.json(row, { status: 201 });
}
