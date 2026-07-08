import { NextResponse } from "next/server";
import { dbGet, dbRun } from "@/lib/db";

export async function GET(_request, { params }) {
  const { id } = await params;
  const sample = await dbGet(
    `SELECT s.*, c.name AS client_name, c.phone AS client_phone,
            c.village AS client_village, c.district AS client_district,
            c.state AS client_state, c.address AS client_address
     FROM samples s JOIN clients c ON c.id = s.client_id
     WHERE s.id = ?`,
    [Number(id)]
  );
  if (!sample) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const result = await dbGet("SELECT * FROM results WHERE sample_id = ?", [Number(id)]);
  return NextResponse.json({ ...sample, result: result || null });
}

export async function PUT(request, { params }) {
  const { id } = await params;
  const b = await request.json();
  const existing = await dbGet("SELECT * FROM samples WHERE id = ?", [Number(id)]);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await dbRun(
    `UPDATE samples SET collected_on=?, field_name=?, survey_no=?, area_acres=?,
       crop_intended=?, depth_cm=?, soil_type=?, irrigation=?, status=?
     WHERE id=?`,
    [
      b.collected_on ?? existing.collected_on,
      b.field_name ?? existing.field_name,
      b.survey_no ?? existing.survey_no,
      b.area_acres != null && b.area_acres !== "" ? Number(b.area_acres) : existing.area_acres,
      b.crop_intended ?? existing.crop_intended,
      b.depth_cm ?? existing.depth_cm,
      b.soil_type ?? existing.soil_type,
      b.irrigation ?? existing.irrigation,
      b.status ?? existing.status,
      Number(id),
    ]
  );
  const row = await dbGet("SELECT * FROM samples WHERE id = ?", [Number(id)]);
  return NextResponse.json(row);
}

export async function DELETE(_request, { params }) {
  const { id } = await params;
  await dbRun("DELETE FROM samples WHERE id = ?", [Number(id)]);
  return NextResponse.json({ ok: true });
}
