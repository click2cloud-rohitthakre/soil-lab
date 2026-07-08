import { NextResponse } from "next/server";
import { dbAll } from "@/lib/db";
import { computeSoilScore } from "@/lib/soil";

// Soil-health history for one client: every tested sample, oldest → newest,
// with its computed score and key nutrient levels. Powers the trend chart.
export async function GET(_request, { params }) {
  const { clientId } = await params;
  const rows = await dbAll(
    `SELECT s.id, s.sample_code, s.crop_intended, s.received_on,
            r.tested_on, r.ph, r.oc, r.nitrogen, r.phosphorus, r.potassium
     FROM samples s
     JOIN results r ON r.sample_id = s.id
     WHERE s.client_id = ?
     ORDER BY COALESCE(r.tested_on, s.received_on) ASC, s.id ASC`,
    [Number(clientId)]
  );

  const points = rows.map((row) => {
    const score = computeSoilScore(row);
    return {
      id: row.id,
      code: row.sample_code,
      crop: row.crop_intended,
      date: row.tested_on || row.received_on || "",
      score: score ? score.score : null,
      ph: row.ph,
      oc: row.oc,
      nitrogen: row.nitrogen,
      phosphorus: row.phosphorus,
      potassium: row.potassium,
    };
  });

  return NextResponse.json({ points });
}
