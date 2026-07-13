"use client";

import { useEffect, useState } from "react";

// WMO weather codes → icon + label
function wcode(c) {
  if (c === 0) return { e: "☀️", t: "Clear" };
  if (c <= 2) return { e: "🌤️", t: "Mostly clear" };
  if (c === 3) return { e: "☁️", t: "Cloudy" };
  if (c <= 48) return { e: "🌫️", t: "Fog" };
  if (c <= 57) return { e: "🌦️", t: "Drizzle" };
  if (c <= 67) return { e: "🌧️", t: "Rain" };
  if (c <= 77) return { e: "🌨️", t: "Snow" };
  if (c <= 82) return { e: "🌧️", t: "Showers" };
  if (c <= 99) return { e: "⛈️", t: "Thunderstorm" };
  return { e: "🌡️", t: "" };
}

const GRAD = "linear-gradient(120deg,#1e4fa3,#0e7490)";
const LS_KEY = "agri_wx_loc";

export default function WeatherCard() {
  const [phase, setPhase] = useState("init"); // init | ask | loading | ready | denied
  const [wx, setWx] = useState(null);
  const [place, setPlace] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);

  useEffect(() => {
    // 1) A manually chosen location wins (and is remembered).
    try {
      const saved = JSON.parse(localStorage.getItem(LS_KEY) || "null");
      if (saved && saved.lat) { fetchWx(saved.lat, saved.lng, saved.name, true); return; }
    } catch {}
    // 2) Else offer/auto-use device location.
    if (typeof navigator === "undefined" || !navigator.geolocation) { setPhase("ask"); return; }
    if (navigator.permissions?.query) {
      navigator.permissions.query({ name: "geolocation" })
        .then((p) => { if (p.state === "granted") locate(); else setPhase("ask"); })
        .catch(() => setPhase("ask"));
    } else setPhase("ask");
    // eslint-disable-next-line
  }, []);

  async function fetchWx(lat, lng, name, forceName = false) {
    setPhase("loading");
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=5&timezone=auto`;
      const d = await (await fetch(url)).json();
      setWx(d);
      let label = name || "Your location";
      if (!forceName) {
        try {
          const g = await (await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=12`)).json();
          const a = g.address || {};
          const parts = [a.city || a.town || a.village || a.suburb || a.county, a.state].filter(Boolean);
          if (parts.length) label = parts.slice(0, 2).join(", ");
        } catch {}
      }
      setPlace(label);
      setPhase("ready");
    } catch { setPhase("denied"); }
  }

  function locate() {
    setPhase("loading");
    navigator.geolocation.getCurrentPosition(
      (p) => fetchWx(p.coords.latitude, p.coords.longitude),
      () => setPhase("denied"),
      { enableHighAccuracy: true, timeout: 9000, maximumAge: 300000 }
    );
  }

  async function runSearch(text) {
    setQ(text);
    if (text.trim().length < 2) { setResults([]); return; }
    try {
      const r = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(text)}&count=6&language=en`)).json();
      setResults(r.results || []);
    } catch { setResults([]); }
  }

  function choose(r) {
    const name = [r.name, r.admin1, r.country_code].filter(Boolean).slice(0, 2).join(", ");
    try { localStorage.setItem(LS_KEY, JSON.stringify({ lat: r.latitude, lng: r.longitude, name })); } catch {}
    setShowSearch(false); setResults([]); setQ("");
    fetchWx(r.latitude, r.longitude, name, true);
  }

  const SearchBox = () => (
    <div className="mt-3 bg-white/95 rounded-lg p-2 text-gray-800">
      <input
        autoFocus value={q} onChange={(e) => runSearch(e.target.value)}
        placeholder="Search your city / town…"
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {results.length > 0 && (
        <div className="mt-1 max-h-48 overflow-auto divide-y">
          {results.map((r) => (
            <button key={r.id} onClick={() => choose(r)} className="w-full text-left px-2 py-1.5 text-sm hover:bg-blue-50 rounded">
              <span className="font-medium">{r.name}</span>
              <span className="text-gray-500 text-xs"> · {[r.admin1, r.country].filter(Boolean).join(", ")}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  // ---- Ask permission ----
  if (phase === "ask") {
    return (
      <div className="rounded-2xl p-5 text-white shadow-lg" style={{ background: GRAD }}>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <h2 className="font-bold flex items-center gap-2">🌦️ Local weather &amp; field advice</h2>
            <p className="text-white/85 text-sm mt-1">Allow location or search your city to see live weather &amp; advice.</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button onClick={locate} className="bg-white text-blue-700 font-semibold px-4 py-2 rounded-lg shadow hover:bg-blue-50">📍 Use my location</button>
            <button onClick={() => setShowSearch((s) => !s)} className="bg-white/20 text-white font-semibold px-3 py-2 rounded-lg">🔍 Search city</button>
          </div>
        </div>
        {showSearch && <SearchBox />}
      </div>
    );
  }

  if (phase === "init" || phase === "loading") {
    return <div className="rounded-2xl p-5 text-white shadow-lg" style={{ background: GRAD }}><div className="text-sm text-white/85">📍 Getting weather…</div></div>;
  }

  if (phase === "denied") {
    return (
      <div className="rounded-2xl p-5 text-white shadow-lg" style={{ background: GRAD }}>
        <h2 className="font-bold flex items-center gap-2">🌦️ Local weather</h2>
        <p className="text-white/85 text-sm mt-1">Couldn't get your location. Search your city instead:</p>
        <div className="flex gap-2 mt-3">
          <button onClick={locate} className="bg-white text-blue-700 font-semibold px-3 py-1.5 rounded-lg text-sm">📍 Try again</button>
          <button onClick={() => setShowSearch(true)} className="bg-white/20 text-white font-semibold px-3 py-1.5 rounded-lg text-sm">🔍 Search city</button>
        </div>
        {showSearch && <SearchBox />}
      </div>
    );
  }

  // ---- Ready ----
  const cur = wx.current || {};
  const daily = wx.daily || {};
  const cw = wcode(cur.weather_code);
  const days = (daily.time || []).map((t, i) => ({
    label: new Date(t).toLocaleDateString("en-IN", { weekday: "short" }),
    ...wcode(daily.weather_code?.[i]),
    max: Math.round(daily.temperature_2m_max?.[i]),
    min: Math.round(daily.temperature_2m_min?.[i]),
    rain: daily.precipitation_probability_max?.[i] ?? 0,
  }));
  const rainSoon = Math.max(0, ...days.slice(0, 3).map((d) => d.rain || 0));
  const hot = (days[0]?.max ?? 0) >= 38;
  let advice, aicon;
  if (rainSoon >= 60) { advice = "Rain likely in the next few days — hold off on spraying & top-dressing, and ensure field drainage."; aicon = "🌧️"; }
  else if (hot) { advice = "Very hot spell — irrigate in the evening and mulch to conserve soil moisture."; aicon = "🔥"; }
  else { advice = "Good weather window for spraying, sowing and field work."; aicon = "✅"; }

  return (
    <div className="rounded-2xl p-5 text-white shadow-lg relative overflow-hidden" style={{ background: GRAD }}>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <span className="text-5xl leading-none">{cw.e}</span>
          <div>
            <div className="text-3xl font-extrabold leading-none">{Math.round(cur.temperature_2m)}°C</div>
            <div className="text-sm text-white/85">{cw.t} · 💧 {cur.relative_humidity_2m}% · 🌬️ {Math.round(cur.wind_speed_10m)} km/h</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm font-semibold">📍 {place}</div>
          <button onClick={() => setShowSearch((s) => !s)} className="text-[11px] text-white/80 underline hover:text-white">Change location</button>
        </div>
      </div>
      {showSearch && <SearchBox />}

      <div className="grid grid-cols-5 gap-2 mt-4">
        {days.map((d, i) => (
          <div key={i} className="bg-white/10 rounded-lg p-2 text-center">
            <div className="text-[11px] text-white/80">{i === 0 ? "Today" : d.label}</div>
            <div className="text-xl">{d.e}</div>
            <div className="text-xs font-semibold">{d.max}°/{d.min}°</div>
            <div className="text-[10px] text-white/75">💧{d.rain}%</div>
          </div>
        ))}
      </div>

      <div className="mt-4 bg-white/15 rounded-lg p-3 text-sm flex gap-2">
        <span>{aicon}</span><span>{advice}</span>
      </div>
    </div>
  );
}
