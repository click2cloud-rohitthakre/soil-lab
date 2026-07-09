"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, StatusBadge } from "@/components/ui";
import { AnimatedNumber, ScoreGauge, DonutChart, BarChart, MiniColumns, DeficiencyChart } from "@/components/charts";

// Gradient KPI scorecard (Power BI style).
function Kpi({ label, value, suffix = "", icon, gradient, sub }) {
  return (
    <div
      className="rounded-xl p-5 text-white shadow-md relative overflow-hidden"
      style={{ background: gradient }}
    >
      <div className="absolute -right-4 -top-4 text-6xl opacity-20 select-none">{icon}</div>
      <div className="text-4xl font-extrabold leading-none">
        <AnimatedNumber value={value} />{suffix}
      </div>
      <div className="mt-2 text-sm font-medium text-white/90">{label}</div>
      {sub && <div className="text-xs text-white/70 mt-0.5">{sub}</div>}
    </div>
  );
}

function Panel({ title, subtitle, children, className = "" }) {
  return (
    <Card className={`p-5 ${className}`}>
      <div className="mb-4">
        <h2 className="font-semibold text-gray-800">{title}</h2>
        {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </Card>
  );
}

export default function InsightsPage() {
  const [an, setAn] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    fetch("/api/analytics").then((r) => r.json()).then(setAn).catch(() => {});
    fetch("/api/stats").then((r) => r.json()).then((d) => setRecent(d.recent || [])).catch(() => {});
  }, []);

  if (!an) return <div className="text-gray-500">Loading analytics…</div>;

  const scoreLabel = an.avgScore >= 80 ? "Excellent" : an.avgScore >= 60 ? "Good" : an.avgScore >= 40 ? "Fair" : "Poor";

  return (
    <div className="space-y-5">
      {/* High-tech header bar */}
      <div
        className="rounded-2xl p-6 text-white shadow-lg relative overflow-hidden"
        style={{ background: "linear-gradient(120deg,#0f2d1c 0%,#123a6b 55%,#1e4fa3 100%)" }}
      >
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 20% 20%, #fff 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
        <div className="relative flex items-center justify-between flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" /> LIVE
              </span>
              <span className="text-xs tracking-[0.25em] text-white/70">AGRIPILOT.AI ANALYTICS</span>
            </div>
            <h1 className="text-3xl font-extrabold mt-2">Soil Intelligence Dashboard</h1>
            <p className="text-white/70 text-sm mt-1">Real-time insights across all clients, samples & lab results</p>
          </div>
          <ScoreGauge score={an.avgScore} label={scoreLabel} tone={an.avgTone} size={120} />
        </div>
      </div>

      {/* KPI scorecards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi label="Total Samples" value={an.totalSamples} icon="🧪" gradient="linear-gradient(135deg,#1e4fa3,#3f7de0)" sub="all time" />
        <Kpi label="Registered Clients" value={an.totalClients} icon="👨‍🌾" gradient="linear-gradient(135deg,#256432,#3d9a50)" sub="farmers & orgs" />
        <Kpi label="Avg Soil Score" value={an.avgScore} suffix="/100" icon="🌱" gradient="linear-gradient(135deg,#0f766e,#14b8a6)" sub={scoreLabel} />
        <Kpi label="Completion Rate" value={an.completionRate} suffix="%" icon="✅" gradient="linear-gradient(135deg,#b45309,#f59e0b)" sub="reports finalised" />
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Panel title="Soil health distribution" subtitle="How samples score overall">
          <DonutChart data={an.scoreDistribution} />
        </Panel>
        <Panel title="Sample status" subtitle="Workflow breakdown">
          <DonutChart
            data={[
              { label: "Completed", value: an.statusCounts.completed, color: "#2f7d40" },
              { label: "Received", value: an.statusCounts.received, color: "#d98a2b" },
              { label: "Testing", value: an.statusCounts.testing, color: "#3f7de0" },
            ]}
          />
        </Panel>
        <Panel title="Samples per month" subtitle="Last 6 months">
          <MiniColumns data={an.monthly} />
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel title="Most common nutrient deficiencies" subtitle="Samples testing low / deficient">
          {an.topDeficiencies.length ? (
            <DeficiencyChart data={an.topDeficiencies} total={an.totalSamples} />
          ) : <p className="text-gray-400 text-sm">No deficiencies recorded.</p>}
        </Panel>
        <Panel title="Top intended crops" subtitle="What clients are growing">
          {an.topCrops.length ? (
            <BarChart data={an.topCrops.map((d) => ({ label: d.label, value: d.value, color: "#3f7de0" }))} />
          ) : <p className="text-gray-400 text-sm">No crop data yet.</p>}
        </Panel>
      </div>

      <Panel title="Average nutrient levels" subtitle="Mean measured values across all tested samples">
        <BarChart
          data={an.nutrientAverages.map((d, i) => ({
            label: `${d.label}${d.unit ? ` (${d.unit})` : ""}`,
            value: d.value,
            color: ["#7c5c33", "#2f7d40", "#3f7de0", "#d98a2b", "#8b5cf6"][i % 5],
          }))}
        />
      </Panel>

      {/* Recent samples */}
      <Panel title="Recent samples" subtitle="Latest lab activity">
        {recent.length ? (
          <div className="divide-y">
            {recent.map((s) => (
              <Link key={s.id} href={`/samples/${s.id}`} className="flex items-center justify-between py-2.5 hover:bg-gray-50 -mx-2 px-2 rounded">
                <div>
                  <span className="font-medium text-gray-800">{s.sample_code}</span>
                  <span className="text-gray-500 text-sm ml-2">{s.client_name}</span>
                </div>
                <StatusBadge status={s.status} />
              </Link>
            ))}
          </div>
        ) : <p className="text-gray-400 text-sm">No samples yet.</p>}
      </Panel>

      <p className="text-center text-xs text-gray-400 pt-2">
        AgriPilot.ai · AI-based Soil Testing Lab · supported by Click2Cloud &amp; Microsoft Research
      </p>
    </div>
  );
}
