"use client";

import { useEffect, useState } from "react";
import { LineChart } from "@/components/charts";

// Shows how a client's soil health has changed across their tested samples.
// Renders nothing unless the client has 2+ tested samples (a trend needs history).
export default function SoilTrend({ clientId, clientName }) {
  const [points, setPoints] = useState(null);

  useEffect(() => {
    if (!clientId) return;
    fetch(`/api/trends/${clientId}`)
      .then((r) => r.json())
      .then((d) => setPoints(d.points || []))
      .catch(() => setPoints([]));
  }, [clientId]);

  if (!points || points.length < 2) return null;

  const labels = points.map((p) => (p.date ? p.date.slice(0, 10) : p.code));
  const scoreSeries = [{ name: "Soil Health Score", color: "#2f7d40", values: points.map((p) => p.score) }];
  const npkSeries = [
    { name: "Nitrogen", color: "#3f7de0", values: points.map((p) => (p.nitrogen == null ? null : Number(p.nitrogen))) },
    { name: "Phosphorus", color: "#d98a2b", values: points.map((p) => (p.phosphorus == null ? null : Number(p.phosphorus))) },
    { name: "Potassium", color: "#8b5cf6", values: points.map((p) => (p.potassium == null ? null : Number(p.potassium))) },
  ];

  const first = points[0].score;
  const last = points[points.length - 1].score;
  const delta = first != null && last != null ? last - first : null;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <div className="px-5 py-3 text-white flex items-center justify-between flex-wrap gap-2"
        style={{ background: "linear-gradient(120deg,#123a6b,#1f7a4d)" }}>
        <h2 className="font-bold flex items-center gap-2">📈 Soil health trend {clientName ? `— ${clientName}` : ""}</h2>
        {delta != null && (
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${delta >= 0 ? "bg-green-400/90 text-green-950" : "bg-red-400/90 text-red-950"}`}>
            {delta >= 0 ? "▲ +" : "▼ "}{delta} pts since first test
          </span>
        )}
      </div>
      <div className="p-5 space-y-5">
        <p className="text-xs text-gray-500">
          {points.length} tests compare kiye gaye. Har dobara jaanch pe mitti kaise badli — niche dekhein.
        </p>
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-1">Overall score (0–100)</h3>
          <LineChart labels={labels} series={scoreSeries} yMax={100} />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-1">Primary nutrients</h3>
          <LineChart labels={labels} series={npkSeries} unit="kg/ha" />
        </div>
      </div>
    </div>
  );
}
