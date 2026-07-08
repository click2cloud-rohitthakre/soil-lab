"use client";

import { useEffect, useMemo, useState } from "react";
import { CROPS } from "@/lib/crops";
import { Card, Input, Button } from "@/components/ui";

const GUIDE_PRICE = 900;

const CAT_COLOR = {
  Cereal: "#3f7de0",
  Pulse: "#2f7d40",
  Oilseed: "#d98a2b",
  "Cash crop": "#8b5cf6",
  Vegetable: "#e8621f",
  Fruit: "#d1342b",
  Spice: "#0f766e",
  Plantation: "#7c5c33",
};

export default function CropsPage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [paidMap, setPaidMap] = useState({});
  const [payCrop, setPayCrop] = useState(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    const m = {};
    for (const c of CROPS) {
      if (localStorage.getItem(`agri_guide_paid_${c.name.toLowerCase()}`) === "1") m[c.name] = true;
    }
    setPaidMap(m);
  }, []);

  function openGuide(c) {
    window.open(`/crops/${encodeURIComponent(c.name)}/guide`, "_blank");
  }

  function payNow(c) {
    // NOTE: demo payment. Real ₹ collection needs a payment gateway (see below).
    setPaying(true);
    setTimeout(() => {
      localStorage.setItem(`agri_guide_paid_${c.name.toLowerCase()}`, "1");
      setPaidMap((m) => ({ ...m, [c.name]: true }));
      setPaying(false);
      setPayCrop(null);
      openGuide(c);
    }, 900);
  }

  const categories = useMemo(() => ["All", ...Array.from(new Set(CROPS.map((c) => c.category)))], []);
  const filtered = CROPS.filter(
    (c) =>
      (cat === "All" || c.category === cat) &&
      (!q || c.name.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Crop Reference — Fertilizer Guide</h1>
        <p className="text-gray-500 text-sm mt-1">
          Recommended Dose of Fertilizer (RDF) for common Indian crops. Values are kg/ha of
          N : P₂O₅ : K₂O — the lab uses these with the soil test to compute exact doses.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <Input placeholder="Search crop…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-[240px]" />
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
                cat === c ? "bg-leaf-600 text-white" : "bg-white border border-gray-300 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((c) => {
          const color = CAT_COLOR[c.category] || "#2f7d40";
          return (
            <Card key={c.name} className="p-4 border-l-4" >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-800">{c.name}</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ color, background: color + "18" }}>
                  {c.category}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">Season: {c.season}</p>
              <div className="flex gap-2 mt-3">
                <NPK label="N" value={c.n} color="#3f7de0" />
                <NPK label="P₂O₅" value={c.p} color="#d98a2b" />
                <NPK label="K₂O" value={c.k} color="#8b5cf6" />
              </div>
              <div className="mt-3 pt-3 border-t border-gray-100">
                {paidMap[c.name] ? (
                  <button onClick={() => openGuide(c)} className="w-full text-sm font-semibold text-leaf-700 bg-leaf-50 hover:bg-leaf-100 rounded-lg py-2">
                    📄 Open Full Fertilizer SOP Guide (PDF)
                  </button>
                ) : (
                  <button onClick={() => setPayCrop(c)} className="w-full text-sm font-semibold text-white bg-gradient-to-r from-leaf-600 to-leaf-700 hover:opacity-95 rounded-lg py-2">
                    📄 Full Fertilizer SOP Guide PDF · ₹{GUIDE_PRICE}
                  </button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Payment modal */}
      {payCrop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => !paying && setPayCrop(null)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="h-1.5" style={{ background: "linear-gradient(90deg,#2f7d40,#3f7de0,#f7941d)" }} />
            <div className="p-6">
              <div className="flex items-center gap-2 mb-1">
                <img src="/agripilot-logo.svg" alt="AgriPilot.ai" className="h-6" />
              </div>
              <h2 className="text-lg font-bold text-gray-800 mt-3">{payCrop.name} — Full Fertilizer SOP Guide (PDF)</h2>
              <p className="text-gray-500 text-sm mt-1">Step-by-step SOP: crop-specific dose, stage-wise application schedule, organic &amp; micronutrient plan, best practices.</p>
              <div className="flex items-baseline gap-1 mt-4">
                <span className="text-3xl font-extrabold text-gray-800">₹{GUIDE_PRICE}</span>
                <span className="text-gray-500 text-sm">one-time · for {payCrop.name}</span>
              </div>
              <button
                onClick={() => payNow(payCrop)}
                disabled={paying}
                className="w-full mt-5 bg-leaf-600 hover:bg-leaf-700 text-white py-2.5 rounded-lg font-semibold text-sm disabled:opacity-60"
              >
                {paying ? "Processing payment…" : `🔒 Pay ₹${GUIDE_PRICE} & Download`}
              </button>
              <button onClick={() => !paying && setPayCrop(null)} className="w-full mt-2 text-gray-500 text-sm py-1">Cancel</button>
              <p className="text-[11px] text-amber-600 bg-amber-50 rounded-lg px-2 py-1.5 mt-3 text-center">
                ⚠ Demo payment (no real charge). Real ₹ collection needs a payment gateway — see note below.
              </p>
            </div>
          </div>
        </div>
      )}
      {filtered.length === 0 && <p className="text-gray-500 text-sm">No crops match your search.</p>}

      <p className="text-xs text-gray-400">
        Note: RDF values are general ICAR / state averages for guidance. Actual doses on each
        report are adjusted to that field's soil test results.
      </p>
    </div>
  );
}

function NPK({ label, value, color }) {
  return (
    <div className="flex-1 rounded-lg py-2 text-center" style={{ background: color + "12" }}>
      <div className="text-lg font-bold" style={{ color }}>{value}</div>
      <div className="text-[10px] text-gray-500">{label} kg/ha</div>
    </div>
  );
}
