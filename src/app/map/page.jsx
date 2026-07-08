"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { Card } from "@/components/ui";
import { INDIA_SOIL, SOIL_GROUP_COLORS, SOIL_GROUP_LEGEND } from "@/lib/indiaSoil";

const TONE_COLOR = { good: "#2f7d40", warn: "#d98a2b", bad: "#d1342b" };

// Free global soil layers from ISRIC SoilGrids (WMS). 0–5 cm topsoil means.
const SOIL_LAYERS = {
  clay: { map: "clay", layer: "clay_0-5cm_mean", label: "Clay %", hint: "Zyada clay (gehra rang) = bhaari / kaali-chikni mitti; kam = halki/balui." },
  sand: { map: "sand", layer: "sand_0-5cm_mean", label: "Sand %", hint: "Zyada sand = balui / halki mitti; kam sand = chikni-bhaari mitti." },
  soc: { map: "soc", layer: "soc_0-5cm_mean", label: "Organic carbon", hint: "Zyada organic carbon (gehra) = zyada upjaau / gehri mitti." },
  phh2o: { map: "phh2o", layer: "phh2o_0-5cm_mean", label: "Soil pH", hint: "Colour se andaza: acidic (kam pH) se alkaline (zyada pH) tak." },
};

// Teardrop map-pin marker (coloured by soil score) with a white dot inside.
function pinIcon(L, color) {
  const html = `
    <div style="filter:drop-shadow(0 2px 2px rgba(0,0,0,0.35))">
      <svg width="30" height="42" viewBox="0 0 30 42" xmlns="http://www.w3.org/2000/svg">
        <path d="M15 1 C7 1 1 7 1 15 C1 26 15 41 15 41 C15 41 29 26 29 15 C29 7 23 1 15 1 Z"
              fill="${color}" stroke="#ffffff" stroke-width="2.5"/>
        <circle cx="15" cy="15" r="5.5" fill="#ffffff"/>
      </svg>
    </div>`;
  return L.divIcon({
    html,
    className: "agri-pin",
    iconSize: [30, 42],
    iconAnchor: [15, 41],
    popupAnchor: [0, -38],
  });
}

export default function MapPage() {
  const ref = useRef(null);
  const mapRef = useRef(null);
  const LRef = useRef(null);
  const soilRef = useRef(null);
  const [stats, setStats] = useState(null);
  const [soil, setSoil] = useState("none");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current || ref.current._leaflet_id) return;
      LRef.current = L;

      const map = L.map(ref.current, { scrollWheelZoom: true }).setView([22, 79], 5);
      mapRef.current = map;
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap contributors",
      }).addTo(map);

      const data = await fetch("/api/map").then((r) => r.json()).catch(() => null);
      if (!data || cancelled) return;

      const pts = [];
      for (const p of data.points) {
        const color = TONE_COLOR[p.tone] || "#3f7de0";
        const m = L.marker([p.lat, p.lng], { icon: pinIcon(L, color) }).addTo(map);
        m.bindPopup(
          `<div style="font-size:13px">
            <b>${p.code}</b><br/>
            👤 ${p.client}<br/>
            ${p.crop ? "🌾 " + p.crop + "<br/>" : ""}
            ${p.place ? "📍 " + p.place + "<br/>" : ""}
            ${p.score != null ? "🌱 Soil score: <b>" + p.score + "/100</b>" : "Result pending"}
            ${p.exact ? "" : '<br/><span style="color:#999">approx. location</span>'}
          </div>`
        );
        pts.push([p.lat, p.lng]);
      }
      if (pts.length) map.fitBounds(pts, { padding: [40, 40], maxZoom: 7 });
      setStats({ total: data.total, located: data.located });
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
    };
  }, []);

  // Add / swap / remove the soil overlay when the selection changes.
  useEffect(() => {
    const L = LRef.current, map = mapRef.current;
    if (!L || !map) return;
    if (soilRef.current) { map.removeLayer(soilRef.current); soilRef.current = null; }
    if (soil === "none") return;

    // Named soil-groups overlay (coloured zones + legend) — the intuitive one.
    if (soil === "groups") {
      const gj = L.geoJSON(INDIA_SOIL, {
        style: (f) => ({
          color: "#ffffff",
          weight: 1,
          fillColor: SOIL_GROUP_COLORS[f.properties.type] || "#888",
          fillOpacity: 0.5,
        }),
        onEachFeature: (f, layer) => layer.bindTooltip(`${f.properties.label} soil`, { sticky: true }),
      });
      gj.addTo(map);
      gj.bringToBack(); // keep sample pins on top
      soilRef.current = gj;
      return;
    }

    // Scientific SoilGrids property layers (gradients).
    const cfg = SOIL_LAYERS[soil];
    if (!cfg) return;
    const wms = L.tileLayer.wms(`https://maps.isric.org/mapserv?map=/map/${cfg.map}.map`, {
      layers: cfg.layer,
      styles: "",
      format: "image/png",
      transparent: true,
      version: "1.3.0",
      opacity: 0.6,
      attribution: "Soil: © ISRIC — SoilGrids",
    });
    wms.addTo(map);
    soilRef.current = wms;
  }, [soil]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Client & Sample Map</h1>
          <p className="text-gray-500 text-sm">Har sample kaha se aaya + region ki soil layer</p>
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
          <span className="text-sm font-semibold text-gray-700 mr-1">🗺️ Soil layer:</span>
          <button
            onClick={() => setSoil("none")}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${soil === "none" ? "bg-leaf-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
          >
            Off
          </button>
          <button
            onClick={() => setSoil("groups")}
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${soil === "groups" ? "bg-leaf-700 text-white" : "bg-leaf-50 text-leaf-700 hover:bg-leaf-100"}`}
          >
            🏞️ India Soil Groups
          </button>
          <span className="text-gray-300">|</span>
          {Object.entries(SOIL_LAYERS).map(([k, v]) => (
            <button
              key={k}
              onClick={() => setSoil(k)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${soil === k ? "bg-amber-700 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
            >
              {v.label}
            </button>
          ))}
        </div>

        {/* Named soil-groups legend */}
        {soil === "groups" && (
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
            {SOIL_GROUP_LEGEND.map((g) => (
              <span key={g.label} className="inline-flex items-center gap-1.5 text-xs text-gray-700">
                <span className="w-3.5 h-3.5 rounded-sm border border-gray-300" style={{ background: g.color }} />
                {g.label}
              </span>
            ))}
          </div>
        )}
        {soil !== "none" && soil !== "groups" && (
          <p className="text-xs text-gray-500 mt-2">💡 {SOIL_LAYERS[soil].hint}</p>
        )}
      </Card>

      <Card className="p-2">
        <div ref={ref} className="w-full h-[64vh] rounded-lg overflow-hidden" style={{ background: "#e6eef2" }} />
      </Card>

      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: "#2f7d40" }} /> Good soil</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: "#d98a2b" }} /> Fair</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: "#d1342b" }} /> Poor</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: "#3f7de0" }} /> Result pending</span>
      </div>
      <p className="text-xs text-gray-400">
        <b>India Soil Groups</b> = indicative regional zones (educational — Maharashtra ≈ Black, north plains ≈ Alluvial,
        west coast ≈ Laterite, etc.), field-level exact nahi. <b>Clay/Sand/OC/pH</b> = ISRIC SoilGrids scientific data
        (~250 m). Pin aapke apne test samples hain — sabse sahi wahi.
      </p>
    </div>
  );
}
