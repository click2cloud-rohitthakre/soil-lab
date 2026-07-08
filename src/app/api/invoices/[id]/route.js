import { NextResponse } from "next/server";
import { dbGet, dbRun } from "@/lib/db";

export async function GET(request, { params }) {
  const { id } = await params;
  const invoice = await dbGet(
    `SELECT i.*, c.name AS client_name, c.phone AS client_phone, c.village AS client_village,
            c.district AS client_district, c.state AS client_state,
            s.sample_code AS sample_code
     FROM invoices i
     LEFT JOIN clients c ON c.id = i.client_id
     LEFT JOIN samples s ON s.id = i.sample_id
     WHERE i.id = ?`,
    [Number(id)]
  );
  if (!invoice) return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  return NextResponse.json(invoice);
}

export async function PATCH(request, { params }) {
  const { id } = await params;
  const b = await request.json();
  const existing = await dbGet("SELECT * FROM invoices WHERE id = ?", [Number(id)]);
  if (!existing) return NextResponse.json({ error: "Invoice not found" }, { status: 404 });

  const status = b.status === "paid" ? "paid" : b.status === "unpaid" ? "unpaid" : existing.status;
  const method = b.method !== undefined ? b.method : existing.method;
  const paid_on =
    status === "paid"
      ? existing.paid_on || b.paid_on || new Date().toISOString().slice(0, 10)
      : null;

  await dbRun("UPDATE invoices SET status = ?, method = ?, paid_on = ? WHERE id = ?", [
    status,
    method || null,
    paid_on,
    Number(id),
  ]);
  const row = await dbGet("SELECT * FROM invoices WHERE id = ?", [Number(id)]);
  return NextResponse.json(row);
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  await dbRun("DELETE FROM invoices WHERE id = ?", [Number(id)]);
  return NextResponse.json({ ok: true });
}
