import { NextResponse } from "next/server";
import { dbGet, dbAll, dbRun } from "@/lib/db";

async function setting(key, fallback = "") {
  const row = await dbGet("SELECT value FROM settings WHERE key = ?", [key]);
  return row?.value ?? fallback;
}

async function nextInvoiceNo() {
  const prefix = `${(await setting("invoice_prefix", "INV")) || "INV"}-${new Date().getFullYear()}-`;
  const last = await dbGet(
    "SELECT invoice_no FROM invoices WHERE invoice_no LIKE ? ORDER BY id DESC LIMIT 1",
    [`${prefix}%`]
  );
  let n = 1;
  if (last) {
    const parsed = parseInt(last.invoice_no.slice(prefix.length), 10);
    if (!Number.isNaN(parsed)) n = parsed + 1;
  }
  return prefix + String(n).padStart(4, "0");
}

export async function GET() {
  const invoices = await dbAll(
    `SELECT i.*, c.name AS client_name, s.sample_code AS sample_code
     FROM invoices i
     LEFT JOIN clients c ON c.id = i.client_id
     LEFT JOIN samples s ON s.id = i.sample_id
     ORDER BY i.id DESC`
  );

  const paid = invoices.filter((i) => i.status === "paid");
  const totalRevenue = paid.reduce((s, i) => s + (i.total || 0), 0);
  const outstanding = invoices.filter((i) => i.status !== "paid").reduce((s, i) => s + (i.total || 0), 0);

  // Revenue (paid) for the last 6 months.
  const now = new Date();
  const monthly = [];
  const monthName = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  for (let k = 5; k >= 0; k--) {
    const d = new Date(now.getFullYear(), now.getMonth() - k, 1);
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const value = paid
      .filter((i) => (i.paid_on || i.date || "").startsWith(ym))
      .reduce((s, i) => s + (i.total || 0), 0);
    monthly.push({ label: monthName[d.getMonth()], value: Math.round(value) });
  }
  const thisMonthYm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const thisMonth = paid
    .filter((i) => (i.paid_on || i.date || "").startsWith(thisMonthYm))
    .reduce((s, i) => s + (i.total || 0), 0);

  return NextResponse.json({
    invoices,
    summary: {
      totalRevenue: Math.round(totalRevenue),
      outstanding: Math.round(outstanding),
      thisMonth: Math.round(thisMonth),
      count: invoices.length,
      unpaidCount: invoices.length - paid.length,
      monthly,
    },
  });
}

export async function POST(request) {
  const b = await request.json();
  const amount = Number(b.amount) || 0;
  const taxPct = Number(b.tax_pct) || 0;
  if (amount <= 0) {
    return NextResponse.json({ error: "Amount must be greater than 0" }, { status: 400 });
  }
  const taxAmount = Math.round(amount * (taxPct / 100) * 100) / 100;
  const total = Math.round((amount + taxAmount) * 100) / 100;
  const status = b.status === "paid" ? "paid" : "unpaid";
  const invoiceNo = b.invoice_no?.trim() || (await nextInvoiceNo());

  try {
    const info = await dbRun(
      `INSERT INTO invoices
       (invoice_no, client_id, sample_id, date, description, amount, tax_pct, tax_amount, total, status, method, paid_on, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        invoiceNo,
        b.client_id ? Number(b.client_id) : null,
        b.sample_id ? Number(b.sample_id) : null,
        b.date || new Date().toISOString().slice(0, 10),
        b.description || "Soil testing charges",
        amount,
        taxPct,
        taxAmount,
        total,
        status,
        b.method || null,
        status === "paid" ? (b.paid_on || new Date().toISOString().slice(0, 10)) : null,
        b.notes || null,
      ]
    );
    const row = await dbGet("SELECT * FROM invoices WHERE id = ?", [info.lastInsertRowid]);
    return NextResponse.json(row, { status: 201 });
  } catch (e) {
    if (String(e.message).includes("UNIQUE")) {
      return NextResponse.json({ error: "Invoice number already exists" }, { status: 409 });
    }
    throw e;
  }
}
