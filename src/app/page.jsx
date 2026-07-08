"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, StatusBadge } from "@/components/ui";
import HeroScene from "@/components/HeroScene";
import FarmBackdrop from "@/components/FarmBackdrop";
import { AnimatedNumber, ScoreGauge, DonutChart, BarChart, MiniColumns, DeficiencyChart } from "@/components/charts";

// Chooses the hero visual: a background video (/hero.mp4) if present,
// else a machine photo (/machine.jpg|png), else the drawn illustration.
function HeroImage() {
  const [mode, setMode] = useState("loading"); // loading | video | image | svg
  const [imgSrc, setImgSrc] = useState("/machine.jpg");

  useEffect(() => {
    let active = true;
    (async () => {
      // 1) Prefer a video if one was uploaded.
      try {
        const r = await fetch("/hero.mp4", { method: "HEAD" });
        if (active && r.ok) return setMode("video");
      } catch {}
      // 2) Else try a photo (jpg then png).
      const img = new Image();
      img.onload = () => {
        if (!active) return;
        setImgSrc(img.src);
        setMode("image");
      };
      img.onerror = () => {
        if (!active) return;
        if (img.src.endsWith(".jpg")) img.src = "/machine.png";
        else setMode("svg"); // 3) fall back to the illustration
      };
      img.src = "/machine.jpg";
    })();
    return () => { active = false; };
  }, []);

  if (mode === "video") {
    // Illustration sits behind the video, so the panel is never blank while the
    // video buffers; the video covers it once it starts and fades in.
    return (
      <div className="relative w-full h-full">
        <div className="absolute inset-0">
          <HeroScene className="w-full h-full object-cover" />
        </div>
        <video
          className="absolute inset-0 w-full h-full object-cover"
          src="/hero.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onError={() => setMode("svg")}
        />
      </div>
    );
  }
  if (mode === "image") {
    return <img src={imgSrc} alt="AgriPilot.ai soil testing machine" className="w-full h-full object-cover" />;
  }
  // loading shows the illustration too, so there's never a blank panel
  return <HeroScene className="w-full h-full object-cover" />;
}

