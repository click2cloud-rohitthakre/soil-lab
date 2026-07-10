"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { Card } from "@/components/ui";

const TONE_COLOR = { good: "#2f7d40", warn: "#d98a2b", bad: "#d1342b" };

// Real, geographically-accurate soil layers from ISRIC SoilGrids (WMS).
// They re-render at every zoom level, so patches sharpen state/district-wise.
const WMS_BASE = (m) => `https://maps.isric.org/mapserv?map=/map/${m}.map`;
const SOIL_LAYERS = {
  types: {
    map: "wrb", layer: "MostProbable", label: "🗺️ Soil types",
    hint: "Real soil-class map (SoilGrids WRB). Roughly → Vertisols = Black/Regur, Fluvisols = Alluvial, Luvisols/Lixisols/Acrisols = Red, Arenosols/Calcisols = Arid/sandy, Nitisols/Ferralsols = Laterite.",
  },
  phh2o: { map: "phh2o", layer: "phh2o_0-5cm_mean", label: "Soil pH", hint: "Colour scale from acidic (low pH) to alkaline (high pH)." },
  clay: { map: "clay", layer: "clay_0-5cm_mean", label: "Clay %", hint: "High clay = heavy black/clayey soil; low = light/sandy." },
  sand: { map: "sand", layer: "sand_0-5cm_mean", label: "Sand %", hint: "High sand = light/sandy soil." },
  soc: { map: "soc", layer: "soc_0-5cm_mean", label: "Organic carbon", hint: "Darker = more organic matter / more fertile." },
};
// Official Government of India soil/nutrient maps (Soil Health Card portal).
const GOVT_MAPS = [
  { label: "SLUSI Soil Map", href: "https://soilhealth.dac.gov.in/soil-map" },
  { label: "Nutrient Map · Cycle-II", href: "https://soilhealth.dac.gov.in/soil-map" },
  { label: "Model Villages", href: "https://soilhealth.dac.gov.in/soil-map" },
];
const legendUrl = (cfg) =>
  `${WMS_BASE(cfg.map)}&SERVICE=WMS&VERSION=1.3.0&REQUEST=GetLegendGraphic&SLD_VERSION=1.1.0&LAYER=${cfg.layer}&FORMAT=image/png`;

function pinIcon(L, color) {
  const html = `
    <div style="filter:drop-shadow(0 2px 2px rgba(0,0,0,0.35))">
      <svg width="30" height="42" viewBox="0 0 30 42" xmlns="http://www.w3.org/2000/svg">
        <path d="M15 1 C7 1 1 7 1 15 C1 26 15 41 15 41 C15 41 29 26 29 15 C29 7 23 1 15 1 Z"
              fill="${color}" stroke="#ffffff" stroke-width="2.5"/>
        <circle cx="15" cy="15" r="5.5" fill="#ffffff"/>
      </svg>
    </div>`;
  return L.divIcon({ html, className: "agri-pin", iconSize: [30, 42], iconAnchor: [15, 41], popupAnchor: [0, -38] });
}

