import { NextResponse } from "next/server";
import { dbGet, dbAll, dbRun } from "@/lib/db";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const q = searchParams.get("q");

  let sql = `SELECT s.*, c.name AS client_name, c.village AS client_village,
                    (SELECT COUNT(*) FROM results r WHERE r.sample_id = s.id) AS has_result
             FROM samples s
             JOIN clients c ON c.id = s.client_id`;
  const where = [];
  const args = [];
  if (status && status !== "all") {
    where.push("s.status = ?");
    args.push(status);
  }
  if (q) {
    where.push("(s.sample_code LIKE ? OR c.name LIKE ?)");
    args.push(`%${q}%`, `%${q}%`);
  }
  if (where.length) sql += " WHERE " + where.join(" AND ");
  sql += " ORDER BY s.created_at DESC";

  const rows = await dbAll(sql, args);
  return NextResponse.json(rows);
}

// Generate a sequential sample code like SL-2026-0001.
async function nextSampleCode() {
  const year = new Date().getFullYear();
  const prefix = `SL-${year}-`;
  const last = await dbGet(
    "SELECT sample_code FROM samples WHERE sample_code LIKE ? ORDER BY id DESC LIMIT 1",
    [`${prefix}%`]
  );
  let n = 1;
  if (last) {
    const parsed = parseInt(last.sample_code.slice(prefix.length), 10);
    if (!Number.isNaN(parsed)) n = parsed + 1;
  }
  return prefix + String(n).padStart(4, "0");
}

export async function POST(request) {
  const b = await request.json();
  if (!b.client_id) {
    return NextResponse.json({ error: "Client is required" }, { status: 400 });
  }
  const code = b.sample_code?.trim() || (await nextSampleCode());
  try {
    const info = await dbRun(
      `INSERT INTO samples
       (sample_code, client_id, collected_on, field_name, survey_no, area_acres,
        crop_intended, depth_cm, soil_type, irrigation, latitude, longitude, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'received')`,
      [
        code,
        Number(b.client_id),
        b.collected_on || null,
        b.field_name || null,
        b.survey_no || null,
        b.area_acres ? Number(b.area_acres) : null,
        b.crop_intended || null,
        b.depth_cm || null,
        b.soil_type || null,
        b.irrigation || null,
        b.latitude != null && b.latitude !== "" ? Number(b.latitude) : null,
        b.longitude != null && b.longitude !== "" ? Number(b.longitude) : null,
      ]
    );
    const row = await dbGet("SELECT * FROM samples WHERE id = ?", [info.lastInsertRowid]);
    return NextResponse.json(row, { status: 201 });
  } catch (e) {
    if (String(e.message).includes("UNIQUE")) {
      return NextResponse.json({ error: "Sample code already exists" }, { status: 409 });
    }
    throw e;
  }
}
