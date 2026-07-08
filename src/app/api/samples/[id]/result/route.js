import { NextResponse } from "next/server";
import { dbGet, dbRun } from "@/lib/db";
import { validateResult } from "@/lib/soil";

const FIELDS = [
  "ph", "ec", "oc", "nitrogen", "phosphorus", "potassium",
  "sulphur", "zinc", "iron", "manganese", "copper", "boron",
];

function toNum(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
}

// Upsert the test result for a sample and mark the sample completed.
export async function PUT(request, { params }) {
  const { id } = await params;
  const sampleId = Number(id);
  const sample = await dbGet("SELECT id FROM samples WHERE id = ?", [sampleId]);
  if (!sample) return NextResponse.json({ error: "Sample not found" }, { status: 404 });

  const b = await request.json();

  // Reject physically impossible values so bad data never enters the database.
  const errors = validateResult(b);
  if (errors.length) {
    const msg = errors
      .map((e) => `${e.label}: ${e.value} (allowed ${e.min}–${e.max})`)
      .join("; ");
    return NextResponse.json({ error: `Out-of-range values — ${msg}`, fields: errors.map((e) => e.key) }, { status: 400 });
  }

  const values = FIELDS.map((f) => toNum(b[f]));
  const testedOn = b.tested_on || null;
  const remarks = b.remarks || null;
  const analyst = b.analyst || null;

  const existing = await dbGet("SELECT id FROM results WHERE sample_id = ?", [sampleId]);
  if (existing) {
    await dbRun(
      `UPDATE results SET tested_on=COALESCE(?, tested_on),
         ph=?, ec=?, oc=?, nitrogen=?, phosphorus=?, potassium=?,
         sulphur=?, zinc=?, iron=?, manganese=?, copper=?, boron=?,
         remarks=?, analyst=?
       WHERE sample_id=?`,
      [testedOn, ...values, remarks, analyst, sampleId]
    );
  } else {
    await dbRun(
      `INSERT INTO results
        (sample_id, tested_on, ph, ec, oc, nitrogen, phosphorus, potassium,
         sulphur, zinc, iron, manganese, copper, boron, remarks, analyst)
       VALUES (?, COALESCE(?, date('now')), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [sampleId, testedOn, ...values, remarks, analyst]
    );
  }

  await dbRun("UPDATE samples SET status='completed' WHERE id=?", [sampleId]);

  const result = await dbGet("SELECT * FROM results WHERE sample_id = ?", [sampleId]);
  return NextResponse.json(result);
}
