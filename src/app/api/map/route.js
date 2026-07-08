import { NextResponse } from "next/server";
import { dbGet, dbAll } from "@/lib/db";
import { resolveCoords } from "@/lib/geo";
import { computeSoilScore } from "@/lib/soil";

export async function GET() {
  const rows = await dbAll(
    `SELECT s.id, s.sample_code, s.crop_intended, s.status, s.latitude, s.longitude,
            c.name AS client_name, c.village, c.district, c.state
     FROM samples s JOIN clients c ON c.id = s.client_id
     ORDER BY s.id`
  );

  // Count how many samples fall on the same resolved place, to fan them out.
  const seen = {};
  const points = [];
  let located = 0;

  for (const r of rows) {
    let lat = r.latitude;
    let lng = r.longitude;
    let exact = lat != null && lng != null;

    if (!exact) {
      const key = `${r.village || ""}|${r.district || ""}|${r.state || ""}`.toLowerCase();
      const idx = (seen[key] = (seen[key] || 0) + 1) - 1;
      const c = resolveCoords({ village: r.village, district: r.district, state: r.state }, idx);
      if (c) { lat = c[0]; lng = c[1]; }
    }
    if (lat == null || lng == null) continue;

    located += 1;
    const result = await dbGet("SELECT * FROM results WHERE sample_id = ?", [r.id]);
    const score = result ? computeSoilScore(result) : null;

    points.push({
      id: r.id,
      code: r.sample_code,
      client: r.client_name,
      crop: r.crop_intended || "",
      place: [r.village, r.district, r.state].filter(Boolean).join(", "),
      status: r.status,
      lat,
      lng,
      exact,
      score: score ? score.score : null,
      tone: score ? score.tone : null,
    });
  }

  return NextResponse.json({ total: rows.length, located, points });
}