function Stat({ label, value, href, accent, icon, ready }) {
  const inner = (
    <Card className="p-5 hover:shadow-md hover:-translate-y-0.5 transition-all">
      <div className="flex items-center justify-between">
        <div className={`text-3xl font-bold ${accent}`}>
          {ready ? <AnimatedNumber value={value} /> : "—"}
        </div>
        <span className="text-2xl opacity-70">{icon}</span>
      </div>
      <div className="text-sm text-gray-500 mt-1">{label}</div>
    </Card>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [an, setAn] = useState(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then(setStats)
      .catch(() => setStats({ clients: 0, samples: 0, pending: 0, completed: 0, recent: [] }));
    fetch("/api/analytics").then((r) => r.json()).then(setAn).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      {/* Hero banner — two clean columns: text panel (left) + machine image (right) */}
      <div className="rounded-2xl overflow-hidden shadow-lg border border-leaf-100 grid grid-cols-1 md:grid-cols-2">
        {/* Text panel over a sugarcane-field backdrop */}
        <div className="relative text-white px-7 py-8 md:py-10 flex flex-col justify-center overflow-hidden">
          <FarmBackdrop className="absolute inset-0 w-full h-full" />
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(120deg, rgba(18,36,23,0.82) 0%, rgba(24,48,30,0.62) 55%, rgba(31,79,60,0.35) 100%)" }}
          />
          <div className="relative" style={{ textShadow: "0 1px 6px rgba(0,0,0,0.45)" }}>
            <p className="text-accent-400 font-semibold tracking-[0.2em] text-xs">👋 WELCOME TO AGRIPILOT.AI</p>
            <h1 className="text-3xl md:text-4xl font-extrabold mt-2 leading-tight drop-shadow">
              AI-Based Soil Testing Lab
            </h1>
            <p className="text-white/90 mt-3 text-sm md:text-base max-w-md">
              Register samples, record analysis, and generate soil health reports with
              fertilizer recommendations.
            </p>
            <p className="mt-4 text-white/85 text-sm">
              with the support of <span className="font-semibold text-white">Click2Cloud</span> and{" "}
              <span className="font-semibold text-white">Microsoft Research</span>
            </p>
            <div className="mt-5">
              <Link
                href="/samples?new=1"
                className="inline-block bg-white text-leaf-700 hover:bg-leaf-50 px-5 py-2.5 rounded-lg text-sm font-semibold shadow"
              >
                + Register Sample
              </Link>
            </div>
          </div>
        </div>
        {/* Machine image panel */}
        <div className="relative bg-gray-100 min-h-[220px] md:min-h-0">
          <HeroImage />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Clients" value={stats?.clients ?? 0} ready={!!stats} href="/clients" accent="text-soil-700" icon="👨‍🌾" />
        <Stat label="Total Samples" value={stats?.samples ?? 0} ready={!!stats} href="/samples" accent="text-gray-800" icon="🧪" />
        <Stat label="Pending" value={stats?.pending ?? 0} ready={!!stats} href="/samples?status=received" accent="text-amber-600" icon="⏳" />
        <Stat label="Completed" value={stats?.completed ?? 0} ready={!!stats} href="/samples?status=completed" accent="text-leaf-600" icon="✅" />
      </div>

      {/* Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5 flex flex-col items-center justify-center">
          <h2 className="font-semibold text-gray-800 mb-2 self-start">Avg. Soil Health</h2>
          {an ? (
            <ScoreGauge score={an.avgScore} label={an.avgScore >= 60 ? "Good" : an.avgScore >= 40 ? "Fair" : "Poor"} tone={an.avgTone} />
          ) : (
            <div className="h-[150px] flex items-center text-gray-400 text-sm">Loading…</div>
          )}
          <p className="text-xs text-gray-500 mt-2 text-center">Average across all tested samples</p>
        </Card>

        <Card className="p-5">
          <h2 className="font-semibold text-gray-800 mb-3">Sample status</h2>
          {an ? (
            <DonutChart
              data={[
                { label: "Completed", value: an.statusCounts.completed, color: "#2f7d40" },
                { label: "Received", value: an.statusCounts.received, color: "#d98a2b" },
                { label: "Testing", value: an.statusCounts.testing, color: "#3f7de0" },
              ]}
            />
          ) : (
            <div className="text-gray-400 text-sm">Loading…</div>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="font-semibold text-gray-800 mb-3">Samples per month</h2>
          {an ? <MiniColumns data={an.monthly} /> : <div className="text-gray-400 text-sm">Loading…</div>}
        </Card>
      </div>

      {an?.topDeficiencies?.length > 0 && (
        <Card className="p-5">
          <h2 className="font-semibold text-gray-800 mb-1">Most common nutrient deficiencies</h2>
          <p className="text-xs text-gray-500 mb-4">Number of samples testing low/deficient — where to focus recommendations</p>
          <DeficiencyChart data={an.topDeficiencies} total={an.totalSamples} />
        </Card>
      )}

      <Card className="p-5">
        <h2 className="font-semibold text-gray-800 mb-3">Recent samples</h2>
        {stats?.recent?.length ? (
          <div className="divide-y">
            {stats.recent.map((s) => (
              <Link
                key={s.id}
                href={`/samples/${s.id}`}
                className="flex items-center justify-between py-2.5 hover:bg-gray-50 -mx-2 px-2 rounded"
              >
                <div>
                  <span className="font-medium text-gray-800">{s.sample_code}</span>
                  <span className="text-gray-500 text-sm ml-2">{s.client_name}</span>
                </div>
                <StatusBadge status={s.status} />
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">
            No samples yet.{" "}
            <Link href="/clients" className="text-leaf-600 underline">
              Add a client
            </Link>{" "}
            to get started.
          </p>
        )}
      </Card>

      {/* Floating scan buttons (camera) — soil + crop disease + pesticide */}
      <div className="no-print fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
        <Link
          href="/pesticide"
          title="Pesticide Scan"
          className="flex items-center gap-2 bg-teal-700 hover:bg-teal-800 text-white rounded-full shadow-xl pl-4 pr-5 py-3 font-semibold transition-transform hover:scale-105"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M9 2h6v3l1.5 1.5A3 3 0 0 1 17 8.6V20a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V8.6a3 3 0 0 1 .5-2.1L9 5V2Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M7.5 12h9" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          <span className="hidden sm:inline">Pesticide Scan</span>
        </Link>
        <Link
          href="/soil-scan"
          title="Soil Scan"
          className="flex items-center gap-2 bg-amber-700 hover:bg-amber-800 text-white rounded-full shadow-xl pl-4 pr-5 py-3 font-semibold transition-transform hover:scale-105"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <circle cx="12" cy="13" r="3.2" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          <span className="hidden sm:inline">Soil Scan</span>
        </Link>
        <Link
          href="/leaf"
          title="Crop Disease Scan"
          className="flex items-center gap-2 bg-leaf-600 hover:bg-leaf-700 text-white rounded-full shadow-xl pl-4 pr-5 py-3 font-semibold transition-transform hover:scale-105"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <circle cx="12" cy="13" r="3.2" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          <span className="hidden sm:inline">Crop Disease Scan</span>
        </Link>
      </div>
    </div>
  );
}
