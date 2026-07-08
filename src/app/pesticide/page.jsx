"use client";

import { useState } from "react";
import SpeakButton from "@/components/SpeakButton";
import { matchProduct, searchProducts, productToText, PEST_FIELDS } from "@/lib/pesticides";

const LANGS = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "mr", label: "मराठी" },
];

function downscale(file, max = 1280) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > max || height > max) {
          const s = max / Math.max(width, height);
          width = Math.round(width * s);
          height = Math.round(height * s);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.9));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Structured product card.
function ProductCard({ p, lang }) {
  const L = PEST_FIELDS[lang] || PEST_FIELDS.en;
  const Row = ({ label, children }) => (
    <div className="py-2 border-b border-gray-100 last:border-0">
      <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">{label}</div>
      <div className="text-sm text-gray-800 mt-0.5">{children}</div>
    </div>
  );
  return (
    <div className="rounded-xl border border-teal-200 overflow-hidden">
      <div className="bg-teal-700 text-white px-4 py-2.5 flex items-center justify-between gap-2">
        <div>
          <div className="font-bold">🧴 {p.ai}</div>
          <div className="text-[11px] text-teal-100">{p.contains}</div>
        </div>
        <SpeakButton text={productToText(p, lang)} lang={lang} label="Suno" />
      </div>
      <div className="p-4">
        <Row label={L.type}>{p.type}</Row>
        <Row label={L.mode}>{p.mode}</Row>
        <Row label={L.pests}>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {p.pests.map((x) => (
              <span key={x.n} className="inline-flex items-center gap-1 bg-red-50 text-red-700 rounded-full px-2 py-0.5 text-xs font-medium">
                <span>{x.e}</span>{x.n}
              </span>
            ))}
          </div>
        </Row>
        <Row label={L.crops}>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {p.crops.map((c) => (
              <span key={c} className="inline-flex items-center bg-leaf-50 text-leaf-700 rounded-full px-2 py-0.5 text-xs font-medium">🌾 {c}</span>
            ))}
          </div>
        </Row>
        <div className="grid grid-cols-2 gap-3 my-3">
          <div className="rounded-lg bg-blue-50 border border-blue-100 p-2.5">
            <div className="text-[11px] font-semibold text-blue-500 uppercase">{L.dose_acre}</div>
            <div className="text-sm font-bold text-blue-800 mt-0.5">{p.dose_acre}</div>
          </div>
          <div className="rounded-lg bg-blue-50 border border-blue-100 p-2.5">
            <div className="text-[11px] font-semibold text-blue-500 uppercase">{L.dose_pump}</div>
            <div className="text-sm font-bold text-blue-800 mt-0.5">{p.dose_pump}</div>
          </div>
        </div>
        <Row label={L.phi}>⏳ {p.phi}</Row>
        <Row label={L.tech}>{p.tech}</Row>
        <div className="mt-2 rounded-lg bg-red-50 border border-red-100 p-2.5 text-xs text-red-700">
          ⚠ <b>{L.safety}:</b> {p.safety} The printed label is the final authority — always follow it.
        </div>
      </div>
    </div>
  );
}

