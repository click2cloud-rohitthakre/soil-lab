"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, StatusBadge } from "@/components/ui";
import HeroScene from "@/components/HeroScene";
import FarmBackdrop from "@/components/FarmBackdrop";
import { AnimatedNumber } from "@/components/charts";

// Chooses the hero visual: a background video (/hero.mp4) if present,
// else a machine photo (/machine.jpg|png), else the drawn illustration.
function HeroImage() {
  const [mode, setMode] = useState("loading");
  const [imgSrc, setImgSrc] = useState("/machine.jpg");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const r = await fetch("/hero.mp4", { method: "HEAD" });
        if (active && r.ok) return setMode("video");
      } catch {}
      const img = new Image();
      img.onload = () => { if (!active) return; setImgSrc(img.src); setMode("image"); };
      img.onerror = () => { if (!active) return; if (img.src.endsWith(".jpg")) img.src = "/machine.png"; else setMode("svg"); };
      img.src = "/machine.jpg";
    })();
    return () => { active = false; };
  }, []);

  if (mode === "video") {
    return (
      <div className="relative w-full h-full">
        <div className="absolute inset-0"><HeroScene className="w-full h-full object-cover" /></div>
        <video className="absolute inset-0 w-full h-full object-cover" src="/hero.mp4" autoPlay muted loop playsInline preload="auto" onError={() => setMode("svg")} />
      </div>
    );
  }
  if (mode === "image") return <img src={imgSrc} alt="AgriPilot.ai soil testing machine" className="w-full h-full object-cover" />;
  return <HeroScene className="w-full h-full object-cover" />;
}