export default function MapPage() {
  const ref = useRef(null);
  const mapRef = useRef(null);
  const LRef = useRef(null);
  const soilRef = useRef(null);
  const [stats, setStats] = useState(null);
  const [soil, setSoil] = useState("types"); // show the real soil map by default

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current || ref.current._leaflet_id) return;
      LRef.current = L;

      const map = L.map(ref.current, { scrollWheelZoom: true }).setView([22, 80], 5);
      mapRef.current = map;
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19, attribution: "© OpenStreetMap contributors",
      }).addTo(map);

      const data = await fetch("/api/map").then((r) => r.json()).catch(() => null);
      if (!data || cancelled) return;

      const pts = [];
      for (const p of data.points) {
        const color = TONE_COLOR[p.tone] || "#3f7de0";
        const m = L.marker([p.lat, p.lng], { icon: pinIcon(L, color) }).addTo(map);
        m.bindPopup(
          `<div style="font-size:13px">
            <b>${p.code}</b><br/>👤 ${p.client}<br/>
            ${p.crop ? "🌾 " + p.crop + "<br/>" : ""}${p.place ? "📍 " + p.place + "<br/>" : ""}
            ${p.score != null ? "🌱 Soil score: <b>" + p.score + "/100</b>" : "Result pending"}
            ${p.exact ? "" : '<br/><span style="color:#999">approx. location</span>'}
          </div>`
        );
        pts.push([p.lat, p.lng]);
      }
      setStats({ total: data.total, located: data.located });
    })();
    return () => { cancelled = true; if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; } };
  }, []);

  // Add / swap / remove the soil WMS overlay when the selection changes.
  useEffect(() => {
    const L = LRef.current, map = mapRef.current;
    if (!L || !map) return;
    if (soilRef.current) { map.removeLayer(soilRef.current); soilRef.current = null; }
    if (soil === "off") return;
    const cfg = SOIL_LAYERS[soil];
    if (!cfg) return;
    const wms = L.tileLayer.wms(WMS_BASE(cfg.map), {
      layers: cfg.layer, styles: "", format: "image/png", transparent: true,
      version: "1.3.0", opacity: 0.72, attribution: "Soil: © ISRIC — SoilGrids",
    });
    wms.addTo(map);
    soilRef.current = wms;
  }, [soil]);

  const cfg = soil !== "off" ? SOIL_LAYERS[soil] : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Soil &amp; Sample Map</h1>
          <p className="text-gray-500 text-sm">Real soil map of India + your samples — zoom in for state/district detail</p>
        </div>
        {stats && (
          <span className="text-sm text-gray-600 bg-white border border-gray-200 rounded-lg px-3 py-1.5">
            📍 {stats.located} of {stats.total} samples mapped
          </span>
        )}
      </div>

      {/* Soil layer selector */}
      <Card className="p-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-semibold text-gray-700 mr-1">🌍 Soil layer:</span>
          <button onClick={() => setSoil("off")}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${soil === "off" ? "bg-leaf-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
            Off
          </button>
          {Object.entries(SOIL_LAYERS).map(([k, v]) => (
            <button key={k} onClick={() => setSoil(k)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${soil === k ? "bg-amber-700 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
              {v.label}
            </button>
          ))}
        </div>
        {cfg && <p className="text-xs text-gray-500 mt-2">💡 {cfg.hint}</p>}

        {/* Official Government soil maps (open in the SHC portal) */}
        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-gray-700 mr-1">🏛️ Govt maps:</span>
            {GOVT_MAPS.map((g) => (
              <a key={g.label} href={g.href} target="_blank" rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-100">
                {g.label} <span className="text-xs">↗</span>
              </a>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-1.5">
            Official maps from the Govt. Soil Health portal (soilhealth.dac.gov.in) — open in a new tab. Our “Soil type”
            layer above is live & zoomable inside the app.
          </p>
        </div>
      </Card>

      <div className="relative">
        <Card className="p-2">
          <div ref={ref} className="w-full h-[64vh] rounded-lg overflow-hidden" style={{ background: "#e6eef2" }} />
        </Card>
        {/* Live legend for the active layer (real colours from the WMS) */}
        {cfg && (
          <div className="absolute top-4 right-4 z-[500] bg-white/95 rounded-lg shadow-lg border border-gray-200 p-2 max-h-[52vh] overflow-auto">
            <div className="text-[11px] font-bold text-gray-700 mb-1 px-1">{cfg.label} — legend</div>
            <img src={legendUrl(cfg)} alt="legend" className="max-w-[150px]" />
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: "#2f7d40" }} /> Good soil (your sample)</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: "#d98a2b" }} /> Fair</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: "#d1342b" }} /> Poor</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: "#3f7de0" }} /> Pending</span>
      </div>
      <p className="text-xs text-gray-400">
        Soil layers: ISRIC SoilGrids (global ~250 m scientific data) — real, zoomable. “Soil types” shows the most-probable
        WRB soil class; pH / clay / sand / organic-carbon show measured property scales. Your pins are exact/approx sample locations.
      </p>
    </div>
  );
}
