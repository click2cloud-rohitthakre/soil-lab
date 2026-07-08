import { NextResponse } from "next/server";
import { dbGet, dbAll } from "@/lib/db";
import { rateParameter, computeSoilScore, getParameters } from "@/lib/soil";

export async function GET() {
  // Status split
  const statusRows = await dbAll("SELECT status, COUNT(*) AS n FROM samples GROUP BY status");
  const statusCounts = { received: 0, testing: 0, completed: 0 };
  for (const r of statusRows) statusCounts[r.status] = r.n;

  // All results (used for deficiency frequency + average score)
  const results = await dbAll("SELECT * FROM results");

  // Deficiency frequency per nutrient (count of "bad" ratings)
  const params = getParameters();
  const defCounts = params.map((p) => {
    let count = 0;
    for (const res of results) {
      const rating = rateParameter(p.key, res[p.key]);
      if (rating && rating.tone === "bad") count += 1;
    }
    return { key: p.key, label: p.label, value: count };
  });
  const topDeficiencies = defCounts
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  // Average soil health score across scored results
  let scoreSum = 0;
  let scoreN = 0;
  for (const res of results) {
    const s = computeSoilScore(res);
    if (s) { scoreSum += s.score; scoreN += 1; }
  }
  const avgScore = scoreN ? Math.round(scoreSum / scoreN) : 0;
  let avgTone = "bad";
  if (avgScore >= 60) avgTone = "good";
  else if (avgScore >= 40) avgTone = "warn";

  // Monthly sample trend (last 6 months)
  const monthRows = await dbAll(
    `SELECT strftime('%Y-%m', COALESCE(received_on, created_at)) AS ym, COUNT(*) AS n
     FROM samples GROUP BY ym`
  );
  const monthMap = {};
  for (const r of monthRows) monthMap[r.ym] = r.n;

  const now = (await dbGet("SELECT strftime('%Y-%m', 'now') AS ym")).ym;
  const [y, m] = now.split("-").map(Number);
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthly = [];
  for (let i = 5; i >= 0; i--) {
    let mm = m - i;
    let yy = y;
    while (mm <= 0) { mm += 12; yy -= 1; }
    const key = `${yy}-${String(mm).padStart(2, "0")}`;
    monthly.push({ label: MONTHS[mm - 1], value: monthMap[key] || 0 });
  }

  // Score distribution buckets
  const dist = { Poor: 0, Fair: 0, Good: 0, Excellent: 0 };
  for (const res of results) {
    const s = computeSoilScore(res);
    if (!s) continue;
    if (s.score >= 80) dist.Excellent += 1;
    else if (s.score >= 60) dist.Good += 1;
    else if (s.score >= 40) dist.Fair += 1;
    else dist.Poor += 1;
  }
  const scoreDistribution = [
    { label: "Excellent", value: dist.Excellent, color: "#2f7d40" },
    { label: "Good", value: dist.Good, color: "#5bb56a" },
    { label: "Fair", value: dist.Fair, color: "#d98a2b" },
    { label: "Poor", value: dist.Poor, color: "#d1342b" },
  ];

  // Average value of key nutrients across results
  const avg = (key) => {
    const vals = results.map((r) => r[key]).filter((v) => v !== null && v !== undefined);
    if (!vals.length) return 0;
    return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 100) / 100;
  };
  const nutrientAverages = [
    { label: "pH", value: avg("ph"), unit: "" },
    { label: "Organic C", value: avg("oc"), unit: "%" },
    { label: "Nitrogen", value: avg("nitrogen"), unit: "kg/ha" },
    { label: "Phosphorus", value: avg("phosphorus"), unit: "kg/ha" },
    { label: "Potassium", value: avg("potassium"), unit: "kg/ha" },
  ];

  // Top intended crops
  const cropRows = await dbAll(
    `SELECT crop_intended AS crop, COUNT(*) AS n FROM samples
     WHERE crop_intended IS NOT NULL AND crop_intended != ''
     GROUP BY LOWER(crop_intended) ORDER BY n DESC LIMIT 6`
  );
  const topCrops = cropRows.map((r) => ({ label: r.crop, value: r.n }));

  // Totals for KPI scorecards
  const totalClients = (await dbGet("SELECT COUNT(*) AS n FROM clients")).n;
  const totalSamples = (await dbGet("SELECT COUNT(*) AS n FROM samples")).n;
  const completionRate = totalSamples
    ? Math.round((statusCounts.completed / totalSamples) * 100)
    : 0;

  return NextResponse.json({
    statusCounts,
    topDeficiencies,
    avgScore,
    avgTone,
    monthly,
    scoreDistribution,
    nutrientAverages,
    topCrops,
    totalClients,
    totalSamples,
    completionRate,
  });
}
