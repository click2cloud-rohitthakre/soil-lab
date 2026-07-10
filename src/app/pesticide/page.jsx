"use client";

import { useRef, useState } from "react";
import SpeakButton from "@/components/SpeakButton";
import RichText, { stripMarkdown } from "@/components/RichText";
import PestThumb from "@/components/PestThumb";
import ScanActivity from "@/components/ScanActivity";
import FeedbackBar from "@/components/FeedbackBar";
import { logScan } from "@/lib/scanLog";
import { matchProduct, searchProducts, productToText, productDetails, PEST_FIELDS } from "@/lib/pesticides";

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

// Rich, Google-Lens-style structured product card.
function ProductCard({ p, lang }) {
  const L = PEST_FIELDS[lang] || PEST_FIELDS.en;
  const d = productDetails(p);
  const Row = ({ label, children }) => (
    <div className="py-2 border-b border-gray-100 last:border-0">
      <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">{label}</div>
      <div className="text-sm text-gray-800 mt-0.5">{children}</div>
    </div>
  );
  const Dose = ({ label, value }) => (
    <div className="rounded-lg bg-blue-50 border border-blue-100 p-2.5">
      <div className="text-[11px] font-semibold text-blue-500 uppercase">{label}</div>
      <div className="text-sm font-bold text-blue-800 mt-0.5">{value}</div>
    </div>
  );
  return (
    <div className="rounded-xl border border-teal-200 overflow-hidden">
      <div className="bg-teal-700 text-white px-4 py-2.5 flex items-center justify-between gap-2">
        <div>
          <div className="font-bold">🧴 {p.ai}</div>
          <div className="text-[11px] text-teal-100">{p.contains}</div>
        </div>
        <SpeakButton text={productToText(p, lang)} lang={lang} label="Listen" />
      </div>
      <div className="p-4">
        <Row label={L.type}>{p.type}</Row>
        <Row label={L.contains}>{p.contains}</Row>
        <Row label={L.mode}>{p.mode}</Row>
        <Row label={L.pests}>
          <div className="flex gap-3 mt-1 overflow-x-auto pb-1">
            {p.pests.map((x) => <PestThumb key={x.n} name={x.n} emoji={x.e} />)}
          </div>
        </Row>
        <Row label={L.crops}>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {p.crops.map((c) => (
              <span key={c} className="inline-flex items-center bg-leaf-50 text-leaf-700 rounded-full px-2 py-0.5 text-xs font-medium">🌾 {c}</span>
            ))}
          </div>
        </Row>
        <Row label={L.benefits}>
          <ul className="mt-1 space-y-1">
            {d.benefits.map((b, i) => <li key={i} className="flex gap-1.5"><span className="text-leaf-500">✓</span>{b}</li>)}
          </ul>
        </Row>

        <div className="py-2 border-b border-gray-100">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-1.5">{L.dose}</div>
          <div className="grid grid-cols-2 gap-2">
            <Dose label={L.foliar} value={p.dose_foliar} />
            <Dose label={L.acre} value={p.dose_acre} />
            <Dose label={L.water} value={p.water} />
            <Dose label={L.timing} value={p.timing} />
          </div>
        </div>

        <Row label={L.phi}>⏳ {p.phi}</Row>
        <Row label={L.prec}>
          <ul className="mt-1 space-y-1">
            {d.precautions.map((c, i) => <li key={i} className="flex gap-1.5"><span className="text-amber-500">•</span>{c}</li>)}
          </ul>
        </Row>
        <Row label={L.storage}>📦 {d.storage}</Row>
        <Row label={L.tech}>{p.tech}</Row>

        <div className="mt-2 rounded-lg bg-red-50 border border-red-100 p-2.5 text-xs text-red-700">
          ⚠ The printed label is the final authority — always follow its dose & instructions. If in doubt, contact
          AgriPilot.ai — contact@agripilot.ai · +91 7263975000.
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
  const answerEn = useRef("");            // original English answer
  const transCache = useRef({});          // { hi, mr } cached translations
  const [translating, setTranslating] = useState(false);
  const [logKey, setLogKey] = useState(0);

  const results = searchProducts(query);

  // Show the answer in the chosen language, translating the English original on demand.
  async function showInLang(target, english) {
    const src = english ?? answerEn.current;
    if (!src) return;
    if (target === "en") { setAiText(src); return; }
    if (transCache.current[target]) { setAiText(transCache.current[target]); return; }
    setTranslating(true);
    try {
      const r = await fetch("/api/ai", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "translate", text: src, lang: target }),
      });
      const d = await r.json();
      const t = r.ok ? d.answer : src;
      transCache.current[target] = t;
      setAiText(t);
    } catch { setAiText(src); }
    setTranslating(false);
  }

  function switchLang(code) {
    setLang(code);
    if (answerEn.current && !product) showInLang(code);
  }

  async function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAiText(""); setProduct(null); setNotFound(false);
    try { setImage(await downscale(file)); } catch { setImage(""); }
  }

  // Boost the image for OCR: upscale + grayscale + contrast.
  function preprocForOcr(dataUrl) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(2, 1600 / Math.max(img.width, img.height)) || 1;
        const w = Math.round(img.width * Math.max(1, scale));
        const h = Math.round(img.height * Math.max(1, scale));
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        try {
          const im = ctx.getImageData(0, 0, w, h);
          const dt = im.data;
          for (let i = 0; i < dt.length; i += 4) {
            let g = 0.299 * dt[i] + 0.587 * dt[i + 1] + 0.114 * dt[i + 2];
            g = (g - 128) * 1.5 + 128; // contrast
            g = g < 0 ? 0 : g > 255 ? 255 : g;
            dt[i] = dt[i + 1] = dt[i + 2] = g;
          }
          ctx.putImageData(im, 0, 0);
        } catch { /* ignore */ }
        resolve(c.toDataURL("image/png"));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  async function ocrDetect(dataUrl) {
    setStatus("Reading label from photo…");
    try {
      const prepped = await preprocForOcr(dataUrl);
      const T = await import("tesseract.js");
      const recognize = T.recognize || T.default?.recognize;
      // Try the processed image first, then the original if no match.
      let { data } = await recognize(prepped, "eng");
      let p = matchProduct(data?.text || "");
      if (!p) { ({ data } = await recognize(dataUrl, "eng")); p = matchProduct(data?.text || ""); }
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
    answerEn.current = ""; transCache.current = {};
    try {
      // 1) AI reads the label — always generate in English (full & reliable),
      //    then translate on demand when a language is chosen.
      setStatus("Analysing…");
      const r = await fetch("/api/ai", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "pesticide", image, lang: "en" }),
      });
      const d = await r.json();
      if (r.ok && (d.source === "claude" || d.source === "gemini") && !d.fallback) {
        answerEn.current = d.answer;
        await showInLang(lang, d.answer);
      } else {
        // 2) Offline: OCR the label and match our product database.
        const p = await ocrDetect(image);
        if (p) setProduct(p);
        else { setNotFound(true); setAiText(d.answer || ""); }
      }
    } catch {
      setAiText("⚠ Network error.");
    }
    logScan("pesticide").then(() => setLogKey((k) => k + 1));
    setStatus(""); setLoading(false);
  }

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <div className="rounded-2xl p-6 text-white shadow-lg" style={{ background: "linear-gradient(120deg,#134e4a,#0e7490)" }}>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">🧴 Pesticide Scan</h1>
        <p className="text-white/85 text-sm mt-1">
          Photograph the bottle or search the name — get the product's contents, use, dose, crops, pests and safety. 🌿
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
        <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5 w-fit">
          {LANGS.map((l) => (
            <button key={l.code} onClick={() => switchLang(l.code)}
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
          <div className="text-xs text-gray-500 mb-1">Or type the product name / active ingredient:</div>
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
            <div className="text-xs text-gray-400 mt-1">No product found for that name — check the spelling or contact our team.</div>
          )}
        </div>

        {/* Result */}
        {product && <ProductCard p={product} lang={lang} />}

        {!product && aiText && (
          <div className="rounded-xl bg-white border border-teal-100 p-3 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-teal-800">🧴 Product details {translating && <span className="text-gray-400 font-normal">· translating…</span>}</span>
              <SpeakButton text={stripMarkdown(aiText)} lang={lang} label="Listen" />
            </div>
            <RichText text={aiText} />
          </div>
        )}

        {(product || aiText) && <FeedbackBar context="pesticide" />}

        {notFound && (
          <p className="text-xs text-amber-600">
            ℹ Couldn't identify the product from the photo. Type the name in the search box above, or add an AI key
            (Settings → AI) so the AI can read the label directly.
          </p>
        )}

        <div className="rounded-lg bg-red-50 border border-red-100 p-3 text-xs text-red-700">
          ⚠ <b>Safety first:</b> The printed label is the final authority — always follow its dose & instructions.
          Wear gloves/mask, don't spray against the wind, keep away from children, respect the pre-harvest waiting
          period. If in doubt, contact the <b>AgriPilot.ai Agronomy team</b> — contact@agripilot.ai · +91 7263975000.
        </div>
      </div>

      <ScanActivity refresh={logKey} />
    </div>
  );
}
