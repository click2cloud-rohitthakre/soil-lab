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

const DEFAULT = { lat: 21.15, lng: 79.09, approx: true }; // Nagpur fallback

export default function WeatherCard() {
  const [wx, setWx] = useState(null);
  const [err, setErr] = useState(false);
  const [approx, setApprox] = useState(true);

  useEffect(() => {
    let done = false;
    const load = async (lat, lng, isApprox) => {
      setApprox(isApprox);
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=5&timezone=auto`;
        const r = await fetch(url);
        const d = await r.json();
        if (!done) setWx(d);
      } catch { if (!done) setErr(true); }
    };
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (p) => load(p.coords.latitude, p.coords.longitude, false),
        () => load(DEFAULT.lat, DEFAULT.lng, true),
        { timeout: 7000, maximumAge: 600000 }
      );
    } else load(DEFAULT.lat, DEFAULT.lng, true);
    return () => { done = true; };
  }, []);

  if (err) return null;
  if (!wx) return (
    <div className="rounded-2xl p-5 text-white shadow-lg" style={{ background: "linear-gradient(120deg,#1e4fa3,#0e7490)" }}>
      <div className="text-sm text-white/80">Loading weather…</div>
    </div>
  );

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

  const rainSoon = Math.max(...days.slice(0, 3).map((d) => d.rain || 0));
  const hot = (days[0]?.max ?? 0) >= 38;
  let advice, aicon;
  if (rainSoon >= 60) { advice = "Rain likely in the next few days — hold off on spraying & top-dressing, and ensure field drainage."; aicon = "🌧️"; }
  else if (hot) { advice = "Very hot spell — irrigate in the evening and mulch to conserve soil moisture."; aicon = "🔥"; }
  else { advice = "Good weather window for spraying, sowing and field work."; aicon = "✅"; }

  return (
    <div className="rounded-2xl p-5 text-white shadow-lg relative overflow-hidden" style={{ background: "linear-gradient(120deg,#1e4fa3,#0e7490)" }}>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <span className="text-5xl leading-none">{cw.e}</span>
          <div>
            <div className="text-3xl font-extrabold leading-none">{Math.round(cur.temperature_2m)}°C</div>
            <div className="text-sm text-white/85">{cw.t} · 💧 {cur.relative_humidity_2m}% · 🌬️ {Math.round(cur.wind_speed_10m)} km/h</div>
          </div>
        </div>
        <div className="text-xs text-white/70">🌦️ Weather {approx ? "(your region)" : "(your location)"}</div>
      </div>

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
