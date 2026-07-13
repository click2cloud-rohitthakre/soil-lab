"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui";
import HeroScene from "@/components/HeroScene";
import WeatherCard from "@/components/WeatherCard";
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
  { href: "/weather", title: "Weather Station", sub: "Live weather + your station", icon: "🌦️", gradient: "linear-gradient(135deg,#0369a1,#0ea5e9)" },
  { href: "/water", title: "Water Testing", sub: "Live pH, EC, ORP, DO…", icon: "💧", gradient: "linear-gradient(135deg,#0e7490,#22d3ee)" },
  { href: "/billing", title: "Billing", sub: "Invoices & revenue", icon: "🧾", gradient: "linear-gradient(135deg,#6d28d9,#a855f7)" },
  { href: "/insights", title: "Insights", sub: "Analytics & soil intelligence", icon: "📊", gradient: "linear-gradient(135deg,#0f2d1c,#123a6b)" },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const load = () => fetch("/api/stats").then((r) => r.json()).then(setStats).catch(() => setStats({ clients: 0, samples: 0, pending: 0, completed: 0, recent: [] }));
    load();
    const id = setInterval(() => { load(); setTick((t) => t + 1); }, 30000); // live refresh
    return () => clearInterval(id);
  }, []);

  return (
    <div className="space-y-6">
      {/* Hero banner — real field photo across the whole banner, text over a scrim */}
      <div className="relative rounded-2xl overflow-hidden shadow-lg border border-leaf-100 h-[290px] md:h-[360px]" style={{ background: "#0a1a0f" }}>
        <div className="absolute inset-0"><HeroImage /></div>
        {/* readability scrim: dark on the left, clear photo on the right */}
        <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(8,22,13,0.92) 0%, rgba(8,22,13,0.7) 42%, rgba(8,22,13,0.25) 72%, rgba(8,22,13,0.05) 100%)" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(0deg, rgba(8,22,13,0.5) 0%, transparent 40%)" }} />
        <div className="relative h-full flex flex-col justify-center px-7 md:px-10 max-w-xl text-white" style={{ textShadow: "0 1px 10px rgba(0,0,0,0.55)" }}>
          <p className="text-accent-400 font-semibold tracking-[0.2em] text-xs">👋 WELCOME TO AGRIPILOT.AI</p>
          <h1 className="text-3xl md:text-4xl font-extrabold mt-2 leading-tight">AI-Based Soil Testing Lab</h1>
          <p className="text-white/90 mt-3 text-sm md:text-base max-w-md">
            Test soil, scan crops &amp; products, and get a soil health report with fertilizer advice.
          </p>
          <p className="mt-3 text-white/85 text-sm">
            with the support of <span className="font-semibold text-white">Click2Cloud</span> and{" "}
            <span className="font-semibold text-white">Microsoft Research</span>
          </p>
          <div className="mt-5">
            <Link href="/samples?new=1" className="inline-flex items-center gap-2 bg-accent-500 hover:bg-accent-600 text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow-lg">
              🧪 Get your soil test in 48 hrs
            </Link>
          </div>
        </div>
      </div>

      {/* Live status */}
      <div className="flex items-center gap-2 text-xs text-gray-500">
        <span className="w-2 h-2 rounded-full bg-leaf-500 animate-pulse" />
        <span className="font-semibold text-leaf-700">Live</span>
        <span>· auto-refreshing every 30s{tick > 0 ? ` · synced ${tick}×` : ""}</span>
      </div>

      {/* Slim KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Clients" value={stats?.clients ?? 0} ready={!!stats} href="/clients" accent="text-soil-700" icon="👨‍🌾" />
        <Stat label="Total Samples" value={stats?.samples ?? 0} ready={!!stats} href="/samples" accent="text-gray-800" icon="🧪" />
        <Stat label="Pending" value={stats?.pending ?? 0} ready={!!stats} href="/samples?status=received" accent="text-amber-600" icon="⏳" />
        <Stat label="Completed" value={stats?.completed ?? 0} ready={!!stats} href="/samples?status=completed" accent="text-leaf-600" icon="✅" />
      </div>

      {/* Weather + field advice */}
      <WeatherCard />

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

      {/* More tools */}
      <div>
        <h2 className="text-lg font-bold text-gray-800 mb-3">🧰 More tools</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <MiniTile href="/clients" title="Clients" sub="Farmers & organisations" icon="👨‍🌾" color="#256432" />
          <MiniTile href="/guide" title="Soil Guide" sub="How to read a report" icon="📖" color="#0e7490" />
          <MiniTile href="/settings" title="Settings" sub="Lab, AI keys & billing" icon="⚙️" color="#475569" />
        </div>
      </div>

      {/* Smart features spotlight */}
      <div className="rounded-2xl p-5 md:p-6 text-white shadow-lg relative overflow-hidden"
        style={{ background: "linear-gradient(120deg,#0f2d1c 0%,#1f7a4d 55%,#0e7490 100%)" }}>
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 15% 20%, #fff 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
        <div className="relative">
          <h2 className="text-lg font-bold flex items-center gap-2">✨ Smart features</h2>
          <p className="text-white/70 text-xs mt-0.5">What makes AgriPilot.ai different</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
            <Feature icon="📸" title="AI photo scans" text="Soil, crop-disease & pesticide labels — instant answers from a photo." href="/pesticide" />
            <Feature icon="🔊" title="Voice, Hindi & Marathi" text="Reports & AI answers you can read or listen to in your language." href="/leaf" />
            <Feature icon="🗺️" title="India soil map" text="See regional soil groups & map every sample by location." href="/map" />
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniTile({ href, title, sub, icon, color }) {
  return (
    <Link href={href} className="flex items-center gap-3 bg-white rounded-xl border border-gray-100 shadow-sm p-4 hover:shadow-md hover:-translate-y-0.5 transition-all">
      <span className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0" style={{ background: color + "1a" }}>{icon}</span>
      <div className="min-w-0">
        <div className="font-semibold text-gray-800">{title}</div>
        <div className="text-xs text-gray-500 truncate">{sub}</div>
      </div>
    </Link>
  );
}

function Feature({ icon, title, text, href }) {
  return (
    <Link href={href} className="block bg-white/10 hover:bg-white/15 rounded-xl p-3.5 transition-colors">
      <div className="text-2xl">{icon}</div>
      <div className="font-semibold mt-1.5">{title}</div>
      <div className="text-xs text-white/80 mt-0.5 leading-relaxed">{text}</div>
    </Link>
  );
}