function Stat({ label, value, href, accent, icon, ready }) {
  const inner = (
    <Card className="p-4 hover:shadow-md hover:-translate-y-0.5 transition-all">
      <div className="flex items-center justify-between">
        <div className={`text-2xl font-bold ${accent}`}>{ready ? <AnimatedNumber value={value} /> : "—"}</div>
        <span className="text-xl opacity-70">{icon}</span>
      </div>
      <div className="text-xs text-gray-500 mt-1">{label}</div>
    </Card>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

// A big, colourful feature launcher tile.
function ActionTile({ href, title, sub, icon, gradient, badge }) {
  return (
    <Link
      href={href}
      className="group relative overflow-hidden rounded-2xl p-5 text-white shadow-md hover:shadow-xl hover:-translate-y-1 transition-all"
      style={{ background: gradient }}
    >
      <span className="absolute -right-3 -bottom-4 text-7xl opacity-20 select-none pointer-events-none">{icon}</span>
      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="text-3xl">{icon}</span>
          {badge && <span className="text-[10px] font-bold bg-white/25 px-2 py-0.5 rounded-full">{badge}</span>}
        </div>
        <div className="mt-3 font-bold text-lg leading-tight">{title}</div>
        <div className="text-xs text-white/85 mt-1">{sub}</div>
        <div className="mt-3 text-sm font-semibold inline-flex items-center gap-1 group-hover:gap-2 transition-all">
          Open <span>→</span>
        </div>
      </div>
    </Link>
  );
}

const ACTIONS = [
  { href: "/samples?new=1", title: "New Soil Lab Test", sub: "Register a sample & enter results", icon: "🧪", gradient: "linear-gradient(135deg,#1e4fa3,#3f7de0)", badge: "LAB" },
  { href: "/soil-scan", title: "Soil Scan", sub: "Photo → soil colour & type", icon: "🟤", gradient: "linear-gradient(135deg,#7c4a1e,#b5761f)", badge: "AI" },
  { href: "/pesticide", title: "Pesticide Scan", sub: "Bottle label → full product info", icon: "🧴", gradient: "linear-gradient(135deg,#0f766e,#0e7490)", badge: "AI" },
  { href: "/leaf", title: "Crop Disease Scan", sub: "Leaf photo → disease & cure", icon: "🍃", gradient: "linear-gradient(135deg,#256432,#3d9a50)", badge: "AI" },
  { href: "/crops", title: "Crops & Fertilizer", sub: "Reference & dose guide", icon: "🌾", gradient: "linear-gradient(135deg,#b45309,#f59e0b)" },
  { href: "/map", title: "Farm Map", sub: "Samples + India soil groups", icon: "🗺️", gradient: "linear-gradient(135deg,#3730a3,#6366f1)" },
  { href: "/billing", title: "Billing", sub: "Invoices & revenue", icon: "🧾", gradient: "linear-gradient(135deg,#6d28d9,#a855f7)" },
  { href: "/insights", title: "Insights", sub: "Analytics & soil intelligence", icon: "📊", gradient: "linear-gradient(135deg,#0f2d1c,#123a6b)" },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch("/api/stats").then((r) => r.json()).then(setStats).catch(() => setStats({ clients: 0, samples: 0, pending: 0, completed: 0, recent: [] }));
  }, []);

  return (
    <div className="space-y-6">
      {/* Hero banner */}
      <div className="rounded-2xl overflow-hidden shadow-lg border border-leaf-100 grid grid-cols-1 md:grid-cols-2">
        <div className="relative text-white px-7 py-8 md:py-10 flex flex-col justify-center overflow-hidden">
          <FarmBackdrop className="absolute inset-0 w-full h-full" />
          <div className="absolute inset-0" style={{ background: "linear-gradient(120deg, rgba(18,36,23,0.82) 0%, rgba(24,48,30,0.62) 55%, rgba(31,79,60,0.35) 100%)" }} />
          <div className="relative" style={{ textShadow: "0 1px 6px rgba(0,0,0,0.45)" }}>
            <p className="text-accent-400 font-semibold tracking-[0.2em] text-xs">👋 WELCOME TO AGRIPILOT.AI</p>
            <h1 className="text-3xl md:text-4xl font-extrabold mt-2 leading-tight drop-shadow">AI-Based Soil Testing Lab</h1>
            <p className="text-white/90 mt-3 text-sm md:text-base max-w-md">
              Test soil, scan crops & products, and generate soil health reports with fertilizer recommendations.
            </p>
            <p className="mt-4 text-white/85 text-sm">
              with the support of <span className="font-semibold text-white">Click2Cloud</span> and{" "}
              <span className="font-semibold text-white">Microsoft Research</span>
            </p>
            <div className="mt-5">
              <Link href="/samples?new=1" className="inline-block bg-white text-leaf-700 hover:bg-leaf-50 px-5 py-2.5 rounded-lg text-sm font-semibold shadow">
                + Register Sample
              </Link>
            </div>
          </div>
        </div>
        <div className="relative bg-gray-100 min-h-[220px] md:min-h-0"><HeroImage /></div>
      </div>

      {/* Slim KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Clients" value={stats?.clients ?? 0} ready={!!stats} href="/clients" accent="text-soil-700" icon="👨‍🌾" />
        <Stat label="Total Samples" value={stats?.samples ?? 0} ready={!!stats} href="/samples" accent="text-gray-800" icon="🧪" />
        <Stat label="Pending" value={stats?.pending ?? 0} ready={!!stats} href="/samples?status=received" accent="text-amber-600" icon="⏳" />
        <Stat label="Completed" value={stats?.completed ?? 0} ready={!!stats} href="/samples?status=completed" accent="text-leaf-600" icon="✅" />
      </div>

      {/* Quick actions — the heart of the dashboard */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-gray-800">⚡ Quick actions</h2>
          <span className="text-xs text-gray-400">Tap a tile to start</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {ACTIONS.map((a) => <ActionTile key={a.href} {...a} />)}
        </div>
      </div>

      {/* Recent samples */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-800">Recent samples</h2>
          <Link href="/samples" className="text-leaf-700 text-sm font-medium hover:underline">View all →</Link>
        </div>
        {stats?.recent?.length ? (
          <div className="divide-y">
            {stats.recent.map((s) => (
              <Link key={s.id} href={`/samples/${s.id}`} className="flex items-center justify-between py-2.5 hover:bg-gray-50 -mx-2 px-2 rounded">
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
            No samples yet. <Link href="/clients" className="text-leaf-600 underline">Add a client</Link> to get started.
          </p>
        )}
      </Card>
    </div>
  );
}
