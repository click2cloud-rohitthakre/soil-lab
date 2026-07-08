import { NextResponse } from "next/server";
import { dbGet, dbAll, dbRun } from "@/lib/db";

export async function GET(_request, { params }) {
  const { id } = await params;
  const client = await dbGet("SELECT * FROM clients WHERE id = ?", [Number(id)]);
  if (!client) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const samples = await dbAll("SELECT * FROM samples WHERE client_id = ? ORDER BY created_at DESC", [Number(id)]);
  return NextResponse.json({ ...client, samples });
}

export async function PUT(request, { params }) {
  const { id } = await params;
  const b = await request.json();
  if (!b.name || !b.name.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }
  await dbRun(
    `UPDATE clients SET name=?, phone=?, email=?, village=?, district=?, state=?, address=?
     WHERE id=?`,
    [
      b.name.trim(),
      b.phone || null,
      b.email || null,
      b.village || null,
      b.district || null,
      b.state || null,
      b.address || null,
      Number(id),
    ]
  );
  const row = await dbGet("SELECT * FROM clients WHERE id = ?", [Number(id)]);
  return NextResponse.json(row);
}

export async function DELETE(_request, { params }) {
  const { id } = await params;
  await dbRun("DELETE FROM clients WHERE id = ?", [Number(id)]);
  return NextResponse.json({ ok: true });
}