export default function PesticideScanPage() {
  const [lang, setLang] = useState("en");
  const [image, setImage] = useState("");
  const [product, setProduct] = useState(null);
  const [aiText, setAiText] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [query, setQuery] = useState("");

  const results = searchProducts(query);

  async function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAiText(""); setProduct(null); setNotFound(false);
    try { setImage(await downscale(file)); } catch { setImage(""); }
  }

  async function ocrDetect(dataUrl) {
    setStatus("Reading label from photo…");
    try {
      const T = await import("tesseract.js");
      const recognize = T.recognize || T.default?.recognize;
      const { data } = await recognize(dataUrl, "eng");
      const p = matchProduct(data?.text || "");
      return p;
    } catch {
      return null;
    } finally {
      setStatus("");
    }
  }

  async function analyze() {
    if (!image) return;
    setLoading(true); setAiText(""); setProduct(null); setNotFound(false);
    try {
      // 1) Try the AI (Claude) label reader if a key is configured.
      setStatus("Analysing…");
      const r = await fetch("/api/ai", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "pesticide", image, lang }),
      });
      const d = await r.json();
      if (r.ok && d.source === "claude" && !d.fallback) {
        setAiText(d.answer);
      } else {
        // 2) Offline: OCR the label and match our product database.
        const p = await ocrDetect(image);
        if (p) setProduct(p);
        else { setNotFound(true); setAiText(d.answer || ""); }
      }
    } catch {
      setAiText("⚠ Network error.");
    }
    setStatus(""); setLoading(false);
  }

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <div className="rounded-2xl p-6 text-white shadow-lg" style={{ background: "linear-gradient(120deg,#134e4a,#0e7490)" }}>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">🧴 Pesticide Scan</h1>
        <p className="text-white/85 text-sm mt-1">
          Bottle ki photo lo ya naam search karo — product ka contain, use, dose, crop, pest aur safety turant milega. 🌿
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
        <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5 w-fit">
          {LANGS.map((l) => (
            <button key={l.code} onClick={() => setLang(l.code)}
              className={`px-3 py-1 rounded-md text-sm font-semibold ${lang === l.code ? "bg-white shadow text-teal-700" : "text-gray-500"}`}>
              {l.label}
            </button>
          ))}
        </div>

        <label className="block border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-teal-500 hover:bg-teal-50/40 transition-colors">
          {image ? (
            <img src={image} alt="product label" className="max-h-64 mx-auto rounded-lg" />
          ) : (
            <div className="text-gray-500">
              <div className="text-4xl mb-2">📷</div>
              <div className="font-medium">Tap to take / upload the bottle label photo</div>
              <div className="text-xs mt-1">Front label with the name in good light</div>
            </div>
          )}
          <input type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
        </label>

        {image && (
          <button onClick={analyze} disabled={loading}
            className="w-full bg-teal-700 hover:bg-teal-800 text-white font-semibold py-2.5 rounded-lg disabled:opacity-50">
            {loading ? (status || "Working…") : "🔍 Read product"}
          </button>
        )}

        {/* Manual search — always works, no photo needed */}
        <div>
          <div className="text-xs text-gray-500 mb-1">Ya product ka naam / active ingredient type karo:</div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Mida, Imidacloprid, Confidor, Mancozeb…"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          {query && results.length > 0 && !product && (
            <div className="mt-1 border border-gray-200 rounded-lg divide-y overflow-hidden">
              {results.map((p) => (
                <button key={p.ai} onClick={() => { setProduct(p); setAiText(""); setNotFound(false); setQuery(""); }}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-teal-50">
                  <span className="font-medium text-gray-800">{p.ai}</span>
                  <span className="text-gray-400"> — {p.type.split(" —")[0]}</span>
                </button>
              ))}
            </div>
          )}
          {query && results.length === 0 && (
            <div className="text-xs text-gray-400 mt-1">Is naam se product nahi mila — spelling check karo ya team se poochho.</div>
          )}
        </div>

        {/* Result */}
        {product && <ProductCard p={product} lang={lang} />}

        {!product && aiText && (
          <div className="rounded-lg bg-gray-50 border border-gray-100 p-4 text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
            <div className="flex justify-end mb-2"><SpeakButton text={aiText} lang={lang} label="Suno" /></div>
            {aiText}
          </div>
        )}

        {notFound && (
          <p className="text-xs text-amber-600">
            ℹ Photo se product pehchaan nahi paaya. Upar search box me naam type karo, ya AI key (Settings → AI)
            add karo taaki AI seedha label padh sake.
          </p>
        )}

        <div className="rounded-lg bg-red-50 border border-red-100 p-3 text-xs text-red-700">
          ⚠ <b>Safety first:</b> The printed label is the final authority — always follow its dose & instructions.
          Wear gloves/mask, don't spray against the wind, keep away from children, respect the pre-harvest waiting
          period. Doubt ho to <b>AgriPilot.ai Agronomy team</b> — contact@agripilot.ai · +91 7263975000.
        </div>
      </div>
    </div>
  );
}
