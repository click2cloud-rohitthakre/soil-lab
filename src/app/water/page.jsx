"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui";

function ago(s) {
  if (!s) return "";
  try {
    const d = new Date(String(s).replace(" ", "T") + "Z");
    const sec = Math.floor((Date.now() - d.getTime()) / 1000);
    if (sec < 60) return `${sec}s ago`;
    const m = Math.floor(sec / 60);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  } catch { return ""; }
}

// Water quality parameters + safe ranges (for drinking/irrigation guidance).
const PARAMS = [
  { key: "ph", label: "pH", unit: "", icon: "⚗️", good: [6.5, 8.5] },
  { key: "ec", label: "EC", unit: "µS/cm", icon: "🔌", good: [0, 2500] },
  { key: "temp", label: "Temperature", unit: "°C", icon: "🌡️", good: [0, 40] },
  { key: "orp", label: "ORP", unit: "mV", icon: "⚡", good: [200, 600] },
  { key: "turbidity", label: "Turbidity", unit: "NTU", icon: "💧", good: [0, 5] },
  { key: "dissolved_oxygen", label: "Dissolved O₂", unit: "mg/L", icon: "🫧", good: [5, 14] },
];

export default function WaterPage() {
  const [station, setStation] = useState(undefined);
  const [origin, setOrigin] = useState("");
  const [key, setKey] = useState("");

  const load = () => fetch("/api/water/station").then((r) => r.json()).then(setStation).catch(() => setStation(null));

  useEffect(() => {
    setOrigin(window.location.origin);
    fetch("/api/settings").then((r) => r.json()).then((d) => setKey(d.water_station_key || "")).catch(() => {});
    load();
    const id = setInterval(load, 15000); // live refresh
    return () => clearInterval(id);
  }, []);

  const latest = station?.latest;
  const connected = !!latest;

  const val = (k) => {
    const v = latest?.[k];
    return v === null || v === undefined ? 0 : v;
  };
  const status = (p) => {
    if (!connected || latest[p.key] == null) return null;
    const v = Number(latest[p.key]);
    return v >= p.good[0] && v <= p.good[1] ? "ok" : "warn";
  };

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">💧 Water Testing Machine</h1>
          <p className="text-gray-500 text-sm">Live water-quality readings from your connected machine</p>
        </div>
        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${connected ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
          <span className={`w-2 h-2 rounded-full ${connected ? "bg-green-500 animate-pulse" : "bg-gray-400"}`} />
          {connected ? `LIVE · updated ${ago(latest.created_at)}` : "Not connected"}
        </span>
      </div>

      {/* Live readings grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {PARAMS.map((p) => {
          const st = status(p);
          return (
            <div key={p.key} className="rounded-2xl border border-gray-200 bg-white shadow-card p-4 relative overflow-hidden">
              <div className="absolute -right-2 -bottom-2 text-5xl opacity-10 select-none">{p.icon}</div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">{p.label}</span>
                {st && <span className={`w-2 h-2 rounded-full ${st === "ok" ? "bg-green-500" : "bg-amber-500"}`} />}
              </div>
              <div className={`text-3xl font-extrabold mt-2 ${connected ? "text-gray-900" : "text-gray-300"}`}>
                {val(p.key)}<span className="text-sm font-semibold text-gray-400 ml-1">{p.unit}</span>
              </div>
            </div>
          );
        })}
      </div>

      {!connected && (
        <div className="rounded-xl bg-blue-50 border border-blue-100 p-3 text-sm text-blue-700">
          ℹ Showing <b>0</b> for all parameters — no machine connected yet. Once your water-testing machine starts
          posting to the API below, live values will appear here automatically.
        </div>
      )}

      {/* Connect your machine */}
      <Card className="p-5">
        <h2 className="font-semibold text-gray-800 mb-1">🔌 Connect your water-testing machine (API)</h2>
        <p className="text-gray-500 text-sm mb-3">
          On your Raspberry Pi (or any controller), POST the sensor readings to this endpoint every few seconds —
          they'll show live above.
        </p>
        <div className="text-sm space-y-2">
          <div>
            <div className="text-xs text-gray-500 mb-0.5">POST endpoint</div>
            <code className="block bg-gray-100 rounded px-2 py-1 text-xs break-all">{origin}/api/water/ingest</code>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-0.5">Header</div>
            <code className="block bg-gray-100 rounded px-2 py-1 text-xs break-all">x-api-key: {key || "<set in Settings>"}</code>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-0.5">JSON body</div>
            <code className="block bg-gray-100 rounded px-2 py-1 text-xs whitespace-pre-wrap break-all">{`{
  "ph": 7.2,
  "ec": 850,
  "temp": 26.4,
  "orp": 320,
  "turbidity": 1.8,
  "dissolved_oxygen": 7.5
}`}</code>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-0.5">Python (Raspberry Pi) example</div>
            <code className="block bg-gray-100 rounded px-2 py-1 text-xs whitespace-pre-wrap break-all">{`import requests
requests.post("${origin || "<your-app-url>"}/api/water/ingest",
  headers={"x-api-key": "${key || "<key>"}"},
  json={"ph": 7.2, "ec": 850, "temp": 26.4, "orp": 320, "turbidity": 1.8, "dissolved_oxygen": 7.5})`}</code>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-3">
          Set the machine name &amp; rotate the key in <Link href="/settings" className="text-leaf-700 underline">Settings</Link>.
          Only the fields you send are updated.
        </p>
      </Card>
    </div>
  );
}
