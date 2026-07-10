"use client";

import { useEffect, useState } from "react";

const ICON = { leaf: "🍃", soil: "🟤", pesticide: "🧴", scan: "🔍" };
const NAME = { leaf: "Crop Disease", soil: "Soil", pesticide: "Pesticide", scan: "Scan" };

function ago(s) {
  try {
    const d = new Date(String(s).replace(" ", "T") + "Z");
    const m = Math.floor((Date.now() - d.getTime()) / 60000);
    if (m < 1) return "just now";
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  } catch { return ""; }
}

// Recent scan activity — who used a scan, from which device/IP, where, when.
export default function ScanActivity({ refresh = 0 }) {
  const [logs, setLogs] = useState(null);

  useEffect(() => {
    fetch("/api/scan-log?limit=12")
      .then((r) => r.json())
      .then((d) => setLogs(d.logs || []))
      .catch(() => setLogs([]));
  }, [refresh]);

  if (!logs) return null;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm p-5 max-w-2xl mx-auto">
      <h2 className="font-semibold text-gray-800 flex items-center gap-2">🕒 Recent scans</h2>
      <p className="text-xs text-gray-400 mb-3">Kisne, kaunsa scan, kahan se aur kab kiya</p>
      {logs.length ? (
        <ul className="divide-y">
          {logs.map((l) => (
            <li key={l.id} className="py-2.5 flex items-start gap-3">
              <span className="text-lg shrink-0">{ICON[l.type] || "🔍"}</span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-gray-800">
                  {NAME[l.type] || "Scan"} scan · <span className="text-gray-600 font-normal">{l.username || "staff"}</span>
                </div>
                <div className="text-xs text-gray-500">
                  {l.device}{l.ip ? ` · IP ${l.ip}` : ""}
                </div>
                {l.place && <div className="text-xs text-leaf-700 mt-0.5">📍 {l.place}</div>}
              </div>
              <span className="text-[11px] text-gray-400 shrink-0">{ago(l.created_at)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-400">No scans yet. Analyse a photo to see it here.</p>
      )}
    </div>
  );
}
