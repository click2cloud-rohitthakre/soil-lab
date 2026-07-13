"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui";
import WeatherCard from "@/components/WeatherCard";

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

function Metric({ label, value, unit, icon }) {
  return (
    <div className="bg-white/10 rounded-xl p-3 text-center">
      <div className="text-lg">{icon}</div>
      <div className="text-2xl font-extrabold leading-none mt-1">{value ?? "—"}<span className="text-sm font-medium">{value != null ? unit : ""}</span></div>
      <div className="text-[11px] text-white/75 mt-1">{label}</div>
    </div>
  );
}

export default function WeatherPage() {
  const [station, setStation] = useState(undefined);
  const [origin, setOrigin] = useState("");
  const [key, setKey] = useState("");

  const loadStation = () => fetch("/api/weather/station").then((r) => r.json()).then(setStation).catch(() => setStation(null));

  useEffect(() => {
    setOrigin(window.location.origin);
    fetch("/api/settings").then((r) => r.json()).then((d) => setKey(d.weather_station_key || "")).catch(() => {});
    loadStation();
    const id = setInterval(loadStation, 20000); // live refresh
    return () => clearInterval(id);
  }, []);

  const latest = station?.latest;
  const connected = !!latest;

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Weather Station</h1>
        <p className="text-gray-500 text-sm">Live local weather + connect your own field/home station</p>
      </div>

      {/* Live area weather (Open-Meteo) */}
      <WeatherCard />

      {/* Your own station */}
      <div className="rounded-2xl p-5 text-white shadow-lg" style={{ background: connected ? "linear-gradient(120deg,#0f766e,#0e7490)" : "linear-gradient(120deg,#334155,#475569)" }}>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-bold flex items-center gap-2">
            🏠 {station?.name || "Your Weather Station"}
            {connected && <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-green-400 text-green-950 px-2 py-0.5 rounded-full"><span className="w-1.5 h-1.5 rounded-full bg-green-900 animate-pulse" />LIVE</span>}
          </h2>
          {connected && <span className="text-[11px] text-white/75">updated {ago(latest.created_at)}</span>}
        </div>

        {connected ? (
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-4">
            <Metric label="Temp" value={latest.temperature} unit="°C" icon="🌡️" />
            <Metric label="Humidity" value={latest.humidity} unit="%" icon="💧" />
            <Metric label="Rain" value={latest.rainfall} unit="mm" icon="🌧️" />
            <Metric label="Wind" value={latest.wind_speed} unit="km/h" icon="🌬️" />
            <Metric label="Pressure" value={latest.pressure} unit="hPa" icon="📊" />
          </div>
        ) : (
          <p className="text-white/85 text-sm mt-2">
            No station connected yet. Connect your own weather station (below) to see its live readings here.
          </p>
        )}
      </div>

      {/* Connect your own station */}
      <Card className="p-5">
        <h2 className="font-semibold text-gray-800 mb-1">🔌 Connect your own weather station (API)</h2>
        <p className="text-gray-500 text-sm mb-3">
          Have a home/field weather station (Ecowitt, WeatherFlow, Arduino, Raspberry Pi, etc.)? Make it POST its
          readings to this endpoint every few minutes — they'll appear live above.
        </p>
        <div className="text-sm space-y-2">
          <div>
            <div className="text-xs text-gray-500 mb-0.5">POST endpoint</div>
            <code className="block bg-gray-100 rounded px-2 py-1 text-xs break-all">{origin}/api/weather/ingest</code>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-0.5">Header</div>
            <code className="block bg-gray-100 rounded px-2 py-1 text-xs break-all">x-api-key: {key || "<set in Settings>"}</code>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-0.5">JSON body</div>
            <code className="block bg-gray-100 rounded px-2 py-1 text-xs whitespace-pre-wrap break-all">{`{
  "temperature": 31.4,
  "humidity": 62,
  "rainfall": 0,
  "wind_speed": 8.5,
  "pressure": 1006
}`}</code>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-3">
          Set your station name &amp; rotate the key in <Link href="/settings" className="text-leaf-700 underline">Settings</Link>.
          Only the fields you send are shown; the rest stay blank.
        </p>
      </Card>
    </div>
  );
}
